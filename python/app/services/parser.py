from io import BytesIO
import math
from pathlib import Path
import re
from typing import Dict, List, Optional, Tuple
import xml.etree.ElementTree as ET
import zipfile
import google.generativeai as genai
from langchain_text_splitters import RecursiveCharacterTextSplitter
from pypdf import PdfReader
import requests
from app.core.config import GEMINI_API_KEY, UPLOAD_DIR

KNOWN_SKILLS = [
    "python", "javascript", "typescript", "react", "next.js", "nextjs", "node.js",
    "nodejs", "express", "fastapi", "django", "flask", "java", "spring boot",
    "c++", "c#", "go", "rust", "sql", "postgresql", "mysql", "mongodb", "redis",
    "prisma", "sqlalchemy", "docker", "kubernetes", "aws", "azure", "gcp",
    "git", "github", "ci/cd", "linux", "html", "css", "tailwind", "tailwindcss",
    "redux", "zustand", "graphql", "rest", "microservices", "machine learning",
    "deep learning", "nlp", "langchain", "rag", "tensorflow", "pytorch",
    "scikit-learn", "pandas", "numpy", "data science", "figma", "ui/ux",
    "agile", "scrum", "playwright", "jest", "pytest",
]

ROLE_TARGET_KEYWORDS: Dict[str, List[str]] = {
    "frontend developer": ["javascript", "typescript", "react", "next.js", "html", "css", "tailwind", "redux", "git"],
    "backend developer": ["python", "node.js", "fastapi", "django", "sql", "postgresql", "rest", "docker", "git"],
    "full stack developer": ["javascript", "typescript", "react", "next.js", "node.js", "python", "sql", "postgresql", "docker", "git"],
    "data scientist": ["python", "sql", "pandas", "numpy", "machine learning", "scikit-learn", "tensorflow", "pytorch"],
    "ai/ml engineer": ["python", "machine learning", "deep learning", "nlp", "langchain", "pytorch", "tensorflow", "rag"],
    "devops engineer": ["docker", "kubernetes", "aws", "linux", "ci/cd", "git", "python"],
    "ui/ux designer": ["figma", "ui/ux", "html", "css", "tailwind"],
}


def extract_raw_text_from_bytes(content: bytes, filename: str) -> str:
    """Extract plain text from PDF, DOCX, or TXT file bytes."""
    ext = Path(filename).suffix.lower()
    if ext == ".pdf":
        reader = PdfReader(BytesIO(content))
        return "\n".join(page.extract_text() or "" for page in reader.pages).strip()
    if ext == ".docx":
        with zipfile.ZipFile(BytesIO(content)) as zf:
            xml_bytes = zf.read("word/document.xml")
        root = ET.fromstring(xml_bytes)
        return " ".join(elem.text for elem in root.iter() if elem.tag.endswith("}t") and elem.text).strip()
    return content.decode("utf-8", errors="ignore").strip()


def extract_text_from_url(url: str) -> str:
    """Fetch a local upload or remote document and optionally enrich extraction with Gemini."""
    if url.startswith("/uploads/"):
        local_path = UPLOAD_DIR / Path(url).name
        full_text = extract_raw_text_from_bytes(local_path.read_bytes(), local_path.name)
    elif Path(url).exists():
        local_path = Path(url)
        full_text = extract_raw_text_from_bytes(local_path.read_bytes(), local_path.name)
    else:
        response = requests.get(url, timeout=15)
        response.raise_for_status()
        full_text = extract_raw_text_from_bytes(response.content, url)

    if GEMINI_API_KEY and GEMINI_API_KEY != "dummy_gemini_key":
        try:
            genai.configure(api_key=GEMINI_API_KEY)
            model = genai.GenerativeModel(model_name="gemini-2.0-flash")
            gemini_resp = model.generate_content(
                f"Extract structured candidate details (Summary, Experience, Education, Skills) from:\n\n{full_text}"
            )
            if gemini_resp and getattr(gemini_resp, "text", None):
                return gemini_resp.text
        except Exception as exc:
            print(f"Gemini parsing fallback to local NLP: {exc}")

    return full_text


def _extract_section(text: str, headers: List[str], stop_headers: List[str]) -> str:
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    capture = False
    collected: List[str] = []
    for line in lines:
        lower = line.lower().rstrip(":")
        if any(lower == h or lower.startswith(h + " ") for h in headers):
            capture = True
            continue
        if capture and any(lower == s or lower.startswith(s + " ") for s in stop_headers):
            break
        if capture:
            collected.append(line)
        if len(collected) >= 8:
            break
    return " ".join(collected).strip()


def _cosine_similarity(text_a: str, text_b: str) -> float:
    tokens_a = re.findall(r"[a-z0-9+#.]+", text_a.lower())
    tokens_b = re.findall(r"[a-z0-9+#.]+", text_b.lower())
    if not tokens_a or not tokens_b:
        return 0.0
    freq_a: Dict[str, int] = {}
    freq_b: Dict[str, int] = {}
    for t in tokens_a:
        freq_a[t] = freq_a.get(t, 0) + 1
    for t in tokens_b:
        freq_b[t] = freq_b.get(t, 0) + 1
    dot = sum(freq_a[k] * freq_b.get(k, 0) for k in freq_a)
    mag_a = math.sqrt(sum(v * v for v in freq_a.values()))
    mag_b = math.sqrt(sum(v * v for v in freq_b.values()))
    return (dot / (mag_a * mag_b)) if (mag_a and mag_b) else 0.0


def score_resume_against_role(
    raw_text: str,
    skills: List[str],
    target_role: str = "Software Engineer",
    job_description: Optional[str] = None,
) -> Tuple[float, float, List[str], List[str]]:
    """Compute ATS compatibility score (0-100) and role fit against target skills or a JD."""
    lower_text = raw_text.lower()
    skills_lower = {s.lower() for s in skills}

    if job_description and job_description.strip():
        jd_lower = job_description.lower()
        target_keywords = [
            k for k in KNOWN_SKILLS
            if re.search(r"(?<![A-Za-z0-9])" + re.escape(k) + r"(?![A-Za-z0-9])", jd_lower)
        ]
        if not target_keywords:
            words = [
                w for w in re.findall(r"[a-z]{3,}", jd_lower)
                if w not in {"the", "and", "for", "with", "you", "are", "our"}
            ]
            target_keywords = list(dict.fromkeys(words))[:10]
    else:
        target_keywords = ROLE_TARGET_KEYWORDS.get(
            (target_role or "").strip().lower(),
            ["python", "javascript", "react", "sql", "git", "docker", "rest", "typescript"],
        )

    matched: List[str] = []
    missing: List[str] = []
    for kw in target_keywords:
        if kw in skills_lower or re.search(r"(?<![A-Za-z0-9])" + re.escape(kw) + r"(?![A-Za-z0-9])", lower_text):
            matched.append(kw)
        else:
            missing.append(kw)

    keyword_ratio = (len(matched) / len(target_keywords)) if target_keywords else 0.0
    word_count = len(raw_text.split())
    completeness = 0.0
    if "@" in raw_text:
        completeness += 10.0
    if word_count >= 80:
        completeness += 15.0
    elif word_count >= 25:
        completeness += 8.0
    if any(sec in lower_text for sec in ("experience", "work", "project")):
        completeness += 10.0
    if any(sec in lower_text for sec in ("education", "university", "bachelor", "master", "b.tech")):
        completeness += 10.0
    if len(skills) >= 3:
        completeness += 10.0

    sim_score = _cosine_similarity(raw_text, job_description or target_role) * 100.0
    ats_score = round(min(100.0, completeness + keyword_ratio * 45.0), 1)
    role_fit = round(min(100.0, max(keyword_ratio * 80.0 + sim_score * 0.2, keyword_ratio * 100.0)), 1)
    return ats_score, role_fit, matched, missing


def parse_resume_details(
    raw_text: str,
    fallback_name: str = "",
    target_role: str = "Software Engineer",
) -> dict:
    """Parse candidate metadata, skills, sections, and ATS scores from raw resume text."""
    clean_text = re.sub(r"\s+", " ", raw_text).strip()
    lower_text = clean_text.lower()

    email_match = re.search(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", raw_text)
    phone_match = re.search(r"(\+?\d[\d\s\-()]{7,16}\d)", raw_text)

    lines = [ln.strip() for ln in raw_text.splitlines() if ln.strip()]
    inferred_name = fallback_name.strip()
    if not inferred_name and lines:
        first_line = re.sub(r"[^A-Za-z .'-]", "", lines[0]).strip()
        if 2 <= len(first_line.split()) <= 4 and len(first_line) <= 45:
            inferred_name = first_line
    if not inferred_name:
        inferred_name = "Candidate"

    found_skills: List[str] = []
    for skill in KNOWN_SKILLS:
        pattern = r"(?<![A-Za-z0-9])" + re.escape(skill) + r"(?![A-Za-z0-9])"
        if re.search(pattern, lower_text):
            pretty = (
                skill.upper()
                if skill in ("sql", "aws", "gcp", "nlp", "rag", "html", "css", "ci/cd", "ui/ux")
                else skill.title()
            )
            if pretty not in found_skills:
                found_skills.append(pretty)

    summary = _extract_section(
        raw_text,
        ["summary", "professional summary", "profile", "objective", "about"],
        ["experience", "work experience", "education", "skills", "projects"],
    ) or (clean_text[:280] + ("..." if len(clean_text) > 280 else ""))

    experience = _extract_section(
        raw_text,
        ["experience", "work experience", "employment"],
        ["education", "skills", "projects", "certifications"],
    )
    education = _extract_section(
        raw_text,
        ["education", "academic", "qualifications"],
        ["experience", "skills", "projects", "certifications"],
    )

    ats_score, role_fit, matched, missing = score_resume_against_role(
        raw_text=raw_text,
        skills=found_skills,
        target_role=target_role,
    )

    return {
        "candidate_name": inferred_name,
        "email": email_match.group(0) if email_match else "",
        "phone": phone_match.group(0).strip() if phone_match else "",
        "skills": found_skills,
        "summary": summary,
        "experience": experience,
        "education": education,
        "ats_score": ats_score,
        "role_fit": role_fit,
        "matched_keywords": matched,
        "missing_keywords": missing,
    }


def chunk_data(docs, chunk_size: int = 800, chunk_overlap: int = 50):
    text_splitter = RecursiveCharacterTextSplitter(chunk_size=chunk_size, chunk_overlap=chunk_overlap)
    return text_splitter.split_documents(docs)

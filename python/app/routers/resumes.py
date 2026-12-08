from datetime import datetime
import json
from pathlib import Path
from typing import List, Optional
import uuid
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from langchain_core.documents import Document
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.core.config import GEMINI_API_KEY, UPLOAD_DIR
from app.core.database import ActivityLog, CandidateResume, Notification, User, get_db
from app.core.security import get_current_user, get_optional_user
from app.services.parser import (
    chunk_data,
    extract_raw_text_from_bytes,
    extract_text_from_url,
    parse_resume_details,
    score_resume_against_role,
)
from app.services.vector_store import get_gemini_embeddings, upsert_to_chroma

router = APIRouter(tags=["resumes"])


def json_loads(raw: Optional[str], fallback):
    if not raw:
        return fallback
    try:
        return json.loads(raw)
    except Exception:
        return fallback


def serialize_resume(item: CandidateResume) -> dict:
    return {
        "id": item.id,
        "user_email": item.user_email,
        "candidate_name": item.candidate_name,
        "phone": item.phone or "",
        "location": item.location or "",
        "target_role": item.target_role or "Software Engineer",
        "file_name": item.file_name or "",
        "file_url": item.file_url or "",
        "summary": item.summary or "",
        "experience": item.experience or "",
        "education": item.education or "",
        "skills": json_loads(item.skills, []),
        "ats_score": round(float(item.ats_score or 0.0), 1),
        "role_fit": round(float(item.role_fit or 0.0), 1),
        "matched_keywords": json_loads(item.matched_keywords, []),
        "missing_keywords": json_loads(item.missing_keywords, []),
        "status": item.status or "SCREENING",
        "created_at": item.created_at.isoformat() if item.created_at else None,
        "updated_at": item.updated_at.isoformat() if item.updated_at else None,
    }


class ResumeURL(BaseModel):
    url: str
    name: str
    email: str
    target_role: Optional[str] = "Software Engineer"


class ResumeUpdateRequest(BaseModel):
    candidate_name: Optional[str] = None
    user_email: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    target_role: Optional[str] = None
    summary: Optional[str] = None
    experience: Optional[str] = None
    education: Optional[str] = None
    skills: Optional[List[str]] = None


@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    email: Optional[str] = Form(None),
    name: Optional[str] = Form(None),
    target_role: Optional[str] = Form("Software Engineer"),
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    safe_name = Path(file.filename or "").name
    if not safe_name or not safe_name.lower().endswith((".pdf", ".docx", ".txt")):
        raise HTTPException(status_code=400, detail="Invalid file type. Only PDF, DOCX, and TXT are allowed.")

    content = await file.read()
    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File exceeds 5MB limit.")

    file_ext = Path(safe_name).suffix.lower()
    unique_filename = f"{uuid.uuid4()}{file_ext}"
    (UPLOAD_DIR / unique_filename).write_bytes(content)

    raw_text = extract_raw_text_from_bytes(content, safe_name)
    owner_email = (
        (current_user.email if current_user else None)
        or (email.strip().lower() if email else None)
        or "candidate@talentlens.ai"
    )
    fallback_name = (
        name.strip()
        if name and name.strip()
        else (f"{current_user.first_name} {current_user.last_name or ''}".strip() if current_user else "")
    )
    parsed = parse_resume_details(
        raw_text,
        fallback_name=fallback_name,
        target_role=target_role or "Software Engineer",
    )

    resume = db.query(CandidateResume).filter(CandidateResume.user_email == owner_email).first()
    if not resume:
        resume = CandidateResume(id=str(uuid.uuid4()), user_email=owner_email)
        db.add(resume)

    resume.candidate_name = parsed["candidate_name"]
    resume.phone = parsed["phone"]
    resume.target_role = target_role or resume.target_role or "Software Engineer"
    resume.file_name = safe_name
    resume.file_url = f"/uploads/{unique_filename}"
    resume.raw_text = raw_text
    resume.summary = parsed["summary"]
    resume.experience = parsed["experience"]
    resume.education = parsed["education"]
    resume.skills = json.dumps(parsed["skills"])
    resume.ats_score = parsed["ats_score"]
    resume.role_fit = parsed["role_fit"]
    resume.matched_keywords = json.dumps(parsed["matched_keywords"])
    resume.missing_keywords = json.dumps(parsed["missing_keywords"])
    resume.updated_at = datetime.utcnow()

    db.add(
        Notification(
            id=str(uuid.uuid4()),
            user_email=owner_email,
            title="Resume Parsed Successfully",
            message=f"{safe_name} scored {parsed['ats_score']}% ATS compatibility with {len(parsed['skills'])} skills detected.",
            type="success",
            unread=True,
        )
    )
    db.add(
        ActivityLog(
            id=str(uuid.uuid4()),
            actor_email=owner_email,
            action="Resume Uploaded & Analyzed",
            details=f"{resume.candidate_name} uploaded {safe_name} (ATS Score: {parsed['ats_score']}%)",
        )
    )
    db.commit()
    db.refresh(resume)

    return {"url": resume.file_url, "name": safe_name, "resume": serialize_resume(resume)}


@router.post("/upload-url")
async def receive_resume_url(data: ResumeURL, db: Session = Depends(get_db)):
    try:
        full_text = extract_text_from_url(data.url)
        parsed = parse_resume_details(
            full_text,
            fallback_name=data.name,
            target_role=data.target_role or "Software Engineer",
        )
        split_text = chunk_data([Document(page_content=full_text)])
        chunks = [chunk.page_content for chunk in split_text]

        embeddings = []
        if GEMINI_API_KEY and GEMINI_API_KEY != "dummy_gemini_key":
            embeddings = get_gemini_embeddings(chunks)
            upsert_to_chroma(chunks, embeddings, data.email)

        existing = db.query(CandidateResume).filter(CandidateResume.user_email == data.email.lower()).first()
        if not existing:
            existing = CandidateResume(id=str(uuid.uuid4()), user_email=data.email.lower())
            db.add(existing)
        existing.candidate_name = data.name or parsed["candidate_name"]
        existing.file_url = data.url
        existing.raw_text = full_text
        existing.summary = parsed["summary"]
        existing.skills = json.dumps(parsed["skills"])
        existing.ats_score = parsed["ats_score"]
        existing.role_fit = parsed["role_fit"]
        existing.matched_keywords = json.dumps(parsed["matched_keywords"])
        existing.missing_keywords = json.dumps(parsed["missing_keywords"])
        db.commit()

        return {
            "message": "Resume processed successfully!",
            "chunks": chunks,
            "embeddings": embeddings,
            "parsed": parsed,
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to process resume URL: {str(exc)}")


@router.get("/resumes/me")
async def get_my_resume(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resume = db.query(CandidateResume).filter(CandidateResume.user_email == current_user.email).first()
    return {"resume": serialize_resume(resume) if resume else None}


@router.put("/resumes/me")
async def update_my_resume(
    payload: ResumeUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resume = db.query(CandidateResume).filter(CandidateResume.user_email == current_user.email).first()
    if not resume:
        resume = CandidateResume(
            id=str(uuid.uuid4()),
            user_email=current_user.email,
            candidate_name=payload.candidate_name
            or f"{current_user.first_name} {current_user.last_name or ''}".strip(),
        )
        db.add(resume)

    if payload.candidate_name is not None:
        resume.candidate_name = payload.candidate_name.strip() or resume.candidate_name
    if payload.phone is not None:
        resume.phone = payload.phone
    if payload.location is not None:
        resume.location = payload.location
    if payload.target_role is not None:
        resume.target_role = payload.target_role
    if payload.summary is not None:
        resume.summary = payload.summary
    if payload.experience is not None:
        resume.experience = payload.experience
    if payload.education is not None:
        resume.education = payload.education
    if payload.skills is not None:
        resume.skills = json.dumps([s.strip() for s in payload.skills if s.strip()])

    combined_text = "\n".join(
        part
        for part in [
            resume.raw_text or "",
            resume.summary or "",
            resume.experience or "",
            resume.education or "",
            " ".join(json_loads(resume.skills, [])),
        ]
        if part
    )
    ats_score, role_fit, matched, missing = score_resume_against_role(
        raw_text=combined_text,
        skills=json_loads(resume.skills, []),
        target_role=resume.target_role or "Software Engineer",
    )
    resume.ats_score = ats_score
    resume.role_fit = role_fit
    resume.matched_keywords = json.dumps(matched)
    resume.missing_keywords = json.dumps(missing)
    resume.updated_at = datetime.utcnow()

    db.add(
        ActivityLog(
            id=str(uuid.uuid4()),
            actor_email=current_user.email,
            action="Resume Updated",
            details=f"{resume.candidate_name} updated resume details (ATS Score: {ats_score}%)",
        )
    )
    db.commit()
    db.refresh(resume)
    return {"message": "Resume updated", "resume": serialize_resume(resume)}

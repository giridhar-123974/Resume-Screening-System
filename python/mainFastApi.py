from datetime import datetime
import json
import os
from pathlib import Path
import shutil
from typing import List, Optional
import uuid
from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from langchain_core.documents import Document
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
import auth
from chromaClient import upsert_to_chroma
from database import (
    ActivityLog,
    CandidateResume,
    ContactSubmission,
    EmployerProfile,
    Interview,
    Job,
    KanbanTask,
    Notification,
    User,
    get_db,
    init_db,
)
from dependencies import get_current_user, get_optional_user
from geminiAPI import get_gemini_embedding
from textExtractor import (
    chunk_data,
    extract_raw_text_from_bytes,
    extract_text_from_pdf_url,
    parse_resume_details,
    score_resume_against_role,
)

init_db()

UPLOAD_DIR = Path(__file__).resolve().parent / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

app = FastAPI(title="TalentLens AI Backend", version="2.0.0")
app.include_router(auth.router)
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _json_loads(raw: Optional[str], fallback):
    if not raw:
        return fallback
    try:
        return json.loads(raw)
    except Exception:
        return fallback


def _serialize_resume(item: CandidateResume) -> dict:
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
        "skills": _json_loads(item.skills, []),
        "ats_score": round(float(item.ats_score or 0.0), 1),
        "role_fit": round(float(item.role_fit or 0.0), 1),
        "matched_keywords": _json_loads(item.matched_keywords, []),
        "missing_keywords": _json_loads(item.missing_keywords, []),
        "status": item.status or "SCREENING",
        "created_at": item.created_at.isoformat() if item.created_at else None,
        "updated_at": item.updated_at.isoformat() if item.updated_at else None,
    }


def _serialize_interview(item: Interview) -> dict:
    return {
        "id": item.id,
        "candidate_name": item.candidate_name,
        "candidate_email": item.candidate_email or "",
        "interviewer_email": item.interviewer_email or "",
        "role": item.role or "Technical Interview",
        "company_name": item.company_name or "TalentLens Partner",
        "date_str": item.date_str,
        "start_time": item.start_time,
        "end_time": item.end_time,
        "meeting_url": item.meeting_url or "https://meet.google.com",
        "status": item.status or "Confirmed",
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


class EmployerProfileRequest(BaseModel):
    companyName: str
    companyUrl: str
    companyLogo: Optional[str] = ""
    post: str
    description: str
    rolesInterestedIn: List[str] = []


class JobCreateRequest(BaseModel):
    title: str
    company_name: Optional[str] = "TalentLens Partner"
    department: Optional[str] = "Engineering"
    location: Optional[str] = "Remote"
    description: str = ""
    requirements: List[str] = []
    salary_range: Optional[str] = ""


class CandidateCreateRequest(BaseModel):
    name: str
    email: Optional[str] = ""
    hiring_post: str
    skills: str
    ats_score: Optional[float] = 85.0
    status: Optional[str] = "HIRED"


class CandidateStatusUpdate(BaseModel):
    status: str


class RankMatchRequest(BaseModel):
    job_description: Optional[str] = ""
    role: Optional[str] = ""


class InterviewCreateRequest(BaseModel):
    candidate_name: str
    candidate_email: Optional[str] = ""
    role: Optional[str] = "Technical Interview"
    company_name: Optional[str] = "TalentLens Partner"
    date_str: str
    start_time: str
    end_time: str
    meeting_url: Optional[str] = "https://meet.google.com"


class KanbanCreateRequest(BaseModel):
    board_type: str = "hr"
    column_title: str
    content: str
    priority: Optional[str] = "medium"
    due_date: Optional[str] = ""


class KanbanUpdateRequest(BaseModel):
    content: Optional[str] = None
    column_title: Optional[str] = None
    priority: Optional[str] = None
    due_date: Optional[str] = None


class ContactRequest(BaseModel):
    name: str
    email: EmailStr
    company: Optional[str] = ""
    phone: Optional[str] = ""
    company_size: Optional[str] = ""
    job_role: Optional[str] = ""
    purpose: Optional[str] = ""
    subject: Optional[str] = ""
    message: str
    contact_method: Optional[str] = "Email"
    kind: Optional[str] = "contact"


class NewsletterRequest(BaseModel):
    email: EmailStr


class ChatMessageRequest(BaseModel):
    message: str
    context: Optional[str] = "general"


@app.get("/health")
async def health_check():
    return {"status": "ok"}


@app.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    email: Optional[str] = Form(None),
    name: Optional[str] = Form(None),
    target_role: Optional[str] = Form("Software Engineer"),
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    if not file.filename or not file.filename.lower().endswith((".pdf", ".docx", ".txt")):
        raise HTTPException(status_code=400, detail="Invalid file type. Only PDF, DOCX, and TXT are allowed.")

    content = await file.read()
    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File exceeds 5MB limit.")

    file_ext = Path(file.filename).suffix.lower()
    unique_filename = f"{uuid.uuid4()}{file_ext}"
    file_path = UPLOAD_DIR / unique_filename
    file_path.write_bytes(content)

    raw_text = extract_raw_text_from_bytes(content, file.filename)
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
    parsed = parse_resume_details(raw_text, fallback_name=fallback_name, target_role=target_role or "Software Engineer")

    existing = db.query(CandidateResume).filter(CandidateResume.user_email == owner_email).first()
    if existing:
        resume = existing
    else:
        resume = CandidateResume(id=str(uuid.uuid4()), user_email=owner_email)
        db.add(resume)

    resume.candidate_name = parsed["candidate_name"]
    resume.phone = parsed["phone"]
    resume.target_role = target_role or resume.target_role or "Software Engineer"
    resume.file_name = file.filename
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
            message=f"{file.filename} scored {parsed['ats_score']}% ATS compatibility with {len(parsed['skills'])} skills detected.",
            type="success",
            unread=True,
        )
    )
    db.add(
        ActivityLog(
            id=str(uuid.uuid4()),
            actor_email=owner_email,
            action="Resume Uploaded & Analyzed",
            details=f"{resume.candidate_name} uploaded {file.filename} (ATS Score: {parsed['ats_score']}%)",
        )
    )
    db.commit()
    db.refresh(resume)

    return {
        "url": resume.file_url,
        "name": file.filename,
        "resume": _serialize_resume(resume),
    }


@app.post("/upload-url")
async def receive_resume_url(data: ResumeURL, db: Session = Depends(get_db)):
    try:
        full_text = extract_text_from_pdf_url(data.url)
        parsed = parse_resume_details(full_text, fallback_name=data.name, target_role=data.target_role or "Software Engineer")
        documents = [Document(page_content=full_text)]
        split_text = chunk_data(documents)
        chunks = [chunk.page_content for chunk in split_text]

        embeddings = []
        if os.getenv("GEMINI_API_KEY") and os.getenv("GEMINI_API_KEY") != "dummy_gemini_key":
            embeddings = get_gemini_embedding(chunks)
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
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process resume URL: {str(e)}")


@app.get("/resumes/me")
async def get_my_resume(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resume = db.query(CandidateResume).filter(CandidateResume.user_email == current_user.email).first()
    if not resume:
        return {"resume": None}
    return {"resume": _serialize_resume(resume)}


@app.put("/resumes/me")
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
            candidate_name=payload.candidate_name or f"{current_user.first_name} {current_user.last_name or ''}".strip(),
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
            " ".join(_json_loads(resume.skills, [])),
        ]
        if part
    )
    ats_score, role_fit, matched, missing = score_resume_against_role(
        raw_text=combined_text,
        skills=_json_loads(resume.skills, []),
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
    return {"message": "Resume updated", "resume": _serialize_resume(resume)}


@app.post("/employer/profile")
async def save_employer_profile(
    payload: EmployerProfileRequest,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    owner_email = current_user.email if current_user else "employer@talentlens.ai"
    profile = db.query(EmployerProfile).filter(EmployerProfile.user_email == owner_email).first()
    if not profile:
        profile = EmployerProfile(id=str(uuid.uuid4()), user_email=owner_email)
        db.add(profile)

    profile.company_name = payload.companyName.strip()
    profile.company_url = payload.companyUrl.strip()
    profile.company_logo = payload.companyLogo or ""
    profile.post = payload.post.strip()
    profile.description = payload.description.strip()
    profile.roles_interested_in = json.dumps(payload.rolesInterestedIn)
    profile.updated_at = datetime.utcnow()

    # Ensure published job entries exist for requested roles
    existing_titles = {
        j.title.lower()
        for j in db.query(Job).filter(Job.created_by_email == owner_email).all()
    }
    for role_title in payload.rolesInterestedIn:
        if role_title.strip() and role_title.strip().lower() not in existing_titles:
            db.add(
                Job(
                    id=str(uuid.uuid4()),
                    company_name=profile.company_name,
                    title=role_title.strip(),
                    description=profile.description,
                    requirements=json.dumps([role_title.strip()]),
                    status="PUBLISHED",
                    created_by_email=owner_email,
                )
            )

    db.add(
        ActivityLog(
            id=str(uuid.uuid4()),
            actor_email=owner_email,
            action="Employer Profile Saved",
            details=f"{profile.company_name} configured {len(payload.rolesInterestedIn)} hiring roles",
        )
    )
    db.commit()
    db.refresh(profile)
    return {
        "success": True,
        "profile": {
            "id": profile.id,
            "companyName": profile.company_name,
            "companyUrl": profile.company_url,
            "companyLogo": profile.company_logo,
            "post": profile.post,
            "description": profile.description,
            "rolesInterestedIn": _json_loads(profile.roles_interested_in, []),
        },
    }


@app.get("/employer/profile")
async def get_employer_profile(
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    owner_email = current_user.email if current_user else "employer@talentlens.ai"
    profile = db.query(EmployerProfile).filter(EmployerProfile.user_email == owner_email).first()
    if not profile:
        return {"profile": None}
    return {
        "profile": {
            "id": profile.id,
            "companyName": profile.company_name,
            "companyUrl": profile.company_url,
            "companyLogo": profile.company_logo,
            "post": profile.post,
            "description": profile.description,
            "rolesInterestedIn": _json_loads(profile.roles_interested_in, []),
        }
    }


@app.get("/jobs")
async def list_jobs(db: Session = Depends(get_db)):
    jobs = db.query(Job).order_by(Job.created_at.desc()).all()
    return {
        "jobs": [
            {
                "id": j.id,
                "company_name": j.company_name,
                "title": j.title,
                "department": j.department,
                "location": j.location,
                "description": j.description,
                "requirements": _json_loads(j.requirements, []),
                "salary_range": j.salary_range,
                "status": j.status,
                "created_at": j.created_at.isoformat() if j.created_at else None,
            }
            for j in jobs
        ]
    }


@app.post("/jobs", status_code=201)
async def create_job(
    payload: JobCreateRequest,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    job = Job(
        id=str(uuid.uuid4()),
        company_name=payload.company_name or "TalentLens Partner",
        title=payload.title.strip(),
        department=payload.department or "Engineering",
        location=payload.location or "Remote",
        description=payload.description.strip(),
        requirements=json.dumps(payload.requirements),
        salary_range=payload.salary_range or "",
        status="PUBLISHED",
        created_by_email=current_user.email if current_user else "",
    )
    db.add(job)
    db.add(
        ActivityLog(
            id=str(uuid.uuid4()),
            actor_email=current_user.email if current_user else "hr@talentlens.ai",
            action="Job Created",
            details=f"Published role: {job.title}",
        )
    )
    db.commit()
    db.refresh(job)
    return {"id": job.id, "title": job.title, "status": job.status}


@app.delete("/jobs/{job_id}")
async def delete_job(job_id: str, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    db.delete(job)
    db.commit()
    return {"message": "Job deleted"}


@app.get("/candidates")
async def list_candidates(status_filter: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(CandidateResume)
    if status_filter:
        query = query.filter(CandidateResume.status == status_filter.upper())
    items = query.order_by(CandidateResume.ats_score.desc(), CandidateResume.created_at.desc()).all()
    return {"candidates": [_serialize_resume(item) for item in items]}


@app.post("/candidates", status_code=201)
async def add_candidate(
    payload: CandidateCreateRequest,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    skills_list = [s.strip() for s in payload.skills.split(",") if s.strip()]
    email_val = (payload.email or f"{payload.name.lower().replace(' ', '.')}@candidate.local").strip().lower()
    candidate = CandidateResume(
        id=str(uuid.uuid4()),
        user_email=email_val,
        candidate_name=payload.name.strip(),
        target_role=payload.hiring_post.strip(),
        skills=json.dumps(skills_list),
        ats_score=float(payload.ats_score or 85.0),
        role_fit=float(payload.ats_score or 85.0),
        matched_keywords=json.dumps([s.lower() for s in skills_list]),
        missing_keywords=json.dumps([]),
        status=(payload.status or "HIRED").upper(),
    )
    db.add(candidate)
    db.add(
        ActivityLog(
            id=str(uuid.uuid4()),
            actor_email=current_user.email if current_user else "hr@talentlens.ai",
            action="Candidate Added",
            details=f"{candidate.candidate_name} added for {candidate.target_role} ({candidate.status})",
        )
    )
    db.commit()
    db.refresh(candidate)
    return {"candidate": _serialize_resume(candidate)}


@app.patch("/candidates/{candidate_id}/status")
async def update_candidate_status(
    candidate_id: str,
    payload: CandidateStatusUpdate,
    db: Session = Depends(get_db),
):
    candidate = db.query(CandidateResume).filter(CandidateResume.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    candidate.status = payload.status.upper()
    candidate.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(candidate)
    return {"candidate": _serialize_resume(candidate)}


@app.get("/rank/candidates")
async def rank_candidates(db: Session = Depends(get_db)):
    items = db.query(CandidateResume).order_by(CandidateResume.ats_score.desc()).all()
    ranked = []
    for idx, item in enumerate(items, start=1):
        data = _serialize_resume(item)
        data["rank"] = idx
        ranked.append(data)
    return {"candidates": ranked}


@app.post("/rank/match")
async def match_candidates_to_jd(payload: RankMatchRequest, db: Session = Depends(get_db)):
    items = db.query(CandidateResume).all()
    scored = []
    for item in items:
        skills_list = _json_loads(item.skills, [])
        combined = "\n".join(filter(None, [item.raw_text, item.summary, item.experience, " ".join(skills_list)]))
        ats_score, role_fit, matched, missing = score_resume_against_role(
            raw_text=combined,
            skills=skills_list,
            target_role=payload.role or item.target_role or "Software Engineer",
            job_description=payload.job_description or None,
        )
        data = _serialize_resume(item)
        data["match_score"] = role_fit if (payload.job_description or payload.role) else item.ats_score
        data["matched_keywords"] = matched
        data["missing_keywords"] = missing
        scored.append(data)

    scored.sort(key=lambda x: x["match_score"], reverse=True)
    for idx, entry in enumerate(scored, start=1):
        entry["rank"] = idx
    return {"candidates": scored}


@app.get("/interviews")
async def list_interviews(
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    query = db.query(Interview)
    if current_user and current_user.role == "employee":
        query = query.filter(
            (Interview.candidate_email == current_user.email) | (Interview.candidate_email == "")
        )
    items = query.order_by(Interview.date_str.asc(), Interview.start_time.asc()).all()
    return {"interviews": [_serialize_interview(item) for item in items]}


@app.post("/interviews", status_code=201)
async def create_interview(
    payload: InterviewCreateRequest,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    try:
        start_dt = datetime.strptime(f"{payload.date_str} {payload.start_time}", "%Y-%m-%d %H:%M")
        end_dt = datetime.strptime(f"{payload.date_str} {payload.end_time}", "%Y-%m-%d %H:%M")
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date or time format")

    if end_dt <= start_dt or (end_dt - start_dt).total_seconds() < 1800:
        raise HTTPException(status_code=400, detail="Meeting must be at least 30 minutes long and end after start time.")

    same_day = db.query(Interview).filter(Interview.date_str == payload.date_str).all()
    for existing in same_day:
        ex_start = datetime.strptime(f"{existing.date_str} {existing.start_time}", "%Y-%m-%d %H:%M")
        ex_end = datetime.strptime(f"{existing.date_str} {existing.end_time}", "%Y-%m-%d %H:%M")
        if start_dt < ex_end and end_dt > ex_start:
            raise HTTPException(status_code=400, detail="This time interval overlaps with an existing interview.")

    interview = Interview(
        id=str(uuid.uuid4()),
        candidate_name=payload.candidate_name.strip(),
        candidate_email=(payload.candidate_email or "").strip().lower(),
        interviewer_email=current_user.email if current_user else "",
        role=payload.role or "Technical Interview",
        company_name=payload.company_name or "TalentLens Partner",
        date_str=payload.date_str,
        start_time=payload.start_time,
        end_time=payload.end_time,
        meeting_url=payload.meeting_url or "https://meet.google.com",
        status="Confirmed",
    )
    db.add(interview)
    if interview.candidate_email:
        db.add(
            Notification(
                id=str(uuid.uuid4()),
                user_email=interview.candidate_email,
                title="Interview Scheduled",
                message=f"Interview for {interview.role} scheduled on {interview.date_str} ({interview.start_time}-{interview.end_time}).",
                type="info",
                unread=True,
            )
        )
    db.add(
        ActivityLog(
            id=str(uuid.uuid4()),
            actor_email=current_user.email if current_user else "hr@talentlens.ai",
            action="Interview Scheduled",
            details=f"{interview.candidate_name} on {interview.date_str} {interview.start_time}-{interview.end_time}",
        )
    )
    db.commit()
    db.refresh(interview)
    return {"interview": _serialize_interview(interview)}


@app.delete("/interviews/{interview_id}")
async def delete_interview(interview_id: str, db: Session = Depends(get_db)):
    item = db.query(Interview).filter(Interview.id == interview_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Interview not found")
    db.delete(item)
    db.commit()
    return {"message": "Interview removed"}


@app.get("/kanban")
async def list_kanban_tasks(
    board_type: str = "hr",
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    owner_email = current_user.email if current_user else f"default_{board_type}"
    tasks = (
        db.query(KanbanTask)
        .filter(KanbanTask.owner_email == owner_email, KanbanTask.board_type == board_type)
        .order_by(KanbanTask.created_at.asc())
        .all()
    )
    return {
        "tasks": [
            {
                "id": t.id,
                "column_title": t.column_title,
                "content": t.content,
                "priority": t.priority or "medium",
                "due_date": t.due_date or "",
                "created_at": int(t.created_at.timestamp() * 1000) if t.created_at else 0,
            }
            for t in tasks
        ]
    }


@app.post("/kanban", status_code=201)
async def create_kanban_task(
    payload: KanbanCreateRequest,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    owner_email = current_user.email if current_user else f"default_{payload.board_type}"
    task = KanbanTask(
        id=str(uuid.uuid4()),
        owner_email=owner_email,
        board_type=payload.board_type,
        column_title=payload.column_title,
        content=payload.content.strip(),
        priority=payload.priority or "medium",
        due_date=payload.due_date or "",
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return {
        "task": {
            "id": task.id,
            "column_title": task.column_title,
            "content": task.content,
            "priority": task.priority,
            "due_date": task.due_date,
            "created_at": int(task.created_at.timestamp() * 1000) if task.created_at else 0,
        }
    }


@app.put("/kanban/{task_id}")
async def update_kanban_task(
    task_id: str,
    payload: KanbanUpdateRequest,
    db: Session = Depends(get_db),
):
    task = db.query(KanbanTask).filter(KanbanTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    if payload.content is not None:
        task.content = payload.content.strip()
    if payload.column_title is not None:
        task.column_title = payload.column_title
    if payload.priority is not None:
        task.priority = payload.priority
    if payload.due_date is not None:
        task.due_date = payload.due_date
    db.commit()
    db.refresh(task)
    return {
        "task": {
            "id": task.id,
            "column_title": task.column_title,
            "content": task.content,
            "priority": task.priority,
            "due_date": task.due_date,
        }
    }


@app.delete("/kanban/{task_id}")
async def delete_kanban_task(task_id: str, db: Session = Depends(get_db)):
    task = db.query(KanbanTask).filter(KanbanTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(task)
    db.commit()
    return {"message": "Task deleted"}


@app.get("/dashboard/hr-stats")
async def get_hr_stats(db: Session = Depends(get_db)):
    resumes = db.query(CandidateResume).all()
    interviews = db.query(Interview).all()
    jobs = db.query(Job).all()
    activities = db.query(ActivityLog).order_by(ActivityLog.created_at.desc()).limit(6).all()

    role_counts = {}
    score_buckets = {"90-100": 0, "75-89": 0, "50-74": 0, "<50": 0}
    for r in resumes:
        role_name = r.target_role or "Other"
        role_counts[role_name] = role_counts.get(role_name, 0) + 1
        s = float(r.ats_score or 0)
        if s >= 90:
            score_buckets["90-100"] += 1
        elif s >= 75:
            score_buckets["75-89"] += 1
        elif s >= 50:
            score_buckets["50-74"] += 1
        else:
            score_buckets["<50"] += 1

    return {
        "stats": {
            "total_candidates": len(resumes),
            "hired_candidates": sum(1 for r in resumes if r.status == "HIRED"),
            "scheduled_interviews": len(interviews),
            "total_jobs": len(jobs),
            "open_jobs": sum(1 for j in jobs if j.status == "PUBLISHED"),
            "avg_ats_score": round(sum(r.ats_score for r in resumes) / len(resumes), 1) if resumes else 0.0,
        },
        "role_distribution": [{"name": k, "value": v} for k, v in role_counts.items()],
        "score_distribution": [{"name": k, "value": v} for k, v in score_buckets.items()],
        "recent_activities": [
            {
                "id": a.id,
                "action": a.action,
                "details": a.details,
                "created_at": a.created_at.isoformat() if a.created_at else None,
            }
            for a in activities
        ],
    }


@app.get("/dashboard/candidate-stats")
async def get_candidate_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resume = db.query(CandidateResume).filter(CandidateResume.user_email == current_user.email).first()
    interviews_count = (
        db.query(Interview)
        .filter((Interview.candidate_email == current_user.email) | (Interview.candidate_email == ""))
        .count()
    )
    unread_count = (
        db.query(Notification)
        .filter(Notification.user_email == current_user.email, Notification.unread == True)
        .count()
    )
    return {
        "has_resume": resume is not None,
        "ats_score": round(resume.ats_score, 1) if resume else 0.0,
        "role_fit": round(resume.role_fit, 1) if resume else 0.0,
        "skills_count": len(_json_loads(resume.skills, [])) if resume else 0,
        "interviews_count": interviews_count,
        "unread_notifications": unread_count,
    }


@app.get("/notifications")
async def list_notifications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    items = (
        db.query(Notification)
        .filter(Notification.user_email == current_user.email)
        .order_by(Notification.created_at.desc())
        .all()
    )
    return {
        "notifications": [
            {
                "id": n.id,
                "title": n.title,
                "message": n.message,
                "type": n.type,
                "unread": bool(n.unread),
                "created_at": n.created_at.isoformat() if n.created_at else None,
            }
            for n in items
        ]
    }


@app.post("/notifications/mark-read")
async def mark_notifications_read(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    db.query(Notification).filter(Notification.user_email == current_user.email).update({"unread": False})
    db.commit()
    return {"message": "All notifications marked as read"}


@app.post("/contact", status_code=201)
async def submit_contact(payload: ContactRequest, db: Session = Depends(get_db)):
    entry = ContactSubmission(
        id=str(uuid.uuid4()),
        kind=payload.kind or "contact",
        name=payload.name.strip(),
        email=payload.email.lower(),
        company=payload.company or "",
        phone=payload.phone or "",
        company_size=payload.company_size or "",
        job_role=payload.job_role or "",
        purpose=payload.purpose or "",
        subject=payload.subject or "",
        message=payload.message.strip(),
        contact_method=payload.contact_method or "Email",
    )
    db.add(entry)
    db.commit()
    return {"message": "Submission received successfully", "id": entry.id}


@app.post("/newsletter", status_code=201)
async def subscribe_newsletter(payload: NewsletterRequest, db: Session = Depends(get_db)):
    entry = ContactSubmission(
        id=str(uuid.uuid4()),
        kind="newsletter",
        email=payload.email.lower(),
        message="Newsletter subscription",
    )
    db.add(entry)
    db.commit()
    return {"message": "Subscribed successfully", "id": entry.id}


@app.post("/support/chat")
async def support_chat(payload: ChatMessageRequest):
    msg = payload.message.lower()
    if "resume" in msg or "ats" in msg or "upload" in msg:
        reply = "You can upload a PDF, DOCX, or TXT resume on the Resume page. Our backend parses your text and computes your ATS score and matched skills automatically."
    elif "interview" in msg or "schedule" in msg:
        reply = "HR teams can schedule interviews under HR -> Schedule, and confirmed rounds appear under Candidate -> Schedule."
    elif "rank" in msg or "score" in msg:
        reply = "HR can rank candidates against any job description under HR -> Rank, while candidates can inspect their ATS breakdown under Candidate -> Rank."
    else:
        reply = "Thanks for contacting TalentLens AI Support! Your message has been logged and a specialist will follow up if needed."
    return {"reply": reply}

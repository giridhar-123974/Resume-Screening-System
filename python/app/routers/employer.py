from datetime import datetime
import json
from typing import List, Optional
import uuid
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.core.database import ActivityLog, CandidateResume, EmployerProfile, Job, User, get_db
from app.core.security import get_optional_user
from app.routers.resumes import json_loads, serialize_resume
from app.services.parser import score_resume_against_role

router = APIRouter(tags=["employer"])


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


@router.post("/employer/profile")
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

    existing_titles = {
        j.title.lower()
        for j in db.query(Job).filter(Job.created_by_email == owner_email).all()
    }
    for role_title in payload.rolesInterestedIn:
        cleaned = role_title.strip()
        if cleaned and cleaned.lower() not in existing_titles:
            db.add(
                Job(
                    id=str(uuid.uuid4()),
                    company_name=profile.company_name,
                    title=cleaned,
                    description=profile.description,
                    requirements=json.dumps([cleaned]),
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
            "rolesInterestedIn": json_loads(profile.roles_interested_in, []),
        },
    }


@router.get("/employer/profile")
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
            "rolesInterestedIn": json_loads(profile.roles_interested_in, []),
        }
    }


@router.get("/jobs")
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
                "requirements": json_loads(j.requirements, []),
                "salary_range": j.salary_range,
                "status": j.status,
                "created_at": j.created_at.isoformat() if j.created_at else None,
            }
            for j in jobs
        ]
    }


@router.post("/jobs", status_code=201)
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


@router.delete("/jobs/{job_id}")
async def delete_job(job_id: str, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    db.delete(job)
    db.commit()
    return {"message": "Job deleted"}


@router.get("/candidates")
async def list_candidates(status_filter: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(CandidateResume)
    if status_filter:
        query = query.filter(CandidateResume.status == status_filter.upper())
    items = query.order_by(CandidateResume.ats_score.desc(), CandidateResume.created_at.desc()).all()
    return {"candidates": [serialize_resume(item) for item in items]}


@router.post("/candidates", status_code=201)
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
    return {"candidate": serialize_resume(candidate)}


@router.patch("/candidates/{candidate_id}/status")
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
    return {"candidate": serialize_resume(candidate)}


@router.get("/rank/candidates")
async def rank_candidates(db: Session = Depends(get_db)):
    items = db.query(CandidateResume).order_by(CandidateResume.ats_score.desc()).all()
    ranked = []
    for idx, item in enumerate(items, start=1):
        data = serialize_resume(item)
        data["rank"] = idx
        ranked.append(data)
    return {"candidates": ranked}


@router.post("/rank/match")
async def match_candidates_to_jd(payload: RankMatchRequest, db: Session = Depends(get_db)):
    items = db.query(CandidateResume).all()
    scored = []
    for item in items:
        skills_list = json_loads(item.skills, [])
        combined = "\n".join(filter(None, [item.raw_text, item.summary, item.experience, " ".join(skills_list)]))
        _, role_fit, matched, missing = score_resume_against_role(
            raw_text=combined,
            skills=skills_list,
            target_role=payload.role or item.target_role or "Software Engineer",
            job_description=payload.job_description or None,
        )
        data = serialize_resume(item)
        data["match_score"] = role_fit if (payload.job_description or payload.role) else item.ats_score
        data["matched_keywords"] = matched
        data["missing_keywords"] = missing
        scored.append(data)

    scored.sort(key=lambda x: x["match_score"], reverse=True)
    for idx, entry in enumerate(scored, start=1):
        entry["rank"] = idx
    return {"candidates": scored}

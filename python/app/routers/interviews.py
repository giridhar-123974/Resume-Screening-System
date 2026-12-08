from datetime import datetime
from typing import Optional
import uuid
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.core.database import ActivityLog, Interview, Notification, User, get_db
from app.core.security import get_optional_user

router = APIRouter(prefix="/interviews", tags=["interviews"])


def serialize_interview(item: Interview) -> dict:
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


class InterviewCreateRequest(BaseModel):
    candidate_name: str
    candidate_email: Optional[str] = ""
    role: Optional[str] = "Technical Interview"
    company_name: Optional[str] = "TalentLens Partner"
    date_str: str
    start_time: str
    end_time: str
    meeting_url: Optional[str] = "https://meet.google.com"


@router.get("")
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
    return {"interviews": [serialize_interview(item) for item in items]}


@router.post("", status_code=201)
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
        raise HTTPException(
            status_code=400,
            detail="Meeting must be at least 30 minutes long and end after start time.",
        )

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
    return {"interview": serialize_interview(interview)}


@router.delete("/{interview_id}")
async def delete_interview(interview_id: str, db: Session = Depends(get_db)):
    item = db.query(Interview).filter(Interview.id == interview_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Interview not found")
    db.delete(item)
    db.commit()
    return {"message": "Interview removed"}

from typing import Optional
import uuid
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
from app.core.database import (
    ActivityLog,
    CandidateResume,
    ContactSubmission,
    Interview,
    Job,
    KanbanTask,
    Notification,
    User,
    get_db,
)
from app.core.security import get_current_user, get_optional_user
from app.routers.resumes import json_loads

router = APIRouter(tags=["workspace"])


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


@router.get("/kanban")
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


@router.post("/kanban", status_code=201)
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


@router.put("/kanban/{task_id}")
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


@router.delete("/kanban/{task_id}")
async def delete_kanban_task(task_id: str, db: Session = Depends(get_db)):
    task = db.query(KanbanTask).filter(KanbanTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(task)
    db.commit()
    return {"message": "Task deleted"}


@router.get("/dashboard/hr-stats")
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


@router.get("/dashboard/candidate-stats")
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
        "skills_count": len(json_loads(resume.skills, [])) if resume else 0,
        "interviews_count": interviews_count,
        "unread_notifications": unread_count,
    }


@router.get("/notifications")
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


@router.post("/notifications/mark-read")
async def mark_notifications_read(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    db.query(Notification).filter(Notification.user_email == current_user.email).update({"unread": False})
    db.commit()
    return {"message": "All notifications marked as read"}


@router.post("/contact", status_code=201)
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


@router.post("/newsletter", status_code=201)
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


@router.post("/support/chat")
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

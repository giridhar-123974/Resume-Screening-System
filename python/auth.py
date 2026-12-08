from datetime import datetime, timedelta
from typing import Optional
import os
import uuid
import bcrypt
from fastapi import APIRouter, Depends, HTTPException, status
from jose import jwt
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
from database import ActivityLog, Notification, User, get_db
from dependencies import ALGORITHM, SECRET_KEY, get_current_user

ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24h for smooth local/live sessions
REFRESH_TOKEN_EXPIRE_DAYS = 7

router = APIRouter(prefix="/auth", tags=["auth"])


class UserCreate(BaseModel):
    email: EmailStr
    password: str
    first_name: str
    last_name: Optional[str] = ""
    role: str = "employee"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserProfileUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    country: Optional[str] = None
    language: Optional[str] = None
    date_of_birth: Optional[str] = None
    headline: Optional[str] = None
    location: Optional[str] = None
    avatar_url: Optional[str] = None


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str


class ResetPassword(BaseModel):
    token: str
    new_password: str


class ForgotPassword(BaseModel):
    email: EmailStr


def _normalize_role(role: str) -> str:
    r = (role or "employee").strip().lower()
    if r in ("employer", "recruiter", "hr", "admin"):
        return "employer"
    return "employee"


def _serialize_user(user: User) -> dict:
    return {
        "id": user.id,
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name or "",
        "role": user.role,
        "phone": user.phone or "",
        "country": user.country or "India",
        "language": user.language or "English (United States)",
        "date_of_birth": user.date_of_birth or "",
        "headline": user.headline or ("HR Recruiter" if user.role == "employer" else "Candidate"),
        "location": user.location or "",
        "avatar_url": user.avatar_url or "/assets/avatar.png",
    }


def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(
            plain_password.encode("utf-8")[:72],
            hashed_password.encode("utf-8"),
        )
    except Exception:
        return False


def get_password_hash(password: str) -> str:
    return bcrypt.hashpw(
        password.encode("utf-8")[:72],
        bcrypt.gensalt(),
    ).decode("utf-8")


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register_user(user: UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.email == user.email.lower()).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    if len(user.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")

    normalized_role = _normalize_role(user.role)
    user_id = str(uuid.uuid4())
    db_user = User(
        id=user_id,
        email=user.email.lower(),
        password_hash=get_password_hash(user.password),
        first_name=user.first_name.strip(),
        last_name=(user.last_name or "").strip(),
        role=normalized_role,
        headline="HR Manager" if normalized_role == "employer" else "Job Candidate",
    )
    db.add(db_user)
    db.add(
        Notification(
            id=str(uuid.uuid4()),
            user_email=db_user.email,
            title="Welcome to TalentLens AI!",
            message=(
                "Complete your company profile to start ranking candidates."
                if normalized_role == "employer"
                else "Upload your resume to get your live ATS score and skill insights."
            ),
            type="info",
            unread=True,
        )
    )
    db.add(
        ActivityLog(
            id=str(uuid.uuid4()),
            actor_email=db_user.email,
            action="Account Registered",
            details=f"{db_user.first_name} registered as {normalized_role}",
        )
    )
    db.commit()
    db.refresh(db_user)

    access_token = create_access_token(data={"sub": db_user.id, "role": db_user.role})
    refresh_token = create_access_token(
        data={"sub": db_user.id, "type": "refresh"},
        expires_delta=timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS),
    )

    return {
        "message": "User registered successfully",
        "user_id": user_id,
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": _serialize_user(db_user),
    }


@router.post("/login")
async def login_user(user: UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user.email.lower()).first()
    if not db_user or not verify_password(user.password, db_user.password_hash):
        raise HTTPException(status_code=401, detail="Incorrect email or password")

    access_token = create_access_token(data={"sub": db_user.id, "role": db_user.role})
    refresh_token = create_access_token(
        data={"sub": db_user.id, "type": "refresh"},
        expires_delta=timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS),
    )

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": _serialize_user(db_user),
    }


@router.get("/me")
async def read_users_me(current_user: User = Depends(get_current_user)):
    return _serialize_user(current_user)


@router.put("/me")
async def update_users_me(
    updates: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    for field, value in updates.model_dump(exclude_unset=True).items():
        if value is not None:
            setattr(current_user, field, value)
    current_user.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(current_user)
    return {"message": "Profile updated", "user": _serialize_user(current_user)}


@router.post("/change-password")
async def change_password(
    payload: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not verify_password(payload.current_password, current_user.password_hash):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    if len(payload.new_password) < 6:
        raise HTTPException(status_code=400, detail="New password must be at least 6 characters")

    current_user.password_hash = get_password_hash(payload.new_password)
    current_user.updated_at = datetime.utcnow()
    db.commit()
    return {"message": "Password updated successfully"}


@router.delete("/me")
async def delete_account(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    db.delete(current_user)
    db.commit()
    return {"message": "Account deleted successfully"}


@router.post("/logout")
async def logout_user():
    return {"message": "Successfully logged out"}


@router.post("/forgot-password")
async def forgot_password(req: ForgotPassword, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email.lower()).first()
    if not user:
        return {"message": "If that email is in our system, a reset link has been sent."}

    reset_token = str(uuid.uuid4())
    user.reset_token = reset_token
    user.reset_token_expiry = datetime.utcnow() + timedelta(hours=1)
    db.commit()
    return {
        "message": "If that email is in our system, a reset link has been sent.",
        "debug_reset_token": reset_token,
    }


@router.post("/reset-password")
async def reset_password(req: ResetPassword, db: Session = Depends(get_db)):
    user = (
        db.query(User)
        .filter(User.reset_token == req.token, User.reset_token_expiry > datetime.utcnow())
        .first()
    )
    if not user:
        raise HTTPException(status_code=400, detail="Invalid or expired reset token")

    user.password_hash = get_password_hash(req.new_password)
    user.reset_token = None
    user.reset_token_expiry = None
    db.commit()
    return {"message": "Password has been reset successfully"}

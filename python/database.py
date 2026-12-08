import os
from datetime import datetime
from pathlib import Path
from dotenv import load_dotenv
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    Integer,
    String,
    Text,
    create_engine,
    text,
)
from sqlalchemy.orm import declarative_base, sessionmaker

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")
load_dotenv(BASE_DIR.parent / ".env")

DEFAULT_SQLITE_URL = f"sqlite:///{(BASE_DIR / 'talentlens.db').as_posix()}"


def _resolve_database_url() -> str:
    env_url = os.getenv("DATABASE_URL")
    if not env_url or env_url.startswith("sqlite"):
        return env_url or DEFAULT_SQLITE_URL

    if env_url.startswith("postgres://"):
        env_url = env_url.replace("postgres://", "postgresql://", 1)

    # Verify PostgreSQL reachability; fall back to local SQLite if Postgres is not running locally
    try:
        probe_engine = create_engine(env_url, connect_args={"connect_timeout": 2})
        with probe_engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        probe_engine.dispose()
        return env_url
    except Exception as exc:
        print(f"PostgreSQL unavailable ({exc}); using local SQLite database at {DEFAULT_SQLITE_URL}")
        return DEFAULT_SQLITE_URL


DATABASE_URL = _resolve_database_url()

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    first_name = Column(String, nullable=False)
    last_name = Column(String, nullable=True, default="")
    role = Column(String, nullable=False, default="employee")  # employee | employer
    phone = Column(String, nullable=True, default="")
    country = Column(String, nullable=True, default="India")
    language = Column(String, nullable=True, default="English (United States)")
    date_of_birth = Column(String, nullable=True, default="")
    headline = Column(String, nullable=True, default="")
    location = Column(String, nullable=True, default="")
    avatar_url = Column(String, nullable=True, default="/assets/avatar.png")
    reset_token = Column(String, nullable=True)
    reset_token_expiry = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class EmployerProfile(Base):
    __tablename__ = "employer_profiles"

    id = Column(String, primary_key=True, index=True)
    user_email = Column(String, unique=True, index=True, nullable=False)
    company_name = Column(String, nullable=False)
    company_url = Column(String, nullable=False)
    company_logo = Column(Text, nullable=True, default="")
    post = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    roles_interested_in = Column(Text, nullable=False, default="[]")  # JSON list
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Job(Base):
    __tablename__ = "jobs"

    id = Column(String, primary_key=True, index=True)
    company_name = Column(String, nullable=False)
    title = Column(String, nullable=False)
    department = Column(String, nullable=True, default="Engineering")
    location = Column(String, nullable=True, default="Remote")
    description = Column(Text, nullable=False, default="")
    requirements = Column(Text, nullable=False, default="[]")  # JSON list
    salary_range = Column(String, nullable=True, default="")
    status = Column(String, nullable=False, default="PUBLISHED")
    created_by_email = Column(String, nullable=True, default="")
    created_at = Column(DateTime, default=datetime.utcnow)


class CandidateResume(Base):
    __tablename__ = "candidate_resumes"

    id = Column(String, primary_key=True, index=True)
    user_email = Column(String, index=True, nullable=False)
    candidate_name = Column(String, nullable=False)
    phone = Column(String, nullable=True, default="")
    location = Column(String, nullable=True, default="")
    target_role = Column(String, nullable=True, default="Software Engineer")
    file_name = Column(String, nullable=True, default="")
    file_url = Column(String, nullable=True, default="")
    raw_text = Column(Text, nullable=True, default="")
    summary = Column(Text, nullable=True, default="")
    experience = Column(Text, nullable=True, default="")
    education = Column(Text, nullable=True, default="")
    skills = Column(Text, nullable=False, default="[]")  # JSON list
    ats_score = Column(Float, nullable=False, default=0.0)
    role_fit = Column(Float, nullable=False, default=0.0)
    matched_keywords = Column(Text, nullable=False, default="[]")  # JSON list
    missing_keywords = Column(Text, nullable=False, default="[]")  # JSON list
    status = Column(String, nullable=False, default="SCREENING")  # SCREENING | SHORTLISTED | HIRED
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Interview(Base):
    __tablename__ = "interviews"

    id = Column(String, primary_key=True, index=True)
    candidate_name = Column(String, nullable=False)
    candidate_email = Column(String, nullable=True, default="")
    interviewer_email = Column(String, nullable=True, default="")
    role = Column(String, nullable=True, default="Technical Interview")
    company_name = Column(String, nullable=True, default="TalentLens Partner")
    date_str = Column(String, nullable=False)  # yyyy-MM-dd
    start_time = Column(String, nullable=False)  # HH:mm
    end_time = Column(String, nullable=False)  # HH:mm
    meeting_url = Column(String, nullable=True, default="https://meet.google.com")
    status = Column(String, nullable=False, default="Confirmed")
    created_at = Column(DateTime, default=datetime.utcnow)


class KanbanTask(Base):
    __tablename__ = "kanban_tasks"

    id = Column(String, primary_key=True, index=True)
    owner_email = Column(String, index=True, nullable=False)
    board_type = Column(String, nullable=False, default="hr")  # hr | candidate
    column_title = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    priority = Column(String, nullable=True, default="medium")
    due_date = Column(String, nullable=True, default="")
    created_at = Column(DateTime, default=datetime.utcnow)


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(String, primary_key=True, index=True)
    user_email = Column(String, index=True, nullable=False)
    title = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String, nullable=False, default="info")
    unread = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class ContactSubmission(Base):
    __tablename__ = "contact_submissions"

    id = Column(String, primary_key=True, index=True)
    kind = Column(String, nullable=False, default="contact")  # contact | support | newsletter
    name = Column(String, nullable=True, default="")
    email = Column(String, nullable=False)
    company = Column(String, nullable=True, default="")
    phone = Column(String, nullable=True, default="")
    company_size = Column(String, nullable=True, default="")
    job_role = Column(String, nullable=True, default="")
    purpose = Column(String, nullable=True, default="")
    subject = Column(String, nullable=True, default="")
    message = Column(Text, nullable=True, default="")
    contact_method = Column(String, nullable=True, default="Email")
    created_at = Column(DateTime, default=datetime.utcnow)


class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(String, primary_key=True, index=True)
    actor_email = Column(String, nullable=True, default="")
    action = Column(String, nullable=False)
    details = Column(Text, nullable=True, default="")
    created_at = Column(DateTime, default=datetime.utcnow)


def init_db() -> None:
    Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

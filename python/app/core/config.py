import os
from pathlib import Path
from typing import List
from dotenv import load_dotenv

PYTHON_ROOT = Path(__file__).resolve().parents[2]
PROJECT_ROOT = PYTHON_ROOT.parent

load_dotenv(PYTHON_ROOT / ".env")
load_dotenv(PROJECT_ROOT / ".env")

ENVIRONMENT = os.getenv("ENVIRONMENT", "development").lower()
DEFAULT_SQLITE_URL = f"sqlite:///{(PYTHON_ROOT / 'talentlens.db').as_posix()}"

JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "")
if not JWT_SECRET_KEY:
    if ENVIRONMENT == "production":
        raise RuntimeError("JWT_SECRET_KEY must be set in production.")
    JWT_SECRET_KEY = "talentlens-local-dev-secret-key"

JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", str(60 * 24)))
REFRESH_TOKEN_EXPIRE_DAYS = int(os.getenv("REFRESH_TOKEN_EXPIRE_DAYS", "7"))

ENABLE_DEMO_LOGIN = os.getenv("ENABLE_DEMO_LOGIN", "true").lower() in ("1", "true", "yes")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

_raw_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
ALLOWED_ORIGINS: List[str] = [o.strip() for o in _raw_origins.split(",") if o.strip()]

UPLOAD_DIR = PYTHON_ROOT / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
CHROMA_DIR = PYTHON_ROOT / "chroma_db"

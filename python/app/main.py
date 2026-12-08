from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.core.config import ALLOWED_ORIGINS, UPLOAD_DIR
from app.core.database import init_db
from app.routers import auth, employer, interviews, resumes, workspace

init_db()

app = FastAPI(title="TalentLens AI Backend", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

app.include_router(auth.router)
app.include_router(resumes.router)
app.include_router(employer.router)
app.include_router(interviews.router)
app.include_router(workspace.router)


@app.get("/health", tags=["system"])
async def health_check():
    return {"status": "ok"}

# Architecture Overview

TalentLens AI uses a decoupled full-stack architecture separating the **Next.js 14 App Router** client from the **FastAPI** API and NLP processing service.

## High-Level Components

1. **Presentation Layer (`src/`)**
   - **Landing & Public Pages:** `/`, `/about`, `/billing`, `/contact`.
   - **Authentication & Onboarding:** `/login`, `/register`, `/signup-choice`, `/employer-onboarding`, `/upload-resume`.
   - **Role-Based Workspaces:** Shared `DashboardShell` (`src/components/dashboard-shell.tsx`) and `DashboardHeader` (`src/components/dashboard-header.tsx`) power both the **HR Portal (`/h/*`)** and **Candidate Portal (`/u/*`)**.
   - **API Client (`src/lib/api.ts`):** Attaches JWT bearer tokens from session storage and communicates with FastAPI over `NEXT_PUBLIC_API_URL`.

2. **Application & API Layer (`python/app/`)**
   - **`core/config.py`:** Centralizes environment variables, CORS allowed origins, JWT secret enforcement, and upload paths.
   - **`core/database.py`:** SQLAlchemy ORM models (`User`, `EmployerProfile`, `Job`, `CandidateResume`, `Interview`, `KanbanTask`, `Notification`, `ContactSubmission`, `ActivityLog`) with automatic PostgreSQL connectivity probing and SQLite fallback for local development.
   - **`core/security.py`:** `bcrypt` password hashing and `python-jose` JWT bearer authentication.
   - **`routers/`:** Domain-separated API routers (`auth`, `resumes`, `employer`, `interviews`, `workspace`).

3. **NLP & Vector Services (`python/app/services/`)**
   - **`parser.py`:** Extracts text from PDF (`pypdf`), DOCX (XML), and TXT files, identifies technical skills and resume sections, and computes ATS compatibility (`0-100`) and job-description cosine/keyword similarity scores.
   - **`vector_store.py`:** Persists chunked embeddings to ChromaDB when `GEMINI_API_KEY` is configured.

## Production Deployment Topology

- **Frontend:** Vercel (`npm run build`) with `NEXT_PUBLIC_API_URL` pointing to the backend HTTPS endpoint.
- **Backend:** Render / Railway / Fly.io running `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
- **Database:** Managed PostgreSQL via `DATABASE_URL`.

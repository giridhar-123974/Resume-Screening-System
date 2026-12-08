# TalentLens AI — Resume Screening & Hiring Platform

An end-to-end **AI-Powered Resume Screening System** built with **Next.js 14**, **FastAPI**, **SQLAlchemy**, **ChromaDB**, and **Google Gemini** (with automatic local NLP scoring fallback). Candidates can upload resumes to receive real-time ATS scores and skill breakdowns, while HR teams can onboard companies, rank applicants against job descriptions, manage hiring rosters, and schedule interviews.

---

## Core Features

### Candidate Portal (`/u/*` & `/upload-resume`)
- **Resume Parsing & ATS Scoring:** Upload **PDF**, **DOCX**, or **TXT** resumes; extracts contact info, summary, experience, education, and skills, and computes ATS compatibility and role-fit scores.
- **Skill & Keyword Breakdown (`/u/rank`):** Displays detected skills, matched role keywords, and missing recommended keywords.
- **Profile, Resume Editor, & Dashboard (`/u/dashboard`, `/u/resume`, `/u/profile`):** Persistent Kanban task board, editable resume fields with live ATS recalculation, and profile management.
- **Schedule, Notifications, & Support (`/u/schedule`, `/u/notifications`, `/u/settings`, `/u/support`):** View confirmed interviews, mark alerts as read, update passwords/preferences, and contact support.

### HR / Recruiter Portal (`/h/*` & `/employer-onboarding`)
- **Company Onboarding (`/employer-onboarding`):** Configure company profile, logo upload, and target hiring roles (auto-publishes roles to the backend).
- **Hiring Dashboard (`/h/dashboard`):** Real-time candidate counts, ATS score distribution chart, role breakdown, persistent HR Kanban board, and activity log.
- **Candidate Management (`/h/hire`, `/h/hire/new`):** Searchable candidate roster, resume file viewer (`/uploads/...`), status updates (`SCREENING`, `HIRED`), and manual candidate creation.
- **Smart Candidate Ranking (`/h/rank`):** Ranks candidates dynamically against any pasted job description using cosine similarity and skill-overlap scoring.
- **Interview Scheduling (`/h/schedule`):** Calendar scheduler with overlap and minimum-duration validation synced with candidate schedules.

### Authentication & Public Pages
- **JWT Authentication (`/login`, `/register`):** Role-based signup/signin (`employee` / `employer`) using `bcrypt` password hashing and JWT bearer tokens, plus instant DB-backed Demo Sign-In options.
- **Public Pages:** Landing page (`/`), Team (`/about`), Plans (`/billing`), and Contact/Newsletter (`/contact`) persisted to the backend.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Radix UI, Framer Motion, Recharts, Zustand |
| **Backend** | FastAPI, Uvicorn, Pydantic, SQLAlchemy |
| **Database** | PostgreSQL (production) / SQLite (`python/talentlens.db` local fallback) |
| **Parsing & AI** | `pypdf`, native DOCX XML extraction, local NLP/cosine ATS scorer, LangChain text splitters, ChromaDB, optional Google Gemini (`GEMINI_API_KEY`) |
| **Auth** | JWT (`python-jose`), `bcrypt` |

---

## Project Structure

```text
Resume-Screening-System-main/
├── prisma/
│   └── schema.prisma              # Prisma PostgreSQL schema reference
├── public/                        # Static images and assets
├── python/
│   ├── auth.py                    # JWT auth, register, login, profile, password endpoints
│   ├── chromaClient.py            # ChromaDB vector store client
│   ├── database.py                # SQLAlchemy ORM models & PostgreSQL/SQLite resolver
│   ├── dependencies.py            # JWT bearer verification dependencies
│   ├── geminiAPI.py               # Gemini embeddings helper
│   ├── mainFastApi.py             # FastAPI app, uploads, ATS, ranking, interviews, Kanban APIs
│   ├── textExtractor.py           # PDF/DOCX/TXT extraction, skill parser, ATS & JD matcher
│   ├── test_backend.py            # End-to-end backend test suite
│   └── .env.example               # Backend environment template
├── src/
│   ├── app/
│   │   ├── (Landing-Page)/        # Landing navbar and sections
│   │   ├── (hr-dashboard)/h/      # HR portal pages (dashboard, hire, hire/new, rank, schedule, settings, support)
│   │   ├── (user-dashboard)/u/    # Candidate portal pages (dashboard, profile, resume, rank, schedule, notifications, settings, support)
│   │   ├── about/ billing/ contact/
│   │   ├── employer-onboarding/
│   │   ├── login/ register/ signup-choice/ post-login-handler/ upload-resume/
│   │   └── layout.tsx             # Root layout with Sonner & HotToast providers
│   ├── components/                # Shared UI, sidebars, headers, footer, uploader
│   ├── lib/
│   │   ├── api.ts                 # Centralized FastAPI fetch & JWT session client
│   │   └── actions/               # Server actions
│   └── store/                     # Zustand state store
├── .env.example                   # Frontend environment template
├── next.config.mjs                # Next.js config (5 MB Server Action body limit)
├── package.json
├── requirements.txt               # Python backend dependencies
└── start_all.bat                  # Windows convenience launcher
```

---

## Local Setup & Running

### 1. Prerequisites
- **Node.js** 18+ and **npm**
- **Python** 3.10+

### 2. Environment Configuration
Copy the example env files:
```bash
cp .env.example .env
cp python/.env.example python/.env
```
- `.env`: set `NEXT_PUBLIC_API_URL="http://127.0.0.1:8000"`
- `python/.env`: optionally set `DATABASE_URL` (defaults to local SQLite `python/talentlens.db` if PostgreSQL is not running), `JWT_SECRET_KEY`, and `GEMINI_API_KEY`.

### 3. Install & Start Backend (FastAPI)
```bash
cd python
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate
pip install -r ../requirements.txt
python -m uvicorn mainFastApi:app --host 127.0.0.1 --port 8000 --reload
```
Backend API docs will be available at `http://127.0.0.1:8000/docs`.

### 4. Install & Start Frontend (Next.js)
In a separate terminal from the project root:
```bash
npm install
npm run dev
```
Open `http://localhost:3000` in your browser. (On Windows, you can also run `start_all.bat` after installing dependencies.)

---

## Testing & Build Verification

### Backend End-to-End Tests
```bash
cd python
venv\Scripts\python.exe -u test_backend.py
```

### Frontend Type-Check & Production Build
```bash
npx tsc --noEmit
npm run build
```

---

## Key Backend API Endpoints

| Method & Path | Description |
| --- | --- |
| `GET /health` | Health check |
| `POST /auth/register`, `POST /auth/login` | Register or log in and receive JWT token |
| `GET /auth/me`, `PUT /auth/me`, `DELETE /auth/me` | Fetch, update, or delete current user |
| `POST /auth/change-password` | Change password |
| `POST /upload` | Upload PDF/DOCX/TXT resume, parse skills, and compute ATS score |
| `GET /resumes/me`, `PUT /resumes/me` | Fetch or update candidate resume and recalculate ATS score |
| `POST /employer/profile`, `GET /employer/profile` | Save/fetch employer onboarding profile |
| `GET /jobs`, `POST /jobs`, `DELETE /jobs/{id}` | Job posting CRUD |
| `GET /candidates`, `POST /candidates`, `PATCH /candidates/{id}/status` | Candidate roster management |
| `GET /rank/candidates`, `POST /rank/match` | Rank candidates or score against a job description |
| `GET /interviews`, `POST /interviews`, `DELETE /interviews/{id}` | Interview scheduling with overlap checks |
| `GET/POST/PUT/DELETE /kanban` | Persistent Kanban board tasks |
| `GET /dashboard/hr-stats`, `GET /dashboard/candidate-stats` | Live dashboard metrics |
| `GET /notifications`, `POST /notifications/mark-read` | User notifications |
| `POST /contact`, `POST /newsletter`, `POST /support/chat` | Contact inquiries, newsletter, and support chat |

---

## Production Deployment Guide

1. **Database:** Provision a managed **PostgreSQL** database (e.g., Neon, Supabase, Railway, or Render Postgres).
2. **Backend (Render / Railway / Fly.io):**
   - Deploy from the `python/` directory (installing `../requirements.txt` or `pip install -r requirements.txt`).
   - Start command: `uvicorn mainFastApi:app --host 0.0.0.0 --port $PORT`
   - Set environment variables: `DATABASE_URL`, `JWT_SECRET_KEY` (strong random secret), and optionally `GEMINI_API_KEY`.
3. **Frontend (Vercel):**
   - Import the repository in Vercel with root directory set to project root.
   - Set `NEXT_PUBLIC_API_URL` to your deployed FastAPI backend HTTPS URL (no trailing slash).
   - Deploy (`npm run build`).

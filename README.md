# TalentLens AI — Intelligent Resume Screening & Hiring Platform

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**TalentLens AI** is a full-stack, AI-powered recruitment and resume screening platform built with **Next.js 14**, **FastAPI**, **SQLAlchemy**, and **ChromaDB**. It automates resume parsing, ATS compatibility scoring, job-description candidate ranking, and interview scheduling across dedicated **Candidate** and **HR Recruiter** portals.

---

## Problem Statement

Recruiting teams spend hours manually reviewing unstructured resumes in PDF/DOCX formats, while candidates receive little visibility into why their resumes fail automated Applicant Tracking Systems (ATS). Existing tools are often fragmented across separate uploaders, spreadsheets, and scheduling calendars.

## Solution Overview

TalentLens AI unifies both sides of the hiring workflow into a single full-stack platform:
- **Candidates** upload resumes (PDF, DOCX, or TXT), inspect extracted skills and sections, view real-time ATS scores and missing keywords, track tasks, and manage interview schedules.
- **HR Teams** onboard their company and open roles, screen and rank applicants dynamically against custom job descriptions using cosine similarity and keyword matching, manage hiring statuses, and schedule conflict-free interviews.

---

## Key Features

### Candidate Portal (`/u/*` & `/upload-resume`)
- **Automated Resume Parsing:** Extracts plain text from PDF (`pypdf`), DOCX, and TXT uploads, identifying contact details, summary, experience, education, and technical skills.
- **Live ATS Score & Role Fit (`/u/rank`):** Calculates ATS compatibility (`0–100`), role fit percentage, matched keywords, and missing recommended keywords.
- **Interactive Resume Editor (`/u/resume`):** Edit extracted fields and immediately recalculate ATS scores in the database.
- **Personal Workspace (`/u/dashboard`, `/u/profile`, `/u/schedule`, `/u/notifications`, `/u/settings`, `/u/support`):** Persistent Kanban task board, profile editor, confirmed interview viewer, notification center, password updates, and support chat.

### HR / Recruiter Portal (`/h/*` & `/employer-onboarding`)
- **Company Onboarding (`/employer-onboarding`):** Configure company profile, logo upload, and target hiring roles (auto-publishes roles to the job board).
- **Analytics Dashboard (`/h/dashboard`):** Live database metrics (total candidates, average ATS score, scheduled interviews, published jobs), Recharts visualizations, activity log, and persistent HR Kanban board.
- **Candidate Roster & Hiring (`/h/hire`, `/h/hire/new`):** Searchable applicant directory, status updates (`SCREENING`, `HIRED`), direct PDF viewing (`/uploads/...`), and manual candidate onboarding.
- **Dynamic JD Candidate Ranking (`/h/rank`):** Paste any job description to re-rank candidates in real time using TF/cosine similarity and skill overlap.
- **Interview Scheduler (`/h/schedule`):** Interactive calendar with server-side validation for 30-minute minimum duration and overlapping slot prevention.

### Security & Authentication
- **JWT + bcrypt Auth (`/login`, `/register`):** Role-based accounts (`employee` / `employer`) backed by FastAPI JWT tokens and `bcrypt` password hashing.
- **Configurable Demo Access (`POST /auth/demo`):** Server-controlled demo login (`ENABLE_DEMO_LOGIN=true` for evaluation; disable in production).
- **Configurable CORS & Production Guardrails:** Explicit `ALLOWED_ORIGINS` list and mandatory `JWT_SECRET_KEY` check in production.

---

## Architecture Explanation

```text
┌─────────────────────────────┐         HTTPS / JSON + Bearer JWT         ┌──────────────────────────────────┐
│   Next.js 14 Frontend       │ ────────────────────────────────────────▶ │       FastAPI Backend            │
│   (App Router + TypeScript) │                                           │  (python/app/main.py)            │
│                             │ ◀──────────────────────────────────────── │                                  │
│  • Landing & Public Pages   │                                           │  • routers/auth.py (JWT/bcrypt)  │
│  • HR Portal (/h/*)         │                                           │  • routers/resumes.py (/upload)  │
│  • Candidate Portal (/u/*)  │                                           │  • routers/employer.py (/rank)   │
│  • Shared DashboardShell    │                                           │  • routers/interviews.py         │
└─────────────────────────────┘                                           │  • routers/workspace.py          │
                                                                          └───────────────┬──────────────────┘
                                                                                          │
                                                           ┌──────────────────────────────┴──────────────────────────────┐
                                                           ▼                                                             ▼
                                            ┌──────────────────────────────┐                              ┌──────────────────────────────┐
                                            │   SQLAlchemy ORM             │                              │   NLP & Vector Services      │
                                            │   PostgreSQL (Production)    │                              │   • PDF/DOCX/TXT Parser      │
                                            │   SQLite (Local Fallback)    │                              │   • ATS & Cosine JD Scorer   │
                                            └──────────────────────────────┘                              │   • ChromaDB + Gemini (opt.) │
                                                                                                          └──────────────────────────────┘
```

For deeper architectural details, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## Technology Stack

| Category | Technologies |
| --- | --- |
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Radix UI, Framer Motion, Recharts, Zustand, Zod |
| **Backend** | FastAPI, Uvicorn, Pydantic v2, SQLAlchemy |
| **Database** | PostgreSQL (Production), SQLite (Local Development Fallback) |
| **NLP & AI** | `pypdf`, Native DOCX XML Parser, Cosine Similarity & Skill Matcher, LangChain Text Splitters, ChromaDB, Google Gemini (`google-generativeai`) |
| **Auth & Security** | `python-jose` (HS256 JWT), `bcrypt` |

---

## Folder Structure

```text
Resume-Screening-System/
├── docs/
│   └── ARCHITECTURE.md            # System architecture and deployment guide
├── prisma/
│   └── schema.prisma              # Database schema reference
├── public/                        # Static assets and dashboard preview
├── python/
│   ├── app/
│   │   ├── core/
│   │   │   ├── config.py          # Environment, CORS, JWT, and upload path config
│   │   │   ├── database.py        # SQLAlchemy ORM models & PostgreSQL/SQLite resolver
│   │   │   └── security.py        # bcrypt hashing and JWT verification dependencies
│   │   ├── routers/
│   │   │   ├── auth.py            # /auth/* endpoints
│   │   │   ├── employer.py        # /employer/profile, /jobs, /candidates, /rank/*
│   │   │   ├── interviews.py      # /interviews/* endpoints
│   │   │   ├── resumes.py         # /upload, /upload-url, /resumes/me
│   │   │   └── workspace.py       # /kanban, /dashboard/*, /notifications, /contact, /support
│   │   ├── services/
│   │   │   ├── parser.py          # PDF/DOCX/TXT text extraction & ATS/JD scorer
│   │   │   └── vector_store.py    # ChromaDB & optional Gemini embeddings
│   │   └── main.py                # FastAPI application setup
│   ├── tests/
│   │   └── test_api.py            # Automated end-to-end backend test suite
│   ├── mainFastApi.py             # ASGI entrypoint (`uvicorn mainFastApi:app`)
│   └── .env.example               # Backend environment variables template
├── src/
│   ├── app/                       # Next.js App Router pages (Landing, HR, Candidate, Auth)
│   ├── components/                # Shared UI, DashboardShell, DashboardHeader, Sidebars, Uploader
│   ├── hooks/                     # Custom React hooks
│   ├── lib/api.ts                 # Centralized FastAPI client & session helpers
│   └── store/                     # Zustand store
├── .env.example                   # Frontend environment variables template
├── .gitignore
├── CONTRIBUTING.md
├── LICENSE
├── next.config.mjs
├── package.json
├── requirements.txt
└── start_all.bat
```

---

## Installation Steps

### Prerequisites
- **Node.js** 18+ and **npm**
- **Python** 3.10+

### 1. Clone the Repository
```bash
git clone https://github.com/giridhar-123974/Resume-Screening-System.git
cd Resume-Screening-System
```

### 2. Backend Setup (FastAPI)
```bash
cd python
python -m venv venv

# Windows:
venv\Scripts\activate
# macOS / Linux:
# source venv/bin/activate

pip install -r ../requirements.txt
cd ..
```

### 3. Frontend Setup (Next.js)
```bash
npm install
```

---

## Environment Setup

Create `.env` in the project root and `python/.env` inside `python/` from their templates:

```bash
cp .env.example .env
cp python/.env.example python/.env
```

### Frontend (`.env`)
| Variable | Description | Example |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | FastAPI backend base URL | `http://127.0.0.1:8000` |

### Backend (`python/.env`)
| Variable | Description | Example |
| --- | --- | --- |
| `ENVIRONMENT` | `development` or `production` | `development` |
| `DATABASE_URL` | PostgreSQL connection string (falls back to SQLite locally if unreachable) | `postgresql://user:pass@localhost:5432/talentlens` |
| `JWT_SECRET_KEY` | Secret key used to sign JWT tokens (required in production) | `your-random-secret` |
| `ALLOWED_ORIGINS` | Comma-separated allowed CORS origins | `http://localhost:3000,http://127.0.0.1:3000` |
| `ENABLE_DEMO_LOGIN` | Enable `/auth/demo` endpoint (`true`/`false`) | `true` |
| `GEMINI_API_KEY` | Optional Google Gemini API key for enhanced LLM parsing/embeddings | `""` |

---

## Usage Instructions

### Run Locally
1. **Start the FastAPI backend** (from `python/`):
   ```bash
   python -m uvicorn mainFastApi:app --host 127.0.0.1 --port 8000 --reload
   ```
2. **Start the Next.js frontend** (from project root):
   ```bash
   npm run dev
   ```
3. Open `http://localhost:3000` in your browser (Swagger API docs: `http://127.0.0.1:8000/docs`).

### Run Tests & Build Checks
```bash
# Backend end-to-end tests
cd python && venv\Scripts\python.exe -u tests/test_api.py

# Frontend type-check & production build
cd ..
npm run typecheck
npm run build
```

---

## API Documentation

Interactive OpenAPI/Swagger documentation is served automatically at `/docs` when running the backend.

| Group | Endpoints | Description |
| --- | --- | --- |
| **System** | `GET /health` | Service health check |
| **Auth** | `POST /auth/register`, `POST /auth/login`, `POST /auth/demo`, `GET/PUT/DELETE /auth/me`, `POST /auth/change-password` | User registration, login, demo sessions, profile & password management |
| **Resumes** | `POST /upload`, `POST /upload-url`, `GET/PUT /resumes/me` | Resume file parsing, ATS scoring, and candidate resume updates |
| **Employer** | `GET/POST /employer/profile`, `GET/POST/DELETE /jobs`, `GET/POST /candidates`, `PATCH /candidates/{id}/status`, `GET /rank/candidates`, `POST /rank/match` | Company onboarding, job postings, candidate management, and dynamic JD ranking |
| **Interviews** | `GET /interviews`, `POST /interviews`, `DELETE /interviews/{id}` | Interview scheduling with overlap & duration validation |
| **Workspace** | `GET/POST/PUT/DELETE /kanban`, `GET /dashboard/hr-stats`, `GET /dashboard/candidate-stats`, `GET /notifications`, `POST /notifications/mark-read`, `POST /contact`, `POST /newsletter`, `POST /support/chat` | Kanban tasks, analytics, notifications, contact forms, and support chat |

---

## Screenshots & Demo

![TalentLens AI Dashboard Preview](public/dashboard-mockup.png)

- **Live Local Demo:** Visit `http://localhost:3000/login` and select **Candidate Demo** or **HR Demo** to explore both portals immediately with real database-backed sessions.

---

## Future Improvements

- Add WebSocket-based real-time recruiter–candidate chat.
- Integrate Google Calendar OAuth for automated calendar invites and video links.
- Add multi-tenant company workspaces and role-based invite emails.
- Migrate all vector queries to managed Pinecone/Qdrant clusters for large-scale semantic search.

---

## Author

**Giridhar Naik**
- GitHub: [@giridhar-123974](https://github.com/giridhar-123974)
- Repository: [Resume-Screening-System](https://github.com/giridhar-123974/Resume-Screening-System)

---

Licensed under the [MIT License](LICENSE).

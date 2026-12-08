import os
import tempfile
import unittest
from pathlib import Path
import httpx

# Isolate test DB in a temporary file before importing database/mainFastApi
_tmp_dir = tempfile.TemporaryDirectory()
os.environ["DATABASE_URL"] = f"sqlite:///{Path(_tmp_dir.name).as_posix()}/test_talentlens.db"

from mainFastApi import app  # noqa: E402
from database import engine  # noqa: E402


def _make_sample_pdf_bytes(text: str) -> bytes:
    escaped = text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
    stream = f"BT /F1 12 Tf 72 720 Td ({escaped}) Tj ET"
    objects = [
        "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
        "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
        "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n",
        f"4 0 obj << /Length {len(stream)} >> stream\n{stream}\nendstream\nendobj\n",
        "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n",
    ]
    header = "%PDF-1.4\n"
    offsets = []
    body = header
    for obj in objects:
        offsets.append(len(body.encode("latin-1")))
        body += obj
    xref_pos = len(body.encode("latin-1"))
    xref = f"xref\n0 {len(objects) + 1}\n0000000000 65535 f \n"
    for off in offsets:
        xref += f"{off:010d} 00000 n \n"
    trailer = f"trailer << /Size {len(objects) + 1} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF"
    return (body + xref + trailer).encode("latin-1")


class TalentLensBackendTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.transport = httpx.ASGITransport(app=app)
        self.client = httpx.AsyncClient(transport=self.transport, base_url="http://test")

    async def asyncTearDown(self):
        await self.client.aclose()

    async def test_01_health(self):
        res = await self.client.get("/health")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["status"], "ok")

    async def test_02_full_end_to_end_flows(self):
        # 1. Register HR & Candidate
        hr_reg = await self.client.post(
            "/auth/register",
            json={
                "email": "hr@acme.com",
                "password": "password123",
                "first_name": "Alex",
                "last_name": "HR",
                "role": "employer",
            },
        )
        self.assertEqual(hr_reg.status_code, 201, hr_reg.text)
        hr_token = hr_reg.json()["access_token"]
        hr_headers = {"Authorization": f"Bearer {hr_token}"}

        cand_reg = await self.client.post(
            "/auth/register",
            json={
                "email": "priya@dev.com",
                "password": "password123",
                "first_name": "Priya",
                "last_name": "Sharma",
                "role": "employee",
            },
        )
        self.assertEqual(cand_reg.status_code, 201, cand_reg.text)
        cand_token = cand_reg.json()["access_token"]
        cand_headers = {"Authorization": f"Bearer {cand_token}"}

        # 2. Login, /auth/me, profile update, and password change
        login_res = await self.client.post("/auth/login", json={"email": "priya@dev.com", "password": "password123"})
        self.assertEqual(login_res.status_code, 200)
        me_res = await self.client.get("/auth/me", headers=cand_headers)
        self.assertEqual(me_res.status_code, 200)
        self.assertEqual(me_res.json()["email"], "priya@dev.com")

        upd_res = await self.client.put("/auth/me", json={"location": "Bengaluru, India"}, headers=cand_headers)
        self.assertEqual(upd_res.status_code, 200)
        self.assertEqual(upd_res.json()["user"]["location"], "Bengaluru, India")

        pwd_res = await self.client.post(
            "/auth/change-password",
            json={"current_password": "password123", "new_password": "newpassword123"},
            headers=cand_headers,
        )
        self.assertEqual(pwd_res.status_code, 200)

        # 3. Employer onboarding creates company + published jobs
        emp_res = await self.client.post(
            "/employer/profile",
            json={
                "companyName": "Acme Corp",
                "companyUrl": "https://acme.com",
                "post": "CTO",
                "description": "Building AI recruitment pipelines at scale.",
                "rolesInterestedIn": ["Full Stack Developer", "Backend Developer"],
            },
            headers=hr_headers,
        )
        self.assertEqual(emp_res.status_code, 200, emp_res.text)
        jobs_res = await self.client.get("/jobs")
        self.assertEqual(jobs_res.status_code, 200)
        self.assertGreaterEqual(len(jobs_res.json()["jobs"]), 2)

        # 4. Upload real PDF resume and verify NLP parsing + ATS score + static download
        pdf_bytes = _make_sample_pdf_bytes(
            "Priya Sharma priya@dev.com Summary Experienced Full Stack Developer "
            "Skills Python React TypeScript FastAPI PostgreSQL Docker Git "
            "Experience Built scalable web apps Education B.Tech Computer Science"
        )
        upload_res = await self.client.post(
            "/upload",
            files={"file": ("priya_resume.pdf", pdf_bytes, "application/pdf")},
            data={"target_role": "Full Stack Developer"},
            headers=cand_headers,
        )
        self.assertEqual(upload_res.status_code, 200, upload_res.text)
        resume_data = upload_res.json()["resume"]
        self.assertGreater(resume_data["ats_score"], 50)
        self.assertIn("Python", resume_data["skills"])
        self.assertIn("React", resume_data["skills"])

        file_res = await self.client.get(upload_res.json()["url"])
        self.assertEqual(file_res.status_code, 200)

        # 5. Candidate ranking & JD matching
        rank_res = await self.client.post(
            "/rank/match",
            json={"job_description": "Looking for Python FastAPI React Docker engineer"},
        )
        self.assertEqual(rank_res.status_code, 200)
        self.assertGreaterEqual(len(rank_res.json()["candidates"]), 1)
        self.assertEqual(rank_res.json()["candidates"][0]["candidate_name"], "Priya Sharma")

        # 6. Hire candidate manually & update status
        hire_res = await self.client.post(
            "/candidates",
            json={"name": "Rohan Verma", "hiring_post": "Backend Developer", "skills": "Python, SQL, Docker"},
            headers=hr_headers,
        )
        self.assertEqual(hire_res.status_code, 201)

        # 7. Schedule interview + test overlap rejection
        int_res = await self.client.post(
            "/interviews",
            json={
                "candidate_name": "Priya Sharma",
                "candidate_email": "priya@dev.com",
                "role": "Full Stack Developer",
                "company_name": "Acme Corp",
                "date_str": "2026-12-15",
                "start_time": "10:00",
                "end_time": "11:00",
            },
            headers=hr_headers,
        )
        self.assertEqual(int_res.status_code, 201, int_res.text)
        overlap_res = await self.client.post(
            "/interviews",
            json={
                "candidate_name": "Rohan Verma",
                "date_str": "2026-12-15",
                "start_time": "10:30",
                "end_time": "11:30",
            },
            headers=hr_headers,
        )
        self.assertEqual(overlap_res.status_code, 400)

        # 8. Kanban CRUD
        kb_create = await self.client.post(
            "/kanban",
            json={"board_type": "hr", "column_title": "To Do List", "content": "Review Priya"},
            headers=hr_headers,
        )
        self.assertEqual(kb_create.status_code, 201)
        task_id = kb_create.json()["task"]["id"]
        kb_list = await self.client.get("/kanban?board_type=hr", headers=hr_headers)
        self.assertEqual(len(kb_list.json()["tasks"]), 1)
        await self.client.delete(f"/kanban/{task_id}")

        # 9. Notifications & HR/Candidate Stats
        notif_res = await self.client.get("/notifications", headers=cand_headers)
        self.assertGreaterEqual(len(notif_res.json()["notifications"]), 2)
        await self.client.post("/notifications/mark-read", headers=cand_headers)

        hr_stats = await self.client.get("/dashboard/hr-stats")
        self.assertEqual(hr_stats.status_code, 200)
        self.assertGreaterEqual(hr_stats.json()["stats"]["total_candidates"], 2)

        cand_stats = await self.client.get("/dashboard/candidate-stats", headers=cand_headers)
        self.assertEqual(cand_stats.status_code, 200)
        self.assertTrue(cand_stats.json()["has_resume"])

        # 10. Contact, Newsletter, Support Chat
        c_res = await self.client.post(
            "/contact",
            json={"name": "Test", "email": "test@acme.com", "message": "Hello"},
        )
        self.assertEqual(c_res.status_code, 201)
        n_res = await self.client.post("/newsletter", json={"email": "sub@acme.com"})
        self.assertEqual(n_res.status_code, 201)
        chat_res = await self.client.post("/support/chat", json={"message": "How is my ATS score computed?"})
        self.assertEqual(chat_res.status_code, 200)
        self.assertIn("ATS", chat_res.json()["reply"])


if __name__ == "__main__":
    try:
        unittest.main(verbosity=2, exit=False)
    finally:
        engine.dispose()
        try:
            _tmp_dir.cleanup()
        except Exception:
            pass

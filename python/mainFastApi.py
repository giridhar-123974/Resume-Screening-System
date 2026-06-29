from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from textExtractor import extract_text_from_pdf_url, chunk_data
from geminiAPI import get_gemini_embedding
from chromaClient import upsert_to_chroma
from langchain_core.documents import Document
from pathlib import Path
import shutil
import uuid
import os

import auth

app = FastAPI()
app.include_router(auth.router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ResumeURL(BaseModel):
    url: str
    name: str
    email: str


UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    if not file.filename.endswith(('.pdf', '.docx', '.txt')):
        raise HTTPException(status_code=400, detail="Invalid file type. Only PDF, DOCX, and TXT are allowed.")
    
    file_ext = Path(file.filename).suffix
    unique_filename = f"{uuid.uuid4()}{file_ext}"
    file_path = UPLOAD_DIR / unique_filename

    try:
        with file_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Return the local URL or file path for the frontend to store
        # In a real app, you might serve this via a StaticFiles mount
        return {"url": f"/uploads/{unique_filename}", "name": file.filename}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to upload file: {str(e)}")


@app.post("/upload-url")
async def receive_resume_url(data: ResumeURL):
    print("✅ PDF URL received:", data.url)
    print("✅ Name received:", data.name)
    print("✅ Email received:", data.email)

    try:
        # Check for dummy gemini key
        if os.getenv("GEMINI_API_KEY") == "dummy_gemini_key":
            raise Exception("Gemini API key is missing or dummy")
            
        full_text = extract_text_from_pdf_url(data.url)
        documents = [Document(page_content=full_text)]
        split_text = chunk_data(documents)
        chunks = [chunk.page_content for chunk in split_text]

        embeddings = get_gemini_embedding(chunks)
        upsert_to_chroma(chunks, embeddings, data.email)

        return {
            "message": "Embeddings generated and stored successfully!",
            "chunks": chunks,
            "embeddings": embeddings,
        }
    except Exception as e:
        print(f"⚠️ AI Pipeline Failed ({e}). Graceful Degradation active.")
        return {
            "message": "AI Processing skipped. Basic CRUD features remain fully functional.",
            "chunks": ["AI Features Disabled: Missing API Key"],
            "embeddings": [],
        }

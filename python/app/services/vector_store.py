from typing import List
import chromadb
import google.generativeai as genai
from app.core.config import CHROMA_DIR, GEMINI_API_KEY

_chroma_client = chromadb.PersistentClient(path=str(CHROMA_DIR))
try:
    _collection = _chroma_client.get_or_create_collection(name="skillsage")
except Exception as exc:
    print(f"Warning: ChromaDB initialization failed: {exc}")
    _collection = None


def get_gemini_embeddings(text_list: List[str]) -> List[List[float]]:
    if not GEMINI_API_KEY or GEMINI_API_KEY == "dummy_gemini_key":
        return []
    genai.configure(api_key=GEMINI_API_KEY)
    embeddings: List[List[float]] = []
    for text in text_list:
        response = genai.embed_content(
            model="models/embedding-001",
            content=text,
            task_type="retrieval_document",
        )
        embeddings.append(response["embedding"])
    return embeddings


def upsert_to_chroma(chunks: List[str], embeddings: List[List[float]], user_email: str) -> None:
    if not _collection or not embeddings:
        return
    ids = [f"{user_email}_chunk_{i}" for i in range(len(chunks))]
    metadatas = [{"user_email": user_email, "text": text} for text in chunks]
    _collection.upsert(
        ids=ids,
        embeddings=embeddings,
        metadatas=metadatas,
        documents=chunks,
    )

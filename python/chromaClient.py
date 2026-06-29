import chromadb
import os

# Initialize ChromaDB client to store data in a local folder
chroma_client = chromadb.PersistentClient(path="./chroma_db")

try:
    collection = chroma_client.get_or_create_collection(name="skillsage")
except Exception as e:
    print(f"Warning: ChromaDB initialization failed: {e}")
    collection = None

def upsert_to_chroma(chunks, embeddings, user_email):
    if not collection:
        print("ChromaDB is not initialized. Skipping upsert.")
        return

    ids = [f"{user_email}_chunk_{i}" for i in range(len(chunks))]
    metadatas = [{"user_email": user_email, "text": text} for text in chunks]

    # ChromaDB accepts lists of ids, embeddings, metadatas, and documents
    collection.upsert(
        ids=ids,
        embeddings=embeddings,
        metadatas=metadatas,
        documents=chunks
    )
    print(f"✅ Upserted {len(ids)} vectors for {user_email} to ChromaDB")

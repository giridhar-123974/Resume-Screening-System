# 🌐 AI-Powered Resume Screening System

## 🚀 Overview

An **AI-driven hiring platform** that automates resume screening, smart skill matching, and seamless communication between employers and candidates. This system streamlines the hiring workflow for HR professionals—leveraging the power of **AI and NLP** to **analyze resumes**, **shortlist candidates**, and **schedule interviews** effortlessly.

---

## 🌟 Features

### 📂 Resume Upload & AI-Powered Parsing

- Supports **PDF**, **DOCX**, **TXT**, and **JSON** formats
- Extracts:
  - ✅ Skills
  - ✅ Work Experience
  - ✅ Education
  - ✅ Projects
- Uses **Hugging Face Transformers** for deep NLP-based parsing

---

### 🎯 Smart Resume Ranking System

- Intelligent matching of resumes to job descriptions
- Ranking powered by **Cosine Similarity**
- **LangChain-based RAG** system to answer employer queries using resume data

#### 🔍 Feature Comparison Table

| Feature                              | Description                          | Technology Used                       |
| ------------------------------------ | ------------------------------------ | ------------------------------------- |
| Resume Ranking                       | Match resumes to job roles           | OpenAI Embeddings + Cosine Similarity |
| Semantic Search for Employer Queries | Query over resume database           | LangChain (RAG System)                |
| Skill-Based Filtering                | Filter by categorized skills         | Custom NLP + Categorization           |
| Resume Parsing                       | Extract structured info from resumes | Hugging Face Transformers             |

---

### 📊 HR Dashboard with Skill Visualization

- Powerful filtering (skills, experience, location, etc.)
- **Auto-categorizes skills** into fields like:
  - Machine Learning
  - Web Development
  - Data Science, etc.
- Skill analytics with **Plotly.js**

---

### 💬 Real-Time Communication & Scheduling

- **Live chat** using WebSockets
- **Google Calendar API integration** for scheduling interviews
- Automated **email and SMS** notifications for updates

---

## ⚙️ Setup & Installation

To run this project locally, you need to configure several API keys in the `.env` files.

### 1. Frontend & General Configuration (`/.env`)
Create a `.env` file in the root directory with the following variables:
```env
# Database (PostgreSQL)
DATABASE_URL="postgresql://user:password@localhost:5432/db"
DIRECT_URL="postgresql://user:password@localhost:5432/db"

# Kinde Auth
KINDE_CLIENT_ID="your_kinde_client_id"
KINDE_CLIENT_SECRET="your_kinde_client_secret"
KINDE_ISSUER_URL="https://your_kinde_domain.kinde.com"
KINDE_SITE_URL="http://localhost:3000"
KINDE_POST_LOGOUT_REDIRECT_URL="http://localhost:3000"
KINDE_POST_LOGIN_REDIRECT_URL="http://localhost:3000/post-login-handler"

# UploadThing
UPLOADTHING_SECRET="your_uploadthing_secret"
UPLOADTHING_APP_ID="your_uploadthing_app_id"
```

### 2. Python AI Backend Configuration (`/python/.env`)
Create a `.env` file in the `python/` directory:
```env
GEMINI_API_KEY="your_gemini_api_key"
PINECONE_API_KEY="your_pinecone_api_key"
```

> **Note**: If you do not have UploadThing keys configured, the resume upload dropzone will show an error. You can still test the AI pipeline by clicking the **"Test Demo Resume Instantly"** button which bypasses the upload step.

---

## 🛠️ Tech Stack

### 🧩 Frontend

- **Next.js (React)** – Modern & performant UI
- **TailwindCSS** – Utility-first styling
- **Redux Toolkit** – Efficient state management

### 🔧 Backend

- **FastAPI (Python)** – For AI and NLP processing
- **Node.js + Express.js** – General purpose APIs
- **LangChain** – Handles resume search and retrieval

### 🤖 AI & Data Processing

- **Hugging Face Transformers** – Resume parsing
- **OpenAI Embeddings** – Skill matching logic
- **Pinecone / ChromaDB** – For vector-based searching

### 💾 Storage & Deployment

- **UploadThing / Firebase Storage** – Secure file uploads
- **PostgreSQL + MongoDB** – Hybrid storage for structured and unstructured data

---

## 📌 API Endpoints

### 🔍 Resume Upload & Parsing

- `POST /upload-resume` – Upload a resume and trigger parsing
- `GET /search-resumes` – Retrieve resumes based on job criteria

### 📅 Chat & Scheduling

- `POST /create-event` – Schedule an interview via Google Calendar API
- `GET /messages` – Get chat history between users

---

## 👥 Team Members

- 👨‍💻 **Harshit Srivastava**
- 👩‍💻 **Kavya Sharma**
- 👨‍💻 **Ginish Garg**
- 👨‍💻 **Piyush Goyal**

---

## 🧩 ERD Diagram

> 📌 Here's the Entity-Relationship Diagram showing the system's data architecture:

![ERD Diagram](/public/Diagram.png)

---

## 📜 License

Licensed under the **MIT License** – Feel free to use, modify, and share.

---

## 🚀 Contributions Welcome

Got ideas or improvements?  
👉 Submit a PR or open an issue—we’d love your input!

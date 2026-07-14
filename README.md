# Document Intelligence

A full-stack RAG (Retrieval-Augmented Generation) application that lets you upload a PDF, ask questions about it in plain English, and get back AI-generated answers grounded in the document, complete with page-number citations and relevance scores.

Built as a portfolio project to demonstrate applied AI engineering: retrieval pipelines, LLM integration, and full-stack development.

## Features

- **PDF upload & processing** — extracts text page-by-page and chunks it with overlap for better retrieval
- **Semantic search** — embeddings generated via NVIDIA NIM, stored and queried through ChromaDB
- **Grounded answers** — responses are generated only from retrieved document content, with page citations to prevent hallucination
- **Text-to-speech** — listen to answers read aloud using the browser's built-in speech synthesis
- **Custom animated boot sequence** — terminal-style intro with a typewriter effect and synced sound, built entirely with CSS animations and the Web Audio API

## Tech Stack

**Backend**
- FastAPI (Python)
- NVIDIA NIM API — embeddings (`nvidia/nv-embedqa-e5-v5`) and LLM generation (`meta/llama-3.1-8b-instruct`)
- ChromaDB — local vector database
- pdfplumber — PDF text extraction

**Frontend**
- React + TypeScript + Vite
- Custom CSS (Hack The Box inspired dark/neon-green terminal aesthetic)
- Web Speech API (text-to-speech)
- Web Audio API (UI sound effects)

## How It Works

1. A PDF is uploaded and its text is extracted page by page
2. Text is split into overlapping chunks to preserve context across boundaries
3. Each chunk is embedded and stored in ChromaDB under a document-specific collection
4. When a question is asked, the most relevant chunks are retrieved by semantic similarity
5. Those chunks are passed to the LLM with a system prompt that requires answers to be grounded in the retrieved text, with page citations

## Getting Started

### Backend

```bash
cd backend
python -m venv venv
source venv/Scripts/activate      # Windows (Git Bash)
# source venv/bin/activate         # macOS/Linux
pip install -r requirements.txt
cp .env.example .env               # then add your real NVIDIA NIM API key
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`, connecting to the backend at `http://localhost:8000`.

### Environment Variables

Create a `.env` file inside `backend/` (see `.env.example` for the required format):

NIM_API_KEY=your_nvidia_nim_api_key_here
NIM_BASE_URL=https://integrate.api.nvidia.com/v1

## Project Structure
ai-document-intelligence/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app entry point
│   │   ├── routers/             # API route handlers
│   │   └── services/            # PDF, chunking, embedding, vector store, LLM logic
│   ├── .env.example
│   └── requirements.txt
└── frontend/
├── src/
│   ├── App.tsx
│   ├── App.css
│   └── assets/
└── package.json

## Author

**Aaron Sackitey Teye**
Founder, Nexaflow Digital
[GitHub](https://github.com/Aaronny13)

# Enterprise RAG Document Assistant

A portfolio-ready Retrieval-Augmented Generation (RAG) application. Upload PDF documents, ask questions in natural language, and receive answers grounded in retrieved passages with filename and page references.

## Features
- PDF upload with file type and size validation
- PDF text extraction and page metadata
- Text chunking with overlap
- Local sentence-transformer embeddings
- Persistent Chroma vector database
- Similarity-based retrieval
- Groq-hosted LLM for grounded answers
- Source snippets with filename and page number
- FastAPI backend and responsive web interface

## Architecture

`PDF → PyPDFLoader → Text Splitter → Hugging Face Embeddings → ChromaDB → Retriever → Groq LLM → Answer + Sources`

## Requirements
- Python 3.10–3.12 recommended
- Groq API key
- Internet connection for first-time model download and Groq requests

## Setup (Windows PowerShell)

```powershell
# 1. Create and activate virtual environment
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1

# 2. Install dependencies
python -m pip install --upgrade pip
pip install -r requirements.txt

# 3. Create environment file
Copy-Item .env.example .env
```

Open `.env` and replace `your_groq_api_key_here` with your Groq API key from https://console.groq.com/keys.

```powershell
# 4. Run the application
uvicorn app.main:app --reload
```

Open http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

## How to use
1. Open the web app.
2. Upload a text-based PDF (maximum 20 MB).
3. Wait until indexing completes.
4. Ask a question about the uploaded documents.
5. Review the answer and source filename/page references.

## Project structure

```text
enterprise_rag_document_assistant/
├── app/
│   ├── __init__.py
│   ├── config.py
│   ├── main.py
│   ├── rag.py
│   ├── schemas.py
│   └── static/
│       ├── index.html
│       ├── style.css
│       └── script.js
├── data/
│   ├── chroma/
│   └── uploads/
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```

## Important notes
- Scanned/image-only PDFs need OCR; this starter project currently supports text-based PDFs.
- The Groq API key is read from `.env` on the server and must never be placed in frontend JavaScript or committed to GitHub.
- Uploaded PDFs and Chroma data are stored locally in `data/`.
- For a production deployment, add authentication, per-user document isolation, rate limiting, malware scanning, HTTPS, and a proper database for document ownership.
- Answers can be incorrect. Always verify important information against the cited source pages.

## Resume description
Built an end-to-end RAG document assistant using FastAPI, LangChain, Hugging Face embeddings, ChromaDB, and Groq LLM. Implemented PDF ingestion, semantic retrieval, grounded question answering, and page-level source references through a responsive web interface.

## Screenshots
<img width="959" height="442" alt="image" src="https://github.com/user-attachments/assets/d92f7f6f-14e5-4525-bd66-47a1335e1e15" />

<img width="959" height="434" alt="image" src="https://github.com/user-attachments/assets/28862146-0291-45c8-b843-8a1def477dac" />

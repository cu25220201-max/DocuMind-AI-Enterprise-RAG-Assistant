from pathlib import Path
from uuid import uuid4

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.rag import answer_question, index_pdf
from app.schemas import ChatRequest, ChatResponse, UploadResponse

app = FastAPI(
    title="Enterprise RAG Document Assistant",
    description="Upload PDFs and ask questions with page-level source references.",
    version="1.0.0",
)

FRONTEND_DIR = Path(__file__).resolve().parent / "static"
app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")

@app.get("/")
def home():
    return FileResponse(FRONTEND_DIR / "index.html")

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "Enterprise RAG Document Assistant"}

@app.post("/api/upload", response_model=UploadResponse)
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Please choose a PDF file.")
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    content = await file.read()
    max_bytes = settings.max_file_mb * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(status_code=413, detail=f"File is too large. Maximum size is {settings.max_file_mb} MB.")
    if not content.startswith(b"%PDF"):
        raise HTTPException(status_code=400, detail="The uploaded file does not appear to be a valid PDF.")

    safe_name = Path(file.filename).name
    stored_path = settings.upload_dir / f"{uuid4().hex}_{safe_name}"
    stored_path.write_bytes(content)

    try:
        pages = index_pdf(stored_path, safe_name)
    except Exception as exc:
        stored_path.unlink(missing_ok=True)
        raise HTTPException(status_code=422, detail=str(exc))

    return UploadResponse(
        message="PDF uploaded and indexed successfully.",
        filename=safe_name,
        pages_indexed=pages,
    )

@app.post("/api/chat", response_model=ChatResponse)
def chat(payload: ChatRequest):
    try:
        answer, sources = answer_question(payload.question)
        return ChatResponse(answer=answer, sources=sources)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Unable to answer question: {exc}")

@app.get("/api/documents")
def documents():
    # The Chroma collection stores indexed chunks. Return unique filenames.
    try:
        data = __import__("app.rag", fromlist=["get_vector_store"]).get_vector_store().get()
        names = sorted({m.get("filename") for m in data.get("metadatas", []) if m.get("filename")})
        return {"documents": names, "count": len(names)}
    except Exception:
        return {"documents": [], "count": 0}

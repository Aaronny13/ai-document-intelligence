import uuid
import shutil
from pathlib import Path

from fastapi import APIRouter, UploadFile, File, HTTPException

from app.services.pdf_service import extract_text
from app.services.chunking_service import chunk_pages
from app.services.vector_store import add_chunks

router = APIRouter(prefix="/documents", tags=["documents"])

UPLOAD_DIR = Path("data/uploads")


@router.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported right now")

    # Give this document a short random ID so two uploads never collide
    document_id = str(uuid.uuid4())[:8]

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    save_path = UPLOAD_DIR / f"{document_id}_{file.filename}"

    # Stream the uploaded file to disk
    with open(save_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Run it through our proven pipeline
    pages = extract_text(str(save_path))
    if not pages:
        raise HTTPException(status_code=422, detail="Could not extract any text from this PDF")

    chunks = chunk_pages(pages)
    indexed_count = add_chunks(document_id, chunks)

    return {
        "document_id": document_id,
        "filename": file.filename,
        "pages": len(pages),
        "chunks_indexed": indexed_count,
    }
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services.vector_store import query_chunks
from app.services.llm_service import generate_answer

router = APIRouter(tags=["query"])


class QueryRequest(BaseModel):
    document_id: str
    question: str
    top_k: int = 3


@router.post("/query")
async def query_document(request: QueryRequest):
    matches = query_chunks(request.document_id, request.question, top_k=request.top_k)

    if not matches:
        raise HTTPException(status_code=404, detail="No content found for this document_id")

    answer = generate_answer(request.question, matches)

    return {
        "answer": answer,
        "sources": matches,
    }
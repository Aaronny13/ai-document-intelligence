from app.services.pdf_service import extract_text
from app.services.chunking_service import chunk_pages
from app.services.vector_store import add_chunks, query_chunks
from app.services.llm_service import generate_answer

if __name__ == "__main__":
    pages = extract_text("Aaron_Sackitey_Teye_Learning_Analyst.pdf")
    chunks = chunk_pages(pages)
    add_chunks("test_doc", chunks)

    question = "What AI tools and platforms does this person have experience with?"
    matches = query_chunks("test_doc", question, top_k=3)

    answer = generate_answer(question, matches)

    print(f"Question: {question}\n")
    print(f"Answer:\n{answer}")
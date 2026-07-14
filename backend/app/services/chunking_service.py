def chunk_pages(pages: list[dict], chunk_size: int = 500, overlap: int = 100) -> list[dict]:
    """
    Takes the output of extract_text() and splits each page's text into
    overlapping chunks, keeping page_number attached to every chunk.
    """
    if overlap >= chunk_size:
        raise ValueError("overlap must be smaller than chunk_size")

    chunks = []
    chunk_id = 0

    for page in pages:
        text = page["text"]
        page_number = page["page_number"]
        start = 0

        while start < len(text):
            end = start + chunk_size
            chunk_text = text[start:end]

            chunks.append({
                "chunk_id": chunk_id,
                "page_number": page_number,
                "text": chunk_text,
            })
            chunk_id += 1

            if end >= len(text):
                break
            start = end - overlap

    return chunks
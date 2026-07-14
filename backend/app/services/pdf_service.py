import pdfplumber


def extract_text(file_path: str) -> list[dict]:
    """
    Extracts text page by page. Returns a list like:
    [{"page_number": 1, "text": "..."}, {"page_number": 2, "text": "..."}]
    We keep page numbers attached so later we can cite "this came from page 3."
    """
    pages = []
    with pdfplumber.open(file_path) as pdf:
        for i, page in enumerate(pdf.pages, start=1):
            text = page.extract_text() or ""
            if text.strip():
                pages.append({"page_number": i, "text": text.strip()})
    return pages
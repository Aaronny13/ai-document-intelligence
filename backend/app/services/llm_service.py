import os
import requests
from dotenv import load_dotenv

load_dotenv()

NIM_API_KEY = os.getenv("NIM_API_KEY")
NIM_BASE_URL = os.getenv("NIM_BASE_URL", "https://integrate.api.nvidia.com/v1")

SYSTEM_PROMPT = """You are a document assistant. Answer the user's question using ONLY the
provided context. If the answer isn't in the context, say so clearly instead of guessing.
Cite the page number(s) you used."""


def generate_answer(question: str, matches: list[dict]) -> str:
    context = "\n\n".join(
        f"[Page {m['page_number']}] {m['text']}" for m in matches
    )

    response = requests.post(
        f"{NIM_BASE_URL}/chat/completions",
        headers={
            "Authorization": f"Bearer {NIM_API_KEY}",
            "Content-Type": "application/json",
        },
        json={
            "model": "meta/llama-3.1-8b-instruct",
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": f"Context:\n{context}\n\nQuestion: {question}"},
            ],
            "temperature": 0.2,
            "max_tokens": 400,
        },
        timeout=30,
    )
    response.raise_for_status()
    data = response.json()
    return data["choices"][0]["message"]["content"]
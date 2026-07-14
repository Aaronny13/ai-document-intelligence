import chromadb

# This creates a folder on disk to persist the vector database between runs
_client = chromadb.PersistentClient(path="./data/chroma_db")


def get_or_create_collection(document_id: str):
    """
    Each document gets its own 'collection' — think of it as its own
    private search index, so questions about one document never
    accidentally retrieve chunks from a different document.
    """
    return _client.get_or_create_collection(name=f"doc_{document_id}")


def add_chunks(document_id: str, chunks: list[dict]):
    collection = get_or_create_collection(document_id)

    ids = [f"{document_id}_{c['chunk_id']}" for c in chunks]
    documents = [c["text"] for c in chunks]
    metadatas = [{"page_number": c["page_number"]} for c in chunks]

    # ChromaDB automatically embeds these behind the scenes using its
    # default model (downloads once, ~80MB, cached after that)
    collection.add(ids=ids, documents=documents, metadatas=metadatas)
    return len(ids)


def query_chunks(document_id: str, question: str, top_k: int = 3) -> list[dict]:
    collection = get_or_create_collection(document_id)
    results = collection.query(query_texts=[question], n_results=top_k)

    matches = []
    docs = results["documents"][0]
    metas = results["metadatas"][0]
    distances = results["distances"][0]

    for doc, meta, dist in zip(docs, metas, distances):
        matches.append({
            "text": doc,
            "page_number": meta["page_number"],
            "relevance_score": round(1 - dist, 3),  # convert distance to a similarity score
        })
    return matches
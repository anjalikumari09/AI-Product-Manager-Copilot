"""High-level RAG indexing and retrieval functions."""

from __future__ import annotations

from typing import Dict, List

from rag.chunking import chunk_feedback_records
from rag.embeddings import embed_texts
from rag.vector_store import vector_store


def create_embeddings(workspace_id: str, records: List[Dict]) -> int:
    """Chunk, embed, and index valid feedback records for a workspace."""
    chunks = chunk_feedback_records(records)
    if not chunks:
        return 0
    texts = [c["text"] for c in chunks]
    embeddings = embed_texts(texts)
    vector_store.upsert(
        workspace_id=workspace_id,
        ids=[c["chunk_id"] for c in chunks],
        texts=texts,
        embeddings=embeddings,
        metadatas=[c["metadata"] for c in chunks],
    )
    return len(chunks)


def retrieve_context(workspace_id: str, query: str, top_k: int = 6) -> List[Dict]:
    """Retrieve the top-k most relevant feedback chunks for a query within a workspace."""
    q_emb = embed_texts([query])
    if not q_emb:
        return []
    return vector_store.query(workspace_id=workspace_id, query_embedding=q_emb[0], top_k=top_k)

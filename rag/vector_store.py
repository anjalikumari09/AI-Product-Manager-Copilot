"""Workspace-isolated vector store supporting ChromaDB and a pure-Python JSON fallback."""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Dict, List

from config import settings


def _cosine(a: List[float], b: List[float]) -> float:
    if not a or not b or len(a) != len(b):
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb) if na > 0 and nb > 0 else 0.0


class WorkspaceVectorStore:
    """Stores and retrieves embedded chunks strictly isolated by workspace_id."""

    def __init__(self, persist_dir: Path | None = None):
        self.persist_dir = persist_dir or settings.chroma_persist_dir
        self.persist_dir.mkdir(parents=True, exist_ok=True)
        self._chroma_client = None
        if settings.use_chromadb:
            try:
                import chromadb

                self._chroma_client = chromadb.PersistentClient(path=str(self.persist_dir))
            except Exception:
                self._chroma_client = None

    def _fallback_file(self, workspace_id: str) -> Path:
        safe_ws = "".join(ch for ch in workspace_id if ch.isalnum() or ch in ("-", "_"))
        return self.persist_dir / f"ws_{safe_ws}.json"

    def upsert(
        self,
        workspace_id: str,
        ids: List[str],
        texts: List[str],
        embeddings: List[List[float]],
        metadatas: List[Dict],
    ) -> None:
        if not ids:
            return
        if self._chroma_client is not None:
            col_name = f"ws_{workspace_id[:44]}".strip("-_")
            col = self._chroma_client.get_or_create_collection(name=col_name, embedding_function=None)
            col.upsert(ids=ids, documents=texts, embeddings=embeddings, metadatas=metadatas)
            return

        path = self._fallback_file(workspace_id)
        existing: Dict[str, Dict] = {}
        if path.exists():
            existing = json.loads(path.read_text(encoding="utf-8"))
        for cid, txt, emb, meta in zip(ids, texts, embeddings, metadatas):
            existing[cid] = {"text": txt, "embedding": emb, "metadata": meta}
        path.write_text(json.dumps(existing), encoding="utf-8")

    def query(
        self,
        workspace_id: str,
        query_embedding: List[float],
        top_k: int = 6,
    ) -> List[Dict]:
        if self._chroma_client is not None:
            try:
                col_name = f"ws_{workspace_id[:44]}".strip("-_")
                col = self._chroma_client.get_or_create_collection(name=col_name, embedding_function=None)
                if col.count() == 0:
                    return []
                res = col.query(
                    query_embeddings=[query_embedding],
                    n_results=min(top_k, col.count()),
                    where={"workspace_id": workspace_id},
                )
                docs = res.get("documents", [[]])[0]
                metas = res.get("metadatas", [[]])[0]
                dists = res.get("distances", [[]])[0]
                out = []
                for doc, meta, dist in zip(docs, metas, dists):
                    score = max(0.0, 1.0 - float(dist))
                    out.append({"text": doc, "metadata": meta, "score": round(score, 4)})
                return out
            except Exception:
                pass

        path = self._fallback_file(workspace_id)
        if not path.exists():
            return []
        existing = json.loads(path.read_text(encoding="utf-8"))
        scored = []
        for item in existing.values():
            if item.get("metadata", {}).get("workspace_id") != workspace_id:
                continue
            sim = _cosine(query_embedding, item.get("embedding", []))
            scored.append(
                {
                    "text": item["text"],
                    "metadata": item["metadata"],
                    "score": round(max(0.0, sim), 4),
                }
            )
        scored.sort(key=lambda x: x["score"], reverse=True)
        return scored[:top_k]


vector_store = WorkspaceVectorStore()

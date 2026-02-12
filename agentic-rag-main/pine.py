"""
Indexer – builds / opens persistent Qdrant collection and saves TF-IDF vectorizer.
"""
import json
import pickle
from typing import List, Dict, Any
from langchain_community.embeddings import OllamaEmbeddings
from langchain_core.documents import Document
from qdrant_client import QdrantClient
from qdrant_client.http.models import (
    VectorParams, SparseVectorParams, SparseVector, PointStruct,
    Filter, FieldCondition, MatchValue, MatchAny
)
from sklearn.feature_extraction.text import TfidfVectorizer

JSONL_FILE = "chapter6a.jsonl"
COLLECTION_NAME = "chapter_vi_a_langchain"
EMBEDDING_MODEL = "nomic-embed-text"
PERSIST_DIR = "./qdrant_storage"
VECTORIZER_PKL = "vi_a_vectorizer.pkl"

# ---------- data ----------
def load_sections(path: str) -> List[Dict[str, Any]]:
    secs = []
    with open(path, encoding="utf-8") as f:
        for ln in f:
            ln = ln.strip()
            if ln:
                secs.append(json.loads(ln))
    return secs

def sections_to_documents(sections: List[Dict[str, Any]]) -> List[Document]:
    docs = []
    for sec in sections:
        parts = [f"Section {sec['section_id']}: {sec['title']}", "", "CONDITIONS:"]
        for c in sec.get("conditions", []):
            parts.append(f"• {c}")
        if sec.get("full_text"):
            parts.extend(["", "LEGAL TEXT:", sec["full_text"]])
        content = "\n".join(parts)
        meta = {k: sec.get(k) for k in (
            "section_id", "title", "active", "valid_upto_ay", "applicable_to",
            "max_limit_inr", "dependencies", "mutual_exclusions",
            "co_claimable_with", "keywords", "conditions", "full_text")}
        docs.append(Document(page_content=content, metadata=meta))
    return docs

# ---------- index ----------
def build_index(docs: List[Document], embed_model: str, collection: str, persist: str):
    client = QdrantClient(path=persist)
    embed = OllamaEmbeddings(model=embed_model, base_url="http://localhost:11434")
    vec_size = len(embed.embed_query("test"))

    if not client.collection_exists(collection):
        client.create_collection(
            collection_name=collection,
            vectors_config={"dense": VectorParams(size=vec_size, distance="Cosine")},
            sparse_vectors_config={"sparse": SparseVectorParams()},
        )
        print("Collection created – indexing docs …")
        texts = [d.page_content for d in docs]
        vectorizer = TfidfVectorizer(max_features=5000, stop_words="english", ngram_range=(1, 2))
        tfidf = vectorizer.fit_transform(texts)

        pts = []
        for i, doc in enumerate(docs):
            dense = embed.embed_query(doc.page_content[:1000])
            row = tfidf[i]
            sparse = SparseVector(
                indices=row.nonzero()[1].astype(np.uint32).tolist(),
                values=row.data.astype(np.float32).tolist())
            pts.append(PointStruct(id=i, vector={"dense": dense, "sparse": sparse}, payload=doc.metadata))
        client.upsert(collection_name=collection, points=pts)
        print(f"Indexed {len(docs)} docs")
    else:
        print("Collection exists – skipping indexing")
        # still create vectorizer so we can save it
        texts = [d.page_content for d in docs]
        vectorizer = TfidfVectorizer(max_features=5000, stop_words="english", ngram_range=(1, 2))
        vectorizer.fit_transform(texts)

    with open(VECTORIZER_PKL, "wb") as f:
        pickle.dump(vectorizer, f)
    print("Vectorizer saved →", VECTORIZER_PKL)
    return client, vectorizer, embed

# ---------- run ----------
if __name__ == "__main__":
    sections = load_sections(JSONL_FILE)
    documents = sections_to_documents(sections)
    build_index(documents, EMBEDDING_MODEL, COLLECTION_NAME, PERSIST_DIR)
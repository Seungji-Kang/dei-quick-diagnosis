from langchain_community.vectorstores import FAISS
from langchain_huggingface import HuggingFaceEmbeddings
from typing import Optional

EMBEDDING_MODEL = "jhgan/ko-sroberta-multitask"
INDEX_PATH = "rag/vector_db/faiss_index"

_vectorstore = None

def _get_vectorstore():
    global _vectorstore
    if _vectorstore is None:
        embeddings = HuggingFaceEmbeddings(model_name=EMBEDDING_MODEL)
        _vectorstore = FAISS.load_local(
            INDEX_PATH, embeddings, allow_dangerous_deserialization=True
        )
    return _vectorstore


def search_chunks(query: str, category: str, sector: Optional[str] = None, k: int = 4):
    """
    category: 'guides'(제도안내) 또는 'proposals'(컨설팅제안서) — 필수
    sector: '공공기관' / '민간기업' — proposals 검색할 때만 넘기면 됨.
            넘기면 해당 sector + '공통' 문서까지 같이 검색되게 처리.
    """
    vs = _get_vectorstore()

    if sector:
        # FAISS의 filter는 정확히 일치하는 값만 걸러서, "sector면서 공통도 포함"은
        # 한 번에 안 되니까 두 번 검색해서 합치는 방식으로 처리
        docs_sector = vs.similarity_search(query, k=k, filter={"category": category, "sector": sector})
        docs_common = vs.similarity_search(query, k=k, filter={"category": category, "sector": "공통"})
        seen = set()
        merged = []
        for d in docs_sector + docs_common:
            key = (d.metadata.get("source"), d.metadata.get("page"))
            if key not in seen:
                seen.add(key)
                merged.append(d)
        results = merged[:k]
    else:
        results = vs.similarity_search(query, k=k, filter={"category": category})

    return [
        {
            "content": r.page_content,
            "source": r.metadata.get("source"),
            "page": r.metadata.get("page"),
            "sector": r.metadata.get("sector"),
        }
        for r in results
    ]

if __name__ == "__main__":
    results = search_chunks("장애인 채용 시 활용 가능한 지원제도", category="guides", k=3)
    for r in results:
        print(r["source"], r["page"], "-", r["content"][:80])
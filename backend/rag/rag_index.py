from pathlib import Path

from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS

from rag.rag_loader import load_documents


INDEX_DIR = Path(__file__).parent / "vector_db" / "faiss_index"


def build_vectorstore():
    print("📄 문서 불러오는 중...")

    documents = load_documents()

    print(f"총 {len(documents)}개의 문서 로드 완료")


    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
    )

    split_docs = splitter.split_documents(documents)

    print(f"총 {len(split_docs)}개의 청크 생성")


    print("임베딩 모델 로딩...")

    embeddings = HuggingFaceEmbeddings(
        model_name="jhgan/ko-sroberta-multitask"
    )


    print("벡터 생성 중...")

    vectorstore = FAISS.from_documents(
        split_docs,
        embeddings
    )


    INDEX_DIR.mkdir(parents=True, exist_ok=True)

    vectorstore.save_local(str(INDEX_DIR))

    print("완료!")
    print(f"저장 위치 : {INDEX_DIR}")


if __name__ == "__main__":
    build_vectorstore()
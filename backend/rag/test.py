from langchain_community.vectorstores import FAISS
from langchain_huggingface import HuggingFaceEmbeddings

embeddings = HuggingFaceEmbeddings(model_name="jhgan/ko-sroberta-multitask")
vs = FAISS.load_local("rag/vector_db/faiss_index", embeddings, allow_dangerous_deserialization=True)

# 아무 문서 하나 꺼내서 metadata 확인
doc_id = list(vs.docstore._dict.keys())[0]
print(vs.docstore._dict[doc_id].metadata)
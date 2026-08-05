from pathlib import Path

from langchain_core.documents import Document
from pypdf import PdfReader
from pptx import Presentation
import unicodedata

def normalize(text: str) -> str:
    return unicodedata.normalize("NFC", text)


# documents 폴더
BASE_DIR = Path(__file__).resolve().parent.parent
DOCS_DIR = BASE_DIR / "documents"

# 읽을 폴더
TARGET_DIRS = [
    DOCS_DIR / "proposals",
    DOCS_DIR / "guides",
]

SECTOR_MAP = {
    normalize(k): v
    for k, v in {
        "기본_고용제안서.pdf": "공통",
        "공무원_고용제안서.pdf": "공공기관",
        "대기업체육직무_고용제안서.pdf": "민간기업",
        "대기업_고용제안서.pdf": "민간기업",
        "좋은일자리확대_제안서.pdf": "공통",
        "자회사형표준사업장_설립제안서.pptx": "공통",
        "공공기관_고용제안서.pptx": "공공기관",
        "과학기술분야_고용제안서.pptx": "공통",
        "2026_사업설명회.pdf": "공통",
        "2026_사업설명회_발표.pdf": "공통",
        "2026년_고용컨설팅.pdf": "공통",
    }.items()
}


def get_sector(filename: str) -> str:
    key = normalize(filename)
    sector = SECTOR_MAP.get(key)
    if sector is None:
        print(f"[WARN] sector 매핑 없음: {filename} → '공통'으로 처리")
        return "공통"
    return sector

def load_pdf(path: Path):
    """PDF 한 개를 읽어 Document 리스트 반환"""
    docs = []

    try:
        reader = PdfReader(str(path))

        for page_num, page in enumerate(reader.pages, start=1):
            text = page.extract_text()

            if text and text.strip():
                docs.append(
                    Document(
                        page_content=text,
                        metadata={
                            "source": path.name,
                            "page": page_num,
                            "type": "pdf",
                            "category": path.parent.name,
                            "sector": get_sector(path.name),
                        },
                    )
                )

    except Exception as e:
        print(f"[PDF ERROR] {path.name}: {e}")

    return docs


def load_pptx(path: Path):
    """PPTX 한 개를 읽어 Document 리스트 반환"""
    docs = []

    try:
        prs = Presentation(str(path))

        for slide_num, slide in enumerate(prs.slides, start=1):

            texts = []

            for shape in slide.shapes:
                if hasattr(shape, "text"):
                    text = shape.text.strip()
                    if text:
                        texts.append(text)

            if texts:
                docs.append(
                    Document(
                        page_content="\n".join(texts),
                        metadata={
                            "source": path.name,
                            "page": slide_num,
                            "type": "pptx",
                            "category": path.parent.name,
                            "sector": get_sector(path.name),
                        },
                    )
                )

    except Exception as e:
        print(f"[PPT ERROR] {path.name}: {e}")

    return docs


def load_documents():
    """documents 폴더 전체 읽기"""

    all_docs = []

    for folder in TARGET_DIRS:

        if not folder.exists():
            continue

        # PDF
        for pdf in folder.glob("*.pdf"):
            print(f"Loading PDF : {pdf.name}")
            all_docs.extend(load_pdf(pdf))

        # PPTX
        for ppt in folder.glob("*.pptx"):
            print(f"Loading PPT : {ppt.name}")
            all_docs.extend(load_pptx(ppt))

    print(f"\n총 Document 수 : {len(all_docs)}")

    return all_docs


if __name__ == "__main__":
    docs = load_documents()

    print("=" * 60)
    print(docs[0].metadata)
    print("-" * 60)
    print(docs[0].page_content[:1000])
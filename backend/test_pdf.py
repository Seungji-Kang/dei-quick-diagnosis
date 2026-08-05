from pypdf import PdfReader

path = "documents/guides/2026_사업설명회_발표.pdf"

reader = PdfReader(path)

print("페이지 수:", len(reader.pages))

for i, page in enumerate(reader.pages[:3]):
    text = page.extract_text()
    print("\n--- 페이지", i+1, "---")
    print(repr(text))
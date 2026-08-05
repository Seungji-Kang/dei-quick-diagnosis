from pptx import Presentation

path = "documents/proposals/과학기술분야_고용제안서.pptx"

prs = Presentation(path)

text = ""

for slide in prs.slides:
    for shape in slide.shapes:
        if hasattr(shape, "text"):
            text += shape.text + "\n"

print(text[:3000])
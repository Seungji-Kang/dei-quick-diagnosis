from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers.diagnosis import router as diagnosis_router

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://dei-quick-diagnosis-pv4kr3fht-seungji1.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(diagnosis_router)


@app.get("/")
def root():
    return {"message": "Hello FastAPI"}

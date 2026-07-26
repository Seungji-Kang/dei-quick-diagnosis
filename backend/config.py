import os
from dotenv import load_dotenv

load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-5.6-terra")
# 학교 API Gateway 등 OpenAI 호환 프록시를 쓸 때 사용. 비워두면 OpenAI 공식 엔드포인트로 감.
OPENAI_BASE_URL = os.getenv("OPENAI_BASE_URL") or None

from datetime import date

from schemas.diagnosis import DiagnosisAnswers, DiagnosisReport
from services.calculation import (
    calculate_mandatory_employment,
    calculate_grade,
    format_krw,
    calculate_dimensions,
    calculate_total_score,
)
from services.llm_opinion import generate_ai_opinion
from rag.rag_prompt import generate_rag_sections

# 폴백 순서: ① RAG(검색된 실제 문서 근거) → ② 규칙기반 더미 + 단순 LLM 종합의견 → ③ 완전 고정 템플릿
# ①이 가장 신뢰도 높은 결과이고, ③은 API/검색이 전부 안 되는 최악의 상황에서도 화면이 안 깨지게 하는 최후 방어선입니다.


def build_dummy_report(answers: DiagnosisAnswers) -> DiagnosisReport:
    mandatory = calculate_mandatory_employment(
        answers.companyType, answers.totalEmployees, answers.disabledEmployees
    )
    dimensions = calculate_dimensions(answers, mandatory)
    total_score = calculate_total_score(dimensions)
    grade = calculate_grade(mandatory["gap"])

    missing_facility_issue = "해당 없음" in answers.facilities or len(answers.facilities) == 0

    # ── ① RAG 기반 생성 시도 ──────────────────────────────────────
    rag_result = generate_rag_sections(answers, mandatory)

    if rag_result is not None:
        issues = rag_result.issues
        recommendations = [r.model_dump() for r in rag_result.recommendations]
        matched_programs = [p.model_dump() for p in rag_result.matchedPrograms]
        roadmap = [r.model_dump() for r in rag_result.roadmap]
        ai_opinion = rag_result.aiOpinion
    else:
        # ── ② 규칙기반 더미로 폴백 ──────────────────────────────
        print("[report_builder] RAG 생성 실패, 규칙기반 더미로 폴백합니다.")

        issues = []
        if mandatory["gap"] > 0:
            issues.append(f"의무고용인원 대비 {mandatory['gap']}명이 부족해요")
        if missing_facility_issue:
            issues.append("장애인 편의시설이 충분히 갖춰져 있지 않아요")
        if answers.atmosphere == "소극적":
            issues.append("장애인 채용에 대한 조직 내 공감대 형성이 필요해요")
        if answers.difficulty:
            issues.append(f'애로사항으로 "{answers.difficulty}"를 말씀해주셨어요')

        recommendations = [
            {
                "category": "채용 프로세스 개선",
                "items": ["제한경쟁채용 도입 검토", "장애인 특별채용 절차 마련"],
            },
            {
                "category": "적합 직무 발굴",
                "items": ["사무보조/행정지원 직무 재설계", "IT·재택근무 직무 검토"],
            },
            {
                "category": "근무환경 개선",
                "items": (
                    ["편의시설(휠체어 경사로, 장애인화장실 등) 우선 확충", "보조공학기기 지원 신청 검토"]
                    if missing_facility_issue
                    else ["현재 편의시설 유지·보완", "보조공학기기 추가 지원 검토"]
                ),
            },
            {
                "category": "조직문화 개선",
                "items": ["전 직원 대상 장애인 인식개선 교육", "관리자 대상 별도 교육 진행"],
            },
        ]

        matched_programs = [
            {"name": "장애인 고용장려금", "description": "의무고용률을 초과해 고용한 사업주에게 지급되는 장려금이에요"},
            {"name": "보조공학기기 지원", "description": "장애인 근로자의 직무 수행을 돕는 기기 구입·대여 비용을 지원해요"},
            {"name": "근로지원인 지원", "description": "중증장애인의 업무 수행을 보조하는 근로지원인 배치를 지원해요"},
        ]

        roadmap = [
            {"priority": 3, "task": "채용공고 개선 및 특별채용 검토", "effect": "적합 지원자 증가"},
            {"priority": 2, "task": "사무보조/IT 직무 재설계", "effect": "적합 인재 확보 용이"},
            {"priority": 1, "task": "전사 인식개선 교육 실시", "effect": "조직문화 개선"},
        ]

        # ── ③ 완전 고정 템플릿 (최후 폴백, generate_ai_opinion 내부에서 사용) ──
        ai_opinion_fallback = (
            f"귀사는 현재 의무고용 인원이 {mandatory['gap']}명 부족하며, 현 수준이 유지될 경우 "
            f"연간 약 {format_krw(mandatory['annualLevy'])}의 부담금이 발생할 것으로 예상됩니다. "
            f"우선 제한경쟁채용 확대와 적합 직무 발굴을 추진하는 것이 효과적이며, "
            f"공단의 고용장려금과 보조공학기기 지원사업을 함께 활용하는 것을 권장합니다."
        )
        ai_opinion = generate_ai_opinion(answers, mandatory, issues, ai_opinion_fallback)

    gap_text = f"{mandatory['gap']}명 부족" if mandatory["gap"] > 0 else "기준 충족"
    summary_text = f"의무고용 {gap_text} · 예상 부담금 {format_krw(mandatory['annualLevy'])}"

    return DiagnosisReport(
        overview={
            "companyName": answers.companyName or "귀사",
            "diagnosisDate": date.today().isoformat(),
            "grade": grade,
            "summary": summary_text,
            "totalScore": total_score,
        },
        mandatoryEmployment={
            "totalEmployees": answers.totalEmployees,
            "disabledEmployees": answers.disabledEmployees,
            "rate": mandatory["rate"],
            "actualRate": mandatory["actualRate"],
            "requiredCount": mandatory["requiredCount"],
            "gap": mandatory["gap"],
            "annualLevy": mandatory["annualLevy"],
        },
        dimensions=dimensions,
        issues=issues,
        recommendations=recommendations,
        matchedPrograms=matched_programs,
        roadmap=roadmap,
        aiOpinion=ai_opinion,
    )



from constants.employment import MANDATORY_RATE, MONTHLY_LEVY_PER_PERSON
from constants.employment import (
    FACILITY_OPTIONS, USED_SERVICE_OPTIONS, ATMOSPHERE_SCORE, FUTURE_PLAN_SCORE,
) 


def calculate_mandatory_employment(company_type: str, total_employees: int, disabled_employees: int) -> dict:
    """
    의무고용 현황을 계산합니다.
    ⚠️ frontend/src/utils/calculateEmployment.js 의 로직과 항상 동일하게 유지해야 합니다.
    (지금은 프론트에서도 같은 계산을 하고 있는데, 이후 백엔드 계산값으로 완전히 대체할 예정)
    """
    rate = MANDATORY_RATE.get(company_type, MANDATORY_RATE["민간기업"])
    required_count = int(total_employees * rate)  # 소수점 버림
    gap = max(0, required_count - disabled_employees)
    monthly_levy = gap * MONTHLY_LEVY_PER_PERSON
    annual_levy = monthly_levy * 12
    actual_rate = disabled_employees / total_employees if total_employees > 0 else 0

    return {
        "rate": rate,
        "actualRate": actual_rate,
        "requiredCount": required_count,
        "gap": gap,
        "monthlyLevy": monthly_levy,
        "annualLevy": annual_levy,
    }


def format_krw(amount: int) -> str:
    return f"{amount:,}원"


# TODO: 실제 등급 산정 기준은 별도 논의 필요
# (부족인원 비율, 편의시설 개수, 조직 분위기 등을 종합해야 함)
# 지금은 부족인원만 보고 단순하게 나누는 자리표시(placeholder) 로직입니다.
def calculate_grade(gap: int) -> str:
    if gap <= 0:
        return "A"
    if gap <= 2:
        return "B"
    if gap <= 5:
        return "C"
    return "D"

def calculate_dimensions(answers, mandatory: dict) -> list:
    employment_score = min(100, round((mandatory["actualRate"] / mandatory["rate"]) * 100)) if mandatory["rate"] > 0 else 0

    selected_facilities = [f for f in answers.facilities if f in FACILITY_OPTIONS]
    infra_score = round(len(selected_facilities) / len(FACILITY_OPTIONS) * 100)

    atmosphere_score = ATMOSPHERE_SCORE.get(answers.atmosphere, 40)
    effort_score = FUTURE_PLAN_SCORE.get(answers.futurePlan, 40)

    selected_services = [s for s in answers.usedServices if s in USED_SERVICE_OPTIONS]
    usage_score = round(len(selected_services) / len(USED_SERVICE_OPTIONS) * 100)

    return [
        {"name": "의무고용현황", "score": employment_score},
        {"name": "고용환경 인프라", "score": infra_score},
        {"name": "조직분위기", "score": atmosphere_score},
        {"name": "채용노력도", "score": effort_score},
        {"name": "공단서비스 활용도", "score": usage_score},
    ]


def calculate_total_score(dimensions: list) -> int:
    if not dimensions:
        return 0
    return round(sum(d["score"] for d in dimensions) / len(dimensions))

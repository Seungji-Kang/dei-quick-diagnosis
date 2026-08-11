// ⚠️ 법정 수치 — 매년 바뀔 수 있으므로 로직 코드가 아니라 이 파일에서만 관리
// 확인일 기준 2026년 수치. 매년 초 고용노동부 발표 기준으로 갱신 필요.
//
// - 민간기업 의무고용률: 3.1% (2027년 3.3%, 2029년 3.5%로 단계적 상향 예정)
// - 공공기관/국가·지자체 의무고용률: 3.8%
// - 부담기초액(2026년 기준): 의무고용인원 이행수준에 따라 5단계로 가산
//
// backend/constants/employment.py 와 값이 항상 일치해야 합니다.

export const MANDATORY_RATE = {
  민간기업: 0.031,
  공공기관: 0.038,
};

// 2026년 기준 부담기초액(월, 미달인원 1인당) - 이행수준별 가산 구조
export const LEVY_BASIS_FULL = 1295000; // 의무고용인원의 3/4 이상 고용
export const LEVY_BASIS_MODERATE = 1372700; // 1/2~3/4 미달 (6% 가산)
export const LEVY_BASIS_LOW = 1554000; // 1/4~1/2 미달 (20% 가산)
export const LEVY_BASIS_VERY_LOW = 1813000; // 1/4 미달 (40% 가산)
export const LEVY_BASIS_ZERO = 2156880; // 전혀 미고용

export const LEVY_MIN_EMPLOYEES = 100; // 부담금 신고·납부 의무가 발생하는 최소 상시근로자 수
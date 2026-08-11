import {
  MANDATORY_RATE,
  LEVY_BASIS_FULL,
  LEVY_BASIS_MODERATE,
  LEVY_BASIS_LOW,
  LEVY_BASIS_VERY_LOW,
  LEVY_BASIS_ZERO,
  LEVY_MIN_EMPLOYEES,
} from '../constants/employmentConstants';

/**
 * 의무고용 현황을 계산합니다.
 * ⚠️ 임시(프론트 단) 계산입니다. 실제 서비스에서는 백엔드 계산엔진에서
 * 다시 한 번 검증 계산해서, 프론트 값과 서버 값이 항상 일치하도록 해야 합니다.
 * backend/services/calculation.py 의 calculate_mandatory_employment 와 로직이 동일해야 합니다.
 *
 * @param {'민간기업'|'공공기관'} companyType
 * @param {number} totalEmployees 상시근로자 수
 * @param {number} disabledEmployees 현재 장애인 근로자 수
 */
export function calculateMandatoryEmployment(companyType, totalEmployees, disabledEmployees) {
  const rate = MANDATORY_RATE[companyType] ?? MANDATORY_RATE['민간기업'];
  const requiredCount = Math.floor(totalEmployees * rate); // 소수점 버림
  const gap = Math.max(0, requiredCount - disabledEmployees);

  // 부담금 신고 의무는 상시근로자 100인 이상 + 실제 부족인원이 있을 때만 발생
  let monthlyLevy = 0;
  if (totalEmployees >= LEVY_MIN_EMPLOYEES && gap > 0) {
    const fulfillmentRatio = requiredCount > 0 ? disabledEmployees / requiredCount : 0;
    let basis;
    if (disabledEmployees === 0) {
      basis = LEVY_BASIS_ZERO;
    } else if (fulfillmentRatio < 0.25) {
      basis = LEVY_BASIS_VERY_LOW;
    } else if (fulfillmentRatio < 0.5) {
      basis = LEVY_BASIS_LOW;
    } else if (fulfillmentRatio < 0.75) {
      basis = LEVY_BASIS_MODERATE;
    } else {
      basis = LEVY_BASIS_FULL;
    }
    monthlyLevy = gap * basis;
  }

  const annualLevy = monthlyLevy * 12;
  const actualRate = totalEmployees > 0 ? disabledEmployees / totalEmployees : 0;

  return {
    rate,
    actualRate,
    requiredCount,
    gap,
    monthlyLevy,
    annualLevy,
  };
}

export function formatKRW(amount) {
  return `${amount.toLocaleString('ko-KR')}원`;
}
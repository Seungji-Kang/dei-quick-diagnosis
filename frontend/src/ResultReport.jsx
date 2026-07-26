import { formatKRW } from './utils/calculateEmployment';
import './ResultReport.css';

const GRADE_COLOR = {
  A: '#1E8E5A',
  B: '#0F298F',
  C: '#FF7F00',
  D: '#D14343',
};

export default function ResultReport({ report, onRestart }) {
  if (!report) return null;
  const { overview, mandatoryEmployment, issues, recommendations, matchedPrograms, roadmap, aiOpinion } = report;

  return (
    <div className="report-page">
      <div className="report-phone">
        <div className="report-topbar">
          <span className="report-topbar-title">AI 간편진단서</span>
          <button className="report-icon-btn" onClick={onRestart} aria-label="다시 진단하기">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 1 3 6.7" />
              <path d="M3 12V6m0 6h6" />
            </svg>
          </button>
        </div>

        <div className="report-scroll">
          {/* 1. 컨설팅 개요 */}
          <section className="report-card overview-card">
            <div className="grade-badge" style={{ background: GRADE_COLOR[overview.grade] }}>
              {overview.grade}
            </div>
            <div className="overview-info">
              <div className="overview-company">{overview.companyName}</div>
              <div className="overview-date">진단일 {overview.diagnosisDate}</div>
              <div className="overview-summary">{overview.summary}</div>
            </div>
          </section>

          {/* 2. 의무고용 현황 분석 */}
          <SectionTitle num="2" title="장애인 의무고용 현황 분석" />
          <section className="report-card">
            <div className="stat-grid">
              <StatBox label="상시근로자 수" value={`${mandatoryEmployment.totalEmployees}명`} />
              <StatBox label="장애인 고용인원" value={`${mandatoryEmployment.disabledEmployees}명`} />
              <StatBox label="의무고용률" value={`${(mandatoryEmployment.rate * 100).toFixed(1)}%`} />
              <StatBox label="의무고용인원" value={`${mandatoryEmployment.requiredCount}명`} />
              <StatBox label="부족인원" value={`${mandatoryEmployment.gap}명`} highlight />
              <StatBox label="예상 연간 부담금" value={formatKRW(mandatoryEmployment.annualLevy)} highlight />
            </div>
          </section>

          {/* 3. 주요 문제점 진단 */}
          <SectionTitle num="3" title="주요 문제점 진단" />
          <section className="report-card">
            <ul className="issue-list">
              {issues.map((issue) => (
                <li key={issue}>
                  <span className="issue-dot">!</span>
                  {issue}
                </li>
              ))}
            </ul>
          </section>

          {/* 4. 맞춤형 개선 방안 */}
          <SectionTitle num="4" title="맞춤형 개선 방안" />
          {recommendations.map((rec, i) => (
            <section className="report-card" key={rec.category}>
              <div className="rec-heading">제안 {i + 1}. {rec.category}</div>
              <ul className="rec-list">
                {rec.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}

          {/* 5. 활용 가능한 공단 지원제도 */}
          <SectionTitle num="5" title="활용 가능한 공단 지원제도" />
          <section className="report-card">
            <div className="program-list">
              {matchedPrograms.map((p) => (
                <div className="program-item" key={p.name}>
                  <div className="program-name">{p.name}</div>
                  <div className="program-desc">{p.description}</div>
                </div>
              ))}
            </div>
          </section>

          {/* 6. 우선 실행 로드맵 */}
          <SectionTitle num="6" title="우선 실행 로드맵" />
          <section className="report-card">
            <table className="roadmap-table">
              <thead>
                <tr>
                  <th>우선순위</th>
                  <th>실행과제</th>
                  <th>기대효과</th>
                </tr>
              </thead>
              <tbody>
                {roadmap.map((r) => (
                  <tr key={r.task}>
                    <td>{'★'.repeat(r.priority)}</td>
                    <td>{r.task}</td>
                    <td>{r.effect}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* 7. 종합 의견 */}
          <SectionTitle num="7" title="종합 의견" />
          <section className="report-card opinion-card">
            <p>{aiOpinion}</p>
          </section>

          <div className="report-footer-note">
            ※ 위 항목 중 3~7번은 예시 데이터로 구성된 초안이며, 실제 서비스에서는 AI가 답변을 기반으로 자동 생성해요.
          </div>
        </div>

        <div className="report-bottom-bar">
          <button className="report-primary-btn" disabled title="추후 연동 예정">
            PDF로 저장하기
          </button>
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ num, title }) {
  return (
    <div className="section-heading">
      <span className="section-num">{num}</span>
      {title}
    </div>
  );
}

function StatBox({ label, value, highlight }) {
  return (
    <div className={`stat-box ${highlight ? 'highlight' : ''}`}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
    </div>
  );
}

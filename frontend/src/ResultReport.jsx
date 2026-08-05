import { useState } from 'react';
import {
  RadialBarChart, RadialBar, PolarAngleAxis,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer,
} from 'recharts';
import { Coins, Building2, Wrench, BookOpen, Users, ShieldCheck, ChevronRight } from 'lucide-react';
import { formatKRW } from './utils/calculateEmployment';
import './ResultReport.css';


// ⚠️ 동종업계 평균 고용률 — 아직 실제 통계 데이터 연동 전이라 자리표시(placeholder) 값입니다.
const INDUSTRY_AVG_RATE_PLACEHOLDER = 0.032;
const GAUGE_SCALE_MAX = 10; // 도넛게이지 상한(%) - 고용률이 보통 0~10% 사이라 10을 100%로 잡음

function getProgramIcon(name) {
  if (name.includes('장려금')) return Coins;
  if (name.includes('시설') || name.includes('설비')) return Building2;
  if (name.includes('보조') || name.includes('기기') || name.includes('장비')) return Wrench;
  if (name.includes('교육') || name.includes('인식')) return BookOpen;
  if (name.includes('지원인') || name.includes('컨설팅') || name.includes('상담')) return Users;
  return ShieldCheck;
}

export default function ResultReport({ report, onRestart }) {
  if (!report) return null;
  const { overview, mandatoryEmployment, issues, recommendations, matchedPrograms, roadmap, aiOpinion } = report;
  const [companyName, setCompanyName] = useState(
    overview.companyName || '귀사'
  );

const [editingName, setEditingName] = useState(true);
  const actualRatePct = mandatoryEmployment.actualRate * 100;
  const mandatoryRatePct = mandatoryEmployment.rate * 100;
  const gapPct = mandatoryRatePct - actualRatePct;
  const meetsRequirement = mandatoryEmployment.gap <= 0;

  const gaugeData = [{ value: Math.min(actualRatePct, GAUGE_SCALE_MAX), fill: 'var(--accent)' }];

  const simulationData = [
    { name: '현재', 부담금: mandatoryEmployment.annualLevy },
    { name: '부족인원 전원 채용 시', 부담금: 0 },
  ];

  const sortedRoadmap = [...roadmap].sort((a, b) => b.priority - a.priority);

  return (
    <div className="report-page">
      <header className="page-topbar">
        <div className="brand-mark">AI 간편진단서</div>
        <button className="report-icon-btn" onClick={onRestart} aria-label="다시 진단하기">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 1 1 3 6.7" />
            <path d="M3 12V6m0 6h6" />
          </svg>
          다시 진단하기
        </button>
      </header>

      <div className="report-shell">
        <aside className="report-sidebar">
          {editingName ? (
  <input
    className="sidebar-company-input"
    value={companyName}
    autoFocus
    onChange={(e) => setCompanyName(e.target.value)}
    onBlur={() => setEditingName(false)}
    onKeyDown={(e) => {
      if (e.key === 'Enter') {
        setEditingName(false);
      }
    }}
  />
) : (
  <div
    className="sidebar-company editable"
    onClick={() => setEditingName(true)}
    title="클릭하여 회사명 수정"
  >
    {companyName || '귀사'}
  </div>
)}
          <div className="sidebar-date">진단일 {overview.diagnosisDate}</div>
          <div className="sidebar-summary">{overview.summary}</div>
          <button className="report-primary-btn" disabled title="추후 연동 예정">
            PDF로 저장하기
          </button>
        </aside>

        <main className="report-main">
          <SectionTitle num="1" title="핵심 진단 요약" />
          {/* 요약 영역 - 도넛게이지 + 격차/부담금 카드 */}
          <div className="hero-stats-grid">
            <div className="hero-stat-card">
              <div className="hero-stat-label">장애인 고용률</div>
              <div className="gauge-wrap">
                <ResponsiveContainer width="100%" height={150}>
                  <RadialBarChart
                    cx="50%" cy="50%" innerRadius="72%" outerRadius="100%"
                    barSize={12} data={gaugeData} startAngle={90} endAngle={-270}
                  >
                    <PolarAngleAxis type="number" domain={[0, GAUGE_SCALE_MAX]} tick={false} />
                    <RadialBar background dataKey="value" cornerRadius={20} />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div className="gauge-center">{actualRatePct.toFixed(2)}%</div>
              </div>
              <div className="hero-stat-note">동종업계 평균 {INDUSTRY_AVG_RATE_PLACEHOLDER * 100}% (예시 수치)</div>
            </div>

            <div className="hero-stat-card centered">
              <div className="hero-stat-label">의무고용률 대비</div>
              <div className={`gap-value ${meetsRequirement ? 'positive' : 'negative'}`}>
                {meetsRequirement ? '+' : '-'}{Math.abs(gapPct).toFixed(2)}%p
              </div>
              <div className="gap-caption">{meetsRequirement ? '기준 충족' : '기준 미달'}</div>
            </div>

            <div className="hero-stat-card centered">
              <div className="hero-stat-label">예상 연간 부담금</div>
              <div className="hero-stat-value accent">{formatKRW(mandatoryEmployment.annualLevy)}</div>
              <div className="gap-caption">부족인원 {mandatoryEmployment.gap}명 기준</div>
            </div>
          </div>

          {/* 2. 의무고용 현황 분석 */}
          <SectionTitle num="2" title="장애인 의무고용 현황 분석" />
          <section className="report-card">
            <div className="stat-grid">
              <StatBox label="상시근로자 수" value={`${mandatoryEmployment.totalEmployees}명`} />
              <StatBox label="장애인 고용인원" value={`${mandatoryEmployment.disabledEmployees}명`} />
              <StatBox label="의무고용인원" value={`${mandatoryEmployment.requiredCount}명`} />
            </div>
          </section>

          {/* 3. 주요 문제점 진단 */}
          <SectionTitle num="3" title="주요 문제점 진단" />
          <Accordion title={`문제점 ${issues.length}건`} defaultOpen>
            <ul className="issue-list">
              {issues.map((issue) => (
                <li key={issue}>
                  <span className="issue-dot">!</span>
                  {issue}
                </li>
              ))}
            </ul>
          </Accordion>

          {/* 4. 맞춤형 개선 방안 */}
          <SectionTitle num="4" title="맞춤형 개선 방안" />
          <div className="rec-grid">
            {recommendations.map((rec, i) => (
              <Accordion key={rec.category} title={`제안 ${i + 1}. ${rec.category}`} badge={`${rec.items.length}개`}>
                <ul className="rec-list">
                  {rec.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </Accordion>
            ))}
          </div>

          {/* 5. 채용 시 부담금 절감 시뮬레이션 */}
          <SectionTitle num="5" title="채용 시 부담금 절감 시뮬레이션" />
          <section className="report-card">
            <p className="sim-caption">부족인원 {mandatoryEmployment.gap}명을 모두 채용했다고 가정했을 때의 부담금 변화예요.</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={simulationData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 13, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 10000).toFixed(0)}만`} />
                <Tooltip formatter={(v) => formatKRW(v)} />
                <Bar dataKey="부담금" radius={[8, 8, 0, 0]}>
                  <Cell fill="#D14343" />
                  <Cell fill="#1E8E5A" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </section>

          {/* 6. 우선 실행 로드맵 - 가로 스텝퍼 */}
          <SectionTitle num="6" title="우선 실행 로드맵" />
          <section className="report-card">
            <div className="stepper">
              {sortedRoadmap.map((r, i) => (
                <div className="stepper-item" key={r.task}>
                  <div className="stepper-step">
                    <div className="stepper-badge">STEP {i + 1}</div>
                    <div className="stepper-task">{r.task}</div>
                    <div className="stepper-effect">{r.effect}</div>
                  </div>
                  {i < sortedRoadmap.length - 1 && (
                    <ChevronRight className="stepper-arrow" size={22} />
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* 7. 종합 의견 */}
          <SectionTitle num="7" title="종합 의견" />
          <section className="report-card opinion-card">
            <p>{aiOpinion}</p>
          </section>

          {/* 8. 활용 가능한 공단 지원제도 */}
          <SectionTitle num="8" title="활용 가능한 공단 지원제도" />
          <div className="program-grid">
            {matchedPrograms.map((p) => {
              const Icon = getProgramIcon(p.name);
              return (
                <section className="report-card program-card" key={p.name}>
                  <div className="program-icon"><Icon size={20} /></div>
                  <div className="program-name">{p.name}</div>
                  <div className="program-desc">{p.description}</div>
                </section>
              );
            })}
          </div>
        </main>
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

function Accordion({ title, badge, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className={`report-card accordion ${open ? 'open' : ''}`}>
      <button className="accordion-header" onClick={() => setOpen((o) => !o)}>
        <span className="accordion-title">{title}</span>
        <span className="accordion-right">
          {badge && <span className="accordion-badge">{badge}</span>}
          <svg className="accordion-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </button>
      {open && <div className="accordion-body">{children}</div>}
    </section>
  );
}

import { useMemo, useState } from 'react';
import {
  BarChart, Bar, CartesianGrid, Cell, PolarAngleAxis, PolarGrid, PolarRadiusAxis,
  Radar, RadarChart, RadialBar, RadialBarChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { ArrowRight, BookOpen, Building2, ChevronDown, Coins, FileDown, RotateCcw, ShieldCheck, Sparkles, Users, Wrench } from 'lucide-react';
import { formatKRW } from './utils/calculateEmployment';
import './ResultReport.css';

const AVG_RATE_PLACEHOLDER = 3.2;
const GAUGE_MAX = 10;

function programIcon(name = '') {
  if (name.includes('장려금')) return Coins;
  if (name.includes('시설') || name.includes('설비')) return Building2;
  if (name.includes('보조') || name.includes('기기') || name.includes('장비')) return Wrench;
  if (name.includes('교육') || name.includes('인식')) return BookOpen;
  if (name.includes('지원인') || name.includes('컨설팅') || name.includes('상담')) return Users;
  return ShieldCheck;
}
function gradeOf(score) {
  if (score === null) return { label: '진단 완료', tone: 'neutral' };
  if (score >= 80) return { label: '안정 단계', tone: 'success' };
  if (score >= 60) return { label: '성장 단계', tone: 'warning' };
  return { label: '개선 필요', tone: 'danger' };
}
function normalizeDimensions(report) {
  const raw = report.dimensions || report.dimensionScores || report.overview?.dimensions || [];
  return raw.map((item) => ({
    name: item.name || item.title || item.category || '진단 영역',
    score: Number(item.score ?? item.value ?? 0),
    status: item.status || (Number(item.score ?? item.value ?? 0) >= 80 ? '강점' : Number(item.score ?? item.value ?? 0) >= 60 ? '보통' : '개선 필요'),
    summary: item.summary || item.description || item.comment || '',
  }));
}

export default function ResultReport({ report, onRestart }) {
  const [editingName, setEditingName] = useState(true);
  const [companyName, setCompanyName] = useState(report?.overview?.companyName || '귀사');
  const [selectedOnce, setSelectedOnce] = useState(false);

  if (!report) return null;

  const { overview = {}, mandatoryEmployment = {}, issues = [], recommendations = [], matchedPrograms = [], roadmap = [], aiOpinion = '' } = report;
  const actualRate = Number(mandatoryEmployment.actualRate || 0) * 100;
  const mandatoryRate = Number(mandatoryEmployment.rate || 0) * 100;
  const gap = Math.max(0, Number(mandatoryEmployment.gap || 0));
  const meets = Number(mandatoryEmployment.gap || 0) <= 0;
  const totalScoreRaw = overview.totalScore ?? report.totalScore ?? report.score ?? null;
  const totalScore = totalScoreRaw === null || totalScoreRaw === undefined ? null : Number(totalScoreRaw);
  const grade = gradeOf(totalScore);
  const dimensions = normalizeDimensions(report);
  const sortedRoadmap = useMemo(() => [...roadmap].sort((a, b) => Number(b.priority || 0) - Number(a.priority || 0)), [roadmap]);
  const strongest = dimensions.length ? [...dimensions].sort((a, b) => b.score - a.score)[0] : null;
  const weakest = dimensions.length ? [...dimensions].sort((a, b) => a.score - b.score)[0] : null;
  const firstAction = sortedRoadmap[0];
  const gaugeData = [{ value: Math.min(actualRate, GAUGE_MAX), fill: 'var(--brand-500)' }];
  const levyData = [{ name: '현재', levy: Number(mandatoryEmployment.annualLevy || 0) }, { name: '개선 후', levy: 0 }];

  return <div className="report-page">
    <header className="page-topbar"><div className="topbar-inner">
      <div className="report-meta">
        {editingName ? <input className="company-input" value={companyName} autoFocus onFocus={(e) => {
  if (!selectedOnce && companyName === '귀사') {
    e.target.select();
    setSelectedOnce(true);
  }
}} onChange={(e) => setCompanyName(e.target.value)} onBlur={() => setEditingName(false)} onKeyDown={(e) => e.key === 'Enter' && setEditingName(false)} /> : <button className="company-name" type="button" onClick={() => setEditingName(true)} title="회사명 수정">{companyName}</button>}
        <span>·</span><span>진단일 {overview.diagnosisDate || '-'}</span>
      </div>
      <div className="header-actions"><button className="pdf-button" type="button" onClick={() => window.print()}><FileDown size={16} /> PDF 저장</button><button className="restart-button" type="button" onClick={onRestart}><RotateCcw size={16} /> 다시 진단</button></div>
    </div></header>

    <main className="report-shell">
      <section className="hero-card">
        <div><span className={`grade-badge grade-badge--${grade.tone}`}>{grade.label}</span><h1>{companyName}의 장애인 고용 역량은 {' '}
  <span className={`hero-grade-highlight hero-grade-highlight--${grade.tone}`}>
    {grade.label}
  </span>
  입니다.
</h1><p>{overview.summary || '진단 결과를 기반으로 현재 고용 여건과 우선 개선 과제를 안내합니다.'}</p></div>
        <div className="score-box"><span>종합 점수</span><strong>{totalScore === null ? '-' : totalScore}<em>/ 100점</em></strong><small>진단 항목 종합 결과</small></div>
      </section>

      <Title number="1" title="의무고용 현황" />
      <section className="employment-section">
        <div className="rate-card"><span>장애인 고용률</span><div className="gauge"><ResponsiveContainer width="100%" height={164}><RadialBarChart cx="50%" cy="50%" innerRadius="72%" outerRadius="100%" barSize={13} data={gaugeData} startAngle={90} endAngle={-270}><PolarAngleAxis type="number" domain={[0, GAUGE_MAX]} tick={false} /><RadialBar background dataKey="value" cornerRadius={20} /></RadialBarChart></ResponsiveContainer><b>{actualRate.toFixed(2)}%</b></div><small>동종업계 평균 {AVG_RATE_PLACEHOLDER}% <i>· 예시 수치</i></small></div>
        <div className="stat-grid"><Stat label="상시근로자 수" value={`${mandatoryEmployment.totalEmployees ?? 0}명`} /><Stat label="장애인 고용인원" value={`${mandatoryEmployment.disabledEmployees ?? 0}명`} /><Stat label="의무고용인원" value={`${mandatoryEmployment.requiredCount ?? 0}명`} /><Stat label="의무고용률 대비" value={`${meets ? '+' : '-'}${Math.abs(mandatoryRate - actualRate).toFixed(2)}%p`} tone={meets ? 'success' : 'warning'} /><Stat label="고용 상태" value={meets ? '기준 충족' : `${gap}명 추가 필요`} tone={meets ? 'success' : 'warning'} /><Stat label="예상 연간 부담금" value={formatKRW(Number(mandatoryEmployment.annualLevy || 0))} tone="muted" /></div>
      </section>

      <Title number="2" title="핵심 요약 KPI" description="현재 결과를 가장 빠르게 이해할 수 있는 세 가지 포인트입니다." />
      <section className="kpi-grid"><Kpi label="강점 영역" value={strongest?.name || '영역별 점수 연동 필요'} description={strongest ? `${strongest.score}점 · ${strongest.summary || '강점으로 확인되었습니다.'}` : 'dimensions 또는 dimensionScores 데이터를 연결해 주세요.'} /><Kpi label="우선 개선" value={weakest?.name || issues[0] || '주요 개선 과제 확인'} description={weakest?.summary || '진단에서 확인된 과제를 우선 검토하세요.'} tone="warning" /><Kpi label="추천 실행" value={firstAction?.task || '직무 재설계 컨설팅'} description={firstAction?.effect || '실행 로드맵을 확인해 보세요.'} /></section>

      <Title number="3" title="영역별 진단" description="각 영역의 점수와 상태를 통해 개선 우선순위를 확인하세요." />
      <section className="report-card radar-section">
  {dimensions.length ? (
    <>
      <ResponsiveContainer width="100%" height={320}>
        <RadarChart data={dimensions} outerRadius="72%">
          <PolarGrid stroke="var(--border)" />
          <PolarAngleAxis dataKey="name" tick={{ fontSize: 13, fill: 'var(--sub)' }} />
          <PolarRadiusAxis angle={90} domain={[0, 100]} tickCount={5} tick={{ fontSize: 10, fill: 'var(--muted)' }} />
          <Radar name="현 수준" dataKey="score" stroke="var(--brand-500)" fill="var(--brand-500)" fillOpacity={0.35} />
        </RadarChart>
      </ResponsiveContainer>
      <div className="dimension-notes">
        {dimensions.map((item) => (
          <div className="dimension-note" key={item.name}>
            <span className={`status status--${item.status === '강점' ? 'success' : item.status === '개선 필요' ? 'danger' : 'warning'}`}>{item.status}</span>
            <strong>{item.name}</strong>
            <b>{item.score}점</b>
          </div>
        ))}
      </div>
    </>
  ) : (
    <div className="empty">영역별 진단 데이터가 아직 연결되지 않았습니다.</div>
  )}
</section>

      <Title number="4" title="종합 의견" />
      <section className="ai-analysis"><Analysis label="현재 상태" value={overview.summary || grade.label} /><Analysis label="주요 원인" value={issues.slice(0, 2).join(' · ') || '진단 세부 항목을 바탕으로 분석 중입니다.'} /><Analysis label="기대 효과" value={firstAction?.effect || '우선 과제를 실행하면 의무고용률 개선과 부담금 절감 효과를 기대할 수 있습니다.'} /><Analysis label="근거·참고 제도" value={matchedPrograms.slice(0, 2).map((p) => p.name).join(' · ') || '맞춤형 지원제도 정보를 확인해 보세요.'} /><div className="ai-opinion"><Sparkles size={20} /><p>{aiOpinion || 'AI 종합 의견이 여기에 표시됩니다.'}</p></div></section>

      <Title number="5" title="우선 실행 로드맵" />
      <section className="roadmap">{sortedRoadmap.map((item, index) => <div className="roadmap-step" key={`${item.task}-${index}`}><span>STEP {index + 1}</span><h3>{item.task}</h3><p>{item.effect}</p>{index < sortedRoadmap.length - 1 && <ArrowRight className="roadmap-arrow" size={20} />}</div>)}</section>

      <Title number="6" title="맞춤 지원제도 및 상담" description="추천 제도를 확인하고 전문가 상담으로 다음 단계를 시작하세요." />
      <section className="program-grid">{matchedPrograms.map((program, index) => { const Icon = programIcon(program.name); return <article className="program-card" key={`${program.name}-${index}`}><div><Icon size={21} /></div><h3>{program.name}</h3><p>{program.description}</p></article>; })}</section>
      <section className="consult-cta"><div><span>맞춤형 고용 컨설팅</span><h2>진단 결과를 실제 변화로 연결해 보세요.</h2><p>전문가와 함께 직무 발굴, 채용, 근로환경 개선 방안을 구체화할 수 있습니다.</p></div><button type="button" disabled title="추후 연동 예정">전문 컨설팅 신청하기 <ArrowRight size={18} /></button></section>
    </main>
  </div>;
}
function Title({ number, title, description }) {
  return (
    <div className="section-title">
      <b className="section-title__number">{number}</b>

      <div className="section-title__content">
        <h2 className="section-title__heading">{title}</h2>

        {description && (
          <p className="section-title__description">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, tone = '' }) { return <div className={`stat stat--${tone}`}><span>{label}</span><strong>{value}</strong></div>; }
function Kpi({ label, value, description, tone = '' }) { return <article className={`kpi kpi--${tone}`}><span>{label}</span><h3>{value}</h3><p>{description}</p></article>; }
function Analysis({ label, value }) { return <div className="analysis-item"><span>{label}</span><p>{value}</p></div>; }

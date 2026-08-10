import { useEffect, useState } from "react";
import "./theme.css";
import ChatbotMain from "./ChatbotMain";
import DiagnosisChat from "./DiagnosisChat";
import AnalyzingScreen from "./AnalyzingScreen";
import ResultReport from "./ResultReport";
import { buildDummyReport } from "./utils/buildDummyReport";

const API_BASE_URL = "https://dei-quick-diagnosis.onrender.com";
function App() {
  const [message, setMessage] = useState("");
  const [view, setView] = useState("intro"); // 'intro' | 'chat' | 'analyzing' | 'result'
  const [answers, setAnswers] = useState(null);
  const [report, setReport] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/`)
      .then((res) => res.json())
      .then((data) => setMessage(data.message));
  }, []);

  const handleStartDiagnosis = () => {
    setView("chat");
  };

  const handleSendMessage = (text) => {
    // TODO: 추천 질문 클릭 시에도 진단 챗봇으로 바로 진입시킬지 결정 필요
    console.log("추천 질문 클릭됨:", text);
  };

  const handleDiagnosisComplete = (collectedAnswers) => {
    setAnswers(collectedAnswers);
    setView("analyzing");
  };

  const handleAnalyzingDone = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/diagnosis`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(answers),
      });
      if (!res.ok) throw new Error(`서버 응답 오류: ${res.status}`);
      const data = await res.json();
      setReport(data);
    } catch (err) {
      // 백엔드가 꺼져있거나 응답 실패 시, 데모가 끊기지 않도록 프론트 더미 리포트로 대체
      console.error("진단 리포트 요청 실패, 더미 데이터로 대체합니다:", err);
      setReport(buildDummyReport(answers, "귀사"));
    } finally {
      setView("result");
    }
  };

  const handleRestart = () => {
    setAnswers(null);
    setReport(null);
    setView("intro");
  };

  return (
    <>
      {view === "intro" && (
        <ChatbotMain
          onStartDiagnosis={handleStartDiagnosis}
          onSendMessage={handleSendMessage}
        />
      )}
      {view === "chat" && <DiagnosisChat onComplete={handleDiagnosisComplete} onExit={() => setView('intro')} />}
      {view === "analyzing" && <AnalyzingScreen onDone={handleAnalyzingDone} />}
      {view === "result" && <ResultReport report={report} onRestart={handleRestart} />}
      {message && view === "intro" && (
        <p style={{ textAlign: "center", fontSize: 12, color: "#8A9691" }}>
          backend status: {message}
        </p>
      )}
    </>
  );
}

export default App;

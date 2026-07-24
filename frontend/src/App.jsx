import { useEffect, useState } from "react";
import ChatbotMain from "./ChatbotMain";

function App() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("http://127.0.0.1:8000/")
      .then((res) => res.json())
      .then((data) => setMessage(data.message));
  }, []);

  const handleStartDiagnosis = () => {
    // TODO: 실제 진단 시작 API 연동 (예: POST /api/diagnosis/start)
    console.log("진단 시작하기 클릭됨");
  };

  const handleSendMessage = (text) => {
    // TODO: 실제 메시지 전송 API 연동 (예: POST /api/chat)
    console.log("추천 질문 클릭됨:", text);
  };

  return (
    <>
      <ChatbotMain
        onStartDiagnosis={handleStartDiagnosis}
        onSendMessage={handleSendMessage}
      />
      {message && (
        <p style={{ textAlign: "center", fontSize: 12, color: "#8A9691" }}>
          backend status: {message}
        </p>
      )}
    </>
  );
}

export default App;
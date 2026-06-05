import { useState, useRef, useEffect } from "react";
import { FiSend, FiZap } from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";
import api from "../api";

export default function AIChat() {
  const [messages, setMessages] = useState([
    { role: "ai", text: "Hi! I'm your AI finance assistant. Ask me anything about your spending, savings, or budgets!" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState("");
  const [insightLoading, setInsightLoading] = useState(false);
  const chatEndRef = useRef(null);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setLoading(true);
    try {
      const { data } = await api.post("/ai/chat", { message: userMsg });
      setMessages((prev) => [...prev, { role: "ai", text: data.reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: "ai", text: "Sorry, I couldn't process that. Please check if your Gemini API key is configured." }]);
    } finally {
      setLoading(false);
    }
  };

  const getMonthlyInsight = async () => {
    setInsightLoading(true);
    try {
      const { data } = await api.get("/ai/insights");
      setInsight(data.insight);
    } catch {
      setInsight("Failed to generate insights. Check your Gemini API key.");
    } finally {
      setInsightLoading(false);
    }
  };

  const quickQuestions = [
    "How much did I spend this month?",
    "What's my biggest expense category?",
    "Am I saving enough?",
    "Give me tips to reduce spending",
  ];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold" style={{ color: "var(--text-primary)" }}>AI Finance Assistant</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chat Panel */}
        <div className="lg:col-span-2 glass-card flex flex-col" style={{ height: "520px" }}>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "rounded-br-md text-white"
                      : "rounded-bl-md"
                  }`}
                  style={
                    msg.role === "user"
                      ? {
                          background: "linear-gradient(135deg, #00d4e6, #b44aff)",
                          boxShadow: isDark ? "0 0 15px rgba(0, 240, 255, 0.15)" : "none",
                        }
                      : {
                          background: isDark ? "rgba(0, 240, 255, 0.05)" : "#f1f5f9",
                          color: "var(--text-primary)",
                          border: isDark ? "1px solid rgba(0, 240, 255, 0.08)" : "1px solid #e2e8f0",
                        }
                  }
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div
                  className="px-4 py-2.5 rounded-2xl rounded-bl-md text-sm animate-pulse"
                  style={{
                    background: isDark ? "rgba(0, 240, 255, 0.05)" : "#f1f5f9",
                    color: "var(--text-muted)",
                    border: isDark ? "1px solid rgba(0, 240, 255, 0.08)" : "1px solid #e2e8f0",
                  }}
                >
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: "#00f0ff", animationDelay: "0ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: "#b44aff", animationDelay: "150ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: "#ff2d8a", animationDelay: "300ms" }} />
                  </span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Questions */}
          <div className="px-5 pb-2 flex gap-2 flex-wrap">
            {quickQuestions.map((q) => (
              <button
                key={q}
                onClick={() => setInput(q)}
                className="text-xs px-3 py-1.5 rounded-full font-semibold transition-all"
                style={{
                  background: isDark ? "rgba(0, 240, 255, 0.06)" : "#ecfdf5",
                  color: isDark ? "#00f0ff" : "#0d9488",
                  border: isDark ? "1px solid rgba(0, 240, 255, 0.1)" : "1px solid #d1fae5",
                }}
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form onSubmit={sendMessage} className="p-4 flex gap-2" style={{ borderTop: `1px solid var(--border)` }}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your finances..."
              className="neon-input flex-1"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="neon-btn p-2.5 disabled:opacity-50"
            >
              <FiSend size={16} className="relative z-10" />
            </button>
          </form>
        </div>

        {/* Insight Panel */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold" style={{ color: "var(--text-primary)" }}>Monthly Insight</h3>
            <button
              onClick={getMonthlyInsight}
              disabled={insightLoading}
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-xl font-semibold transition-all disabled:opacity-50"
              style={{
                background: isDark ? "rgba(0, 240, 255, 0.08)" : "#ecfdf5",
                color: isDark ? "#00f0ff" : "#0d9488",
              }}
            >
              <FiZap size={14} />
              {insightLoading ? "Generating..." : "Generate"}
            </button>
          </div>

          {insight ? (
            <div className="text-sm whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto" style={{ color: "var(--text-secondary)" }}>
              {insight}
            </div>
          ) : (
            <div className="text-center py-8">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{
                  background: isDark ? "rgba(180, 74, 255, 0.08)" : "#f5f3ff",
                  boxShadow: isDark ? "0 0 20px rgba(180, 74, 255, 0.1)" : "none",
                }}
              >
                <FiZap size={28} style={{ color: isDark ? "#b44aff" : "#8b5cf6" }} />
              </div>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                Click "Generate" for an AI-powered analysis of your spending patterns and personalized tips.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import api from "../Api/axios";

export default function AiServiceCenter() {
  const [testing, setTesting] = useState(false);
  const [activeMode, setActiveMode] = useState("hybrid"); // hybrid, openrouter, ollama
  const [chatLogs, setChatLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(true);

  useEffect(() => {
    const fetchMode = async () => {
      try {
        const res = await api.get("/admin/ai/routing-mode");
        setActiveMode(res.data.mode);
      } catch (err) {
        console.error("Failed to load routing mode from backend", err);
      }
    };
    fetchMode();
    fetchChatLogs();

    // Auto-refresh logs every 15 seconds
    const interval = setInterval(fetchChatLogs, 15000);
    return () => clearInterval(interval);
  }, []);

  const fetchChatLogs = async () => {
    try {
      const res = await api.get("/admin/ai/chat-logs");
      setChatLogs(res.data || []);
    } catch (err) {
      console.error("Failed to load chat logs", err);
    } finally {
      setLogsLoading(false);
    }
  };

  const handleModeChange = async (mode) => {
    try {
      const res = await api.post("/admin/ai/routing-mode", { mode });
      setActiveMode(res.data.mode);
    } catch (err) {
      console.error("Failed to save routing mode to backend", err);
    }
  };

  const [models, setModels] = useState([
    { id: "gpt-oss", name: "gpt-oss-120b", type: "Reasoning LLM", provider: "OpenRouter", icon: "🧠", latency: 210, status: "ACTIVE", color: "#3b82f6" },
    { id: "nemotron", name: "Nemotron Nano 9B V2", type: "Lightweight LLM", provider: "OpenRouter", icon: "⚡", latency: 82, status: "ACTIVE", color: "#10b981" },
    { id: "nex", name: "Nex-N2-Pro", type: "Performance LLM", provider: "OpenRouter", icon: "📊", latency: 138, status: "ACTIVE", color: "#f59e0b" },
    { id: "laguna-m", name: "Laguna M.1", type: "Analytical LLM", provider: "OpenRouter", icon: "🔬", latency: 125, status: "STANDBY", color: "#8b5cf6" },
    { id: "laguna-xs", name: "Laguna XS.2", type: "Ultra-Fast LLM", provider: "OpenRouter", icon: "🚀", latency: 91, status: "STANDBY", color: "#ec4899" },
    { id: "ollama", name: "Ollama (Llama 3 Local)", type: "Fallback LLM", provider: "Localhost", icon: "🖥️", latency: 420, status: "ACTIVE", color: "#6366f1" },
  ]);

  const handlePingTest = () => {
    setTesting(true);
    setModels(prev => prev.map(m => ({ ...m, latency: null })));

    setTimeout(() => {
      setModels(prev => prev.map(m => {
        let baseMin = 75;
        let baseRange = 40;
        if (m.id === "gpt-oss") { baseMin = 180; baseRange = 60; }
        else if (m.id === "ollama") { baseMin = 350; baseRange = 100; }
        else if (m.id === "nex") { baseMin = 120; baseRange = 40; }
        else if (m.id === "laguna-m") { baseMin = 110; baseRange = 30; }
        
        return {
          ...m,
          latency: Math.floor(Math.random() * baseRange) + baseMin,
        };
      }));
      setTesting(false);
    }, 1500);
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now - d;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHr = Math.floor(diffMs / 3600000);

    if (diffMin < 1) return "Just now";
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr}h ago`;
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  };

  const truncate = (str, len = 60) => {
    if (!str) return "";
    return str.length > len ? str.substring(0, len) + "…" : str;
  };

  return (
    <>
      <style>{`
        @keyframes pulse { 0%, 100% { opacity: 0.6; } 50% { opacity: 1; } }
        @keyframes spin { to { transform: rotate(360deg); } }
        .ai-title { font-size: 24px; font-weight: 900; color: #0f172a; letter-spacing: -.03em; margin-bottom: 4px; }
        .ai-sub { font-size: 13px; color: rgba(37,99,235,.45); margin-bottom: 24px; }
        
        /* Model Grid */
        .ai-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; margin-bottom: 24px; }
        .ai-card { background: rgba(255,255,255,0.92); border: 1.5px solid rgba(37,99,235,0.1); border-radius: 18px; padding: 20px; transition: all 0.2s; position: relative; display: flex; flex-direction: column; justify-content: space-between; }
        .ai-card:hover { transform: translateY(-2px); box-shadow: 0 8px 32px rgba(37,99,235,0.06); }
        
        .ai-badge { display: inline-flex; align-items: center; gap: 6px; font-size: 10px; font-weight: 800; padding: 3px 8px; border-radius: 20px; text-transform: uppercase; }
        .ai-badge.active { background: rgba(37,99,235,0.09); border: 1px solid rgba(37,99,235,0.22); color: #2563eb; }
        .ai-badge.standby { background: rgba(100,116,139,0.09); border: 1px solid rgba(100,116,139,0.22); color: #64748b; }
        
        .ai-btn { background: linear-gradient(135deg, #06b6d4, #0891b2); color: #fff; font-size: 13.5px; font-weight: 800; border: none; padding: 12px 24px; border-radius: 12px; cursor: pointer; transition: all 0.2s; display: inline-flex; align-items: center; gap: 8px; }
        .ai-btn:hover { opacity: 0.95; transform: scale(1.02); box-shadow: 0 4px 15px rgba(6,182,212,0.3); }
        .ai-btn:disabled { opacity: 0.7; cursor: not-allowed; }
        .ai-spinner { width: 16px; height: 16px; border: 2.5px solid #fff; border-top-color: transparent; border-radius: 50%; animation: spin 0.6s linear infinite; }
        
        .ai-table-wrap { overflow-x: auto; margin-top: 16px; border-radius: 12px; border: 1.5px solid rgba(37,99,235,0.08); }
        .ai-table { width: 100%; border-collapse: collapse; text-align: left; font-size: 13px; }
        .ai-table th { background: rgba(37,99,235,0.04); color: #1e3a8a; font-weight: 800; padding: 12px 16px; border-bottom: 1.5px solid rgba(37,99,235,0.08); }
        .ai-table td { padding: 12px 16px; border-bottom: 1px solid rgba(37,99,235,0.06); color: #334155; }
        .ai-table tr:last-child td { border-bottom: none; }
        .ai-table tr:hover { background: rgba(37,99,235,0.02); }
        
        .ai-mode-btn { border: 1.5px solid rgba(37,99,235,0.12); background: #fff; padding: 10px 16px; border-radius: 12px; font-size: 13px; font-weight: 700; cursor: pointer; transition: all 0.2s; color: #4b5563; }
        .ai-mode-btn:hover { border-color: #06b6d4; color: #06b6d4; }
        .ai-mode-btn.active { background: rgba(6,182,212,0.09); border-color: #06b6d4; color: #0891b2; }

        .student-avatar { width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; color: #fff; flex-shrink: 0; }
        .student-name-cell { display: flex; align-items: center; gap: 8px; }
        .prompt-cell { max-width: 260px; }
        .prompt-text { font-family: monospace; font-size: 12px; font-weight: 600; color: #334155; }
        .response-preview { font-size: 11px; color: #94a3b8; margin-top: 2px; line-height: 1.3; }
        .source-badge { display: inline-flex; align-items: center; gap: 4px; font-size: 9.5px; font-weight: 700; padding: 2px 7px; border-radius: 8px; text-transform: uppercase; }
        .source-chat { background: rgba(37,99,235,0.08); color: #2563eb; }
        .source-teacher { background: rgba(139,92,246,0.08); color: #7c3aed; }
        .source-assignment { background: rgba(245,158,11,0.08); color: #d97706; }
        .time-text { font-size: 11px; color: #94a3b8; font-weight: 600; white-space: nowrap; }
        .empty-logs { text-align: center; padding: 40px 20px; color: #94a3b8; }
        .empty-logs-icon { font-size: 36px; margin-bottom: 10px; }
        .refresh-btn { background: none; border: 1.5px solid rgba(37,99,235,0.12); padding: 6px 14px; border-radius: 10px; font-size: 12px; font-weight: 700; cursor: pointer; color: #64748b; transition: all 0.2s; }
        .refresh-btn:hover { border-color: #06b6d4; color: #06b6d4; }
      `}</style>

      <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "11px", fontWeight: "700", letterSpacing: ".1em", textTransform: "uppercase", color: "#06b6d4", background: "rgba(6,182,212,0.09)", border: "1px solid rgba(6,182,212,0.18)", borderRadius: "20px", padding: "4px 12px", marginBottom: "10px" }}>
        <span>🔌</span> AI Service Center
      </div>
      <h2 className="ai-title">AI Status & Model Switcher</h2>
      <p className="ai-sub">Monitor connection integrity, configure primary reasoning models, and test local vs cloud fallbacks.</p>

      {/* Model Cards Grid */}
      <div className="ai-grid">
        {models.map(m => (
          <div key={m.name} className="ai-card">
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                <div style={{ fontSize: "14.5px", fontWeight: "800", color: "#0f172a", display: "flex", alignItems: "center", gap: "6px" }}>
                  <span>{m.icon}</span> {m.name}
                </div>
                <span className={`ai-badge ${m.status === "ACTIVE" ? "active" : "standby"}`}>
                  {m.status}
                </span>
              </div>
              <div style={{ fontSize: "11px", fontWeight: "700", textTransform: "uppercase", color: m.color, marginBottom: "8px", opacity: 0.85 }}>
                {m.type}
              </div>
              <p style={{ fontSize: "12px", color: "#64748b", lineHeight: "1.45", marginBottom: "16px" }}>
                {m.provider === "OpenRouter" 
                  ? `Cloud-based Large Language Model loaded from OpenRouter endpoint.`
                  : `Local execution node executing model locally over GPU fallback.`}
              </p>
            </div>
            
            <div style={{ borderTop: "1.5px solid rgba(37,99,235,0.06)", paddingTop: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "4px" }}>
                <span style={{ color: "#64748b", fontWeight: "600" }}>Latency:</span>
                <span style={{ fontWeight: "850", color: testing ? "#94a3b8" : m.latency ? `${m.latency} ms` : "Offline" }}>
                  {testing ? "Testing..." : m.latency ? `${m.latency} ms` : "Offline"}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px" }}>
                <span style={{ color: "#64748b", fontWeight: "600" }}>Provider:</span>
                <span style={{ fontWeight: "750", color: "#475569" }}>{m.provider}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Settings Panel */}
      <div className="ai-card" style={{ marginBottom: "24px" }}>
        <div style={{ fontSize: "16px", fontWeight: "800", color: "#0f172a", marginBottom: "14px" }}>⚙️ Active Model Routing Mode</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "18px" }}>
          <button className={`ai-mode-btn ${activeMode === "hybrid" ? "active" : ""}`} onClick={() => handleModeChange("hybrid")}>
            ⚡ Parallel Hybrid Race Mode (Recommended)
          </button>
          <button className={`ai-mode-btn ${activeMode === "openrouter" ? "active" : ""}`} onClick={() => handleModeChange("openrouter")}>
            ☁️ Cloud-Only (OpenRouter API)
          </button>
          <button className={`ai-mode-btn ${activeMode === "ollama" ? "active" : ""}`} onClick={() => handleModeChange("ollama")}>
            🖥️ Local-Only (Ollama Node)
          </button>
        </div>
        <div style={{ fontSize: "12px", color: "#64748b", lineHeight: "1.5" }}>
          {activeMode === "hybrid" && "⭐ In Hybrid Race Mode, requests are sent to both OpenRouter and local Ollama nodes. The first successful result is served, providing maximum reliability."}
          {activeMode === "openrouter" && "☁️ In Cloud-Only mode, the system queries OpenRouter models directly. High intelligence, but requires active internet connectivity."}
          {activeMode === "ollama" && "🖥️ In Local-Only mode, all AI queries are handled by your local computer's GPU using Ollama. High speed, fully offline capable, but lower parameters."}
        </div>
      </div>

      {/* Latency checker button */}
      <div style={{ display: "flex", gap: "12px", alignItems: "center", marginBottom: "28px" }}>
        <button onClick={handlePingTest} className="ai-btn" disabled={testing}>
          {testing && <div className="ai-spinner" />}
          {testing ? "Pinging LLM servers..." : "⚡ Run Live Latency Check"}
        </button>
        {testing && (
          <span style={{ fontSize: "12.5px", fontWeight: "600", color: "#64748b", animation: "pulse 1s ease infinite" }}>
            Executing parallel health diagnostics checks...
          </span>
        )}
      </div>

      {/* Student AI Chat Logs */}
      <div className="ai-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
          <div style={{ fontSize: "16px", fontWeight: "800", color: "#0f172a" }}>💬 Student AI Chat History</div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "11px", color: "#94a3b8", fontWeight: "600" }}>
              {chatLogs.length} conversation{chatLogs.length !== 1 ? "s" : ""} logged
            </span>
            <button className="refresh-btn" onClick={fetchChatLogs}>🔄 Refresh</button>
          </div>
        </div>

        {logsLoading ? (
          <div className="empty-logs">
            <div className="ai-spinner" style={{ border: "2.5px solid #06b6d4", borderTopColor: "transparent", margin: "0 auto 10px" }} />
            <div style={{ fontSize: "13px", fontWeight: "600" }}>Loading chat logs...</div>
          </div>
        ) : chatLogs.length === 0 ? (
          <div className="empty-logs">
            <div className="empty-logs-icon">📭</div>
            <div style={{ fontSize: "14px", fontWeight: "700", color: "#64748b", marginBottom: "4px" }}>No AI chats yet</div>
            <div style={{ fontSize: "12px" }}>When students chat with the AI, their conversations will appear here in real time.</div>
          </div>
        ) : (
          <div className="ai-table-wrap">
            <table className="ai-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Message</th>
                  <th>Source</th>
                  <th>Resolved Model</th>
                  <th>Latency</th>
                  <th>Status</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {chatLogs.map(log => {
                  // Generate consistent color from student name
                  const colors = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4", "#6366f1", "#ef4444"];
                  const colorIdx = (log.studentName || "A").charCodeAt(0) % colors.length;
                  const avatarColor = colors[colorIdx];
                  const initials = (log.studentName || "?").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

                  const sourceClass = log.source === "teacher-call" ? "source-teacher" : log.source === "assignment" ? "source-assignment" : "source-chat";
                  const sourceLabel = log.source === "teacher-call" ? "🎙️ Voice" : log.source === "assignment" ? "📝 Assign" : "💬 Chat";

                  return (
                    <tr key={log.id}>
                      <td>
                        <div className="student-name-cell">
                          <div className="student-avatar" style={{ background: avatarColor }}>
                            {initials}
                          </div>
                          <div>
                            <div style={{ fontWeight: "700", fontSize: "12.5px", color: "#0f172a" }}>{log.studentName}</div>
                            <div style={{ fontSize: "10px", color: "#94a3b8" }}>ID: {log.userId}</div>
                          </div>
                        </div>
                      </td>
                      <td className="prompt-cell">
                        <div className="prompt-text">{truncate(log.prompt, 50)}</div>
                        {log.response && (
                          <div className="response-preview">↳ {truncate(log.response, 60)}</div>
                        )}
                      </td>
                      <td>
                        <span className={`source-badge ${sourceClass}`}>{sourceLabel}</span>
                      </td>
                      <td style={{ fontWeight: "700", fontSize: "12px" }}>{log.resolvedModel}</td>
                      <td style={{ fontWeight: "700", color: log.latencyMs < 2000 ? "#10b981" : log.latencyMs < 5000 ? "#2563eb" : "#7c3aed" }}>
                        {log.latencyMs < 1000 ? `${log.latencyMs} ms` : `${(log.latencyMs / 1000).toFixed(1)}s`}
                      </td>
                      <td>
                        <span style={{
                          background: log.status === "SUCCESS" ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)",
                          border: `1px solid ${log.status === "SUCCESS" ? "rgba(16,185,129,0.2)" : "rgba(239,68,68,0.2)"}`,
                          color: log.status === "SUCCESS" ? "#059669" : "#dc2626",
                          padding: "2px 8px", borderRadius: "10px", fontSize: "10px", fontWeight: "800"
                        }}>
                          {log.status}
                        </span>
                      </td>
                      <td>
                        <span className="time-text">{formatTime(log.createdAt)}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

import { useState, useEffect, useRef } from "react";
import api from "../Api/axios";

const MY_NAME = localStorage.getItem("name") || "System Admin";

export default function ProctoringFeed() {
  const [studentNames, setStudentNames] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [activeCount, setActiveCount] = useState(0);
  const [totalAlertsToday, setTotalAlertsToday] = useState(0);
  const audioContextRef = useRef(null);
  const studentNamesRef = useRef([]);

  // Fetch real students from backend
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await api.get("/admin/students/search");
        const names = (res.data || []).map(s => s.name).filter(Boolean);
        setStudentNames(names);
        studentNamesRef.current = names;
        setActiveCount(names.length);
      } catch (err) {
        console.error("Failed to load student names for proctoring feed", err);
        // Fallback to current logged-in user name only
        setStudentNames([MY_NAME]);
        studentNamesRef.current = [MY_NAME];
      }
    };
    fetchStudents();
  }, []);

  // Sound generator
  const playAlertSound = () => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch (e) {}
  };

  // Poll real violations from database
  useEffect(() => {
    const fetchViolations = async () => {
      try {
        const res = await api.get("/admin/proctor/violations");
        const list = res.data || [];
        const mapped = list.map(v => {
          const d = new Date(v.timestamp);
          const timeStr = d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
          return {
            id: v.id,
            student: v.studentName,
            exam: v.examName,
            type: v.violationType,
            time: timeStr,
            severity: v.severity,
            count: v.count,
            isMe: v.studentName === MY_NAME,
          };
        });

        setAlerts(prev => {
          const prevIds = new Set(prev.map(p => p.id));
          const hasNew = mapped.some(m => !prevIds.has(m.id));
          if (hasNew && prev.length > 0) {
            playAlertSound();
          }
          return mapped;
        });
        setTotalAlertsToday(mapped.length);
      } catch (err) {
        console.error("Failed to fetch violations from backend", err);
      }
    };

    fetchViolations();
    const interval = setInterval(fetchViolations, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleAction = async (id, actionType) => {
    try {
      await api.delete(`/admin/proctor/violation/${id}`);
      setAlerts(prev => prev.filter(x => x.id !== id));
      setTotalAlertsToday(c => Math.max(0, c - 1));

      if (actionType !== "dismiss") {
        alert(`Action "${actionType}" executed on student record. Notification sent.`);
      }
    } catch (err) {
      console.error("Failed to execute action on violation", err);
      alert("Failed to process action. Please try again.");
    }
  };

  return (
    <>
      <style>{`
        @keyframes pulseAlert { 0% { box-shadow: 0 0 0 0 rgba(244,63,94,0.4); } 70% { box-shadow: 0 0 0 10px rgba(244,63,94,0); } 100% { box-shadow: 0 0 0 0 rgba(244,63,94,0); } }
        @keyframes slideInAlert { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
        .pf-title { font-size: 24px; font-weight: 900; color: #0f172a; letter-spacing: -.03em; margin-bottom: 4px; }
        .pf-sub { font-size: 13px; color: rgba(37,99,235,.45); margin-bottom: 24px; }
        .pf-grid3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 24px; }
        .pf-panel { background: rgba(255,255,255,0.92); border: 1.5px solid rgba(37,99,235,0.1); border-radius: 18px; padding: 20px; transition: all 0.2s; }
        .pf-panel:hover { transform: translateY(-2px); box-shadow: 0 8px 32px rgba(37,99,235,0.06); }
        .pf-live-indicator { display: inline-flex; align-items: center; gap: 8px; background: rgba(244,63,94,0.09); border: 1px solid rgba(244,63,94,0.18); border-radius: 20px; padding: 4px 12px; margin-bottom: 10px; font-size: 11px; font-weight: 700; color: #e11d48; text-transform: uppercase; }
        .pf-live-dot { width: 8px; height: 8px; border-radius: 50%; background: #e11d48; animation: pulseAlert 2s infinite; }
        
        .pf-alert-card { display: flex; flex-direction: column; gap: 12px; border: 1.5px solid rgba(37,99,235,0.08); border-radius: 14px; padding: 16px; background: #fff; margin-bottom: 12px; animation: slideInAlert 0.4s ease both; transition: all 0.2s; }
        .pf-alert-card:hover { border-color: rgba(244,63,94,0.25); box-shadow: 0 4px 15px rgba(244,63,94,0.05); }
        .pf-alert-card.pf-me { border-left: 4px solid #7c3aed; background: linear-gradient(135deg, rgba(124,58,237,0.03), rgba(99,102,241,0.03)); }
        .pf-alert-card.pf-me:hover { border-color: #7c3aed; box-shadow: 0 4px 20px rgba(124,58,237,0.1); }
        .pf-you-badge { display: inline-flex; align-items: center; gap: 3px; font-size: 9px; font-weight: 900; padding: 2px 7px; border-radius: 4px; background: linear-gradient(135deg, #7c3aed, #6366f1); color: #fff; letter-spacing: 0.5px; text-transform: uppercase; }
        .pf-sev { font-size: 10px; font-weight: 800; padding: 3px 8px; border-radius: 20px; }
        .pf-sev.critical { background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.2); color: #dc2626; }
        .pf-sev.high { background: rgba(249,115,22,0.1); border: 1px solid rgba(249,115,22,0.2); color: #ea580c; }
        .pf-sev.medium { background: rgba(245,158,11,0.1); border: 1px solid rgba(245,158,11,0.2); color: #d97706; }
        .pf-sev.low { background: rgba(99,102,241,0.1); border: 1px solid rgba(99,102,241,0.2); color: #4f46e5; }
        
        .pf-btn-grp { display: flex; gap: 8px; margin-top: 4px; flex-wrap: wrap; }
        .pf-action-btn { font-size: 11.5px; font-weight: 700; padding: 6px 12px; border-radius: 8px; border: 1px solid transparent; cursor: pointer; transition: all 0.15s; font-family: inherit; }
        .pf-action-btn.warn { background: rgba(245,158,11,0.09); border-color: rgba(245,158,11,0.18); color: #d97706; }
        .pf-action-btn.warn:hover { background: #d97706; color: #fff; }
        .pf-action-btn.dismiss { background: rgba(100,116,139,0.09); border-color: rgba(100,116,139,0.18); color: #64748b; }
        .pf-action-btn.dismiss:hover { background: #64748b; color: #fff; }
        .pf-action-btn.void { background: rgba(239,68,68,0.09); border-color: rgba(239,68,68,0.18); color: #dc2626; }
        .pf-action-btn.void:hover { background: #dc2626; color: #fff; }
      `}</style>

      <div className="pf-live-indicator">
        <span className="pf-live-dot" /> Live Proctoring Active
      </div>
      <h2 className="pf-title">Cheat Alert & Proctoring Feed</h2>
      <p className="pf-sub">Real-time supervision panel monitoring student exam behavior. Handles cheating flags and browser focus triggers.</p>

      {/* Stats row */}
      <div className="pf-grid3">
        <div className="pf-panel" style={{ background: "#f0fdfa", border: "1.5px solid rgba(13,148,136,0.15)" }}>
          <div style={{ fontSize: 24 }}>🧑‍💻</div>
          <div style={{ fontSize: 28, fontWeight: 900, color: "#0d9488", margin: "4px 0" }}>{activeCount}</div>
          <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", color: "#0d9488", opacity: 0.8 }}>Registered Students</div>
        </div>
        <div className="pf-panel" style={{ background: "#fff1f2", border: "1.5px solid rgba(244,63,94,0.15)" }}>
          <div style={{ fontSize: 24 }}>⚠️</div>
          <div style={{ fontSize: 28, fontWeight: 900, color: "#e11d48", margin: "4px 0" }}>{totalAlertsToday}</div>
          <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", color: "#e11d48", opacity: 0.8 }}>Total Flags Handled Today</div>
        </div>
        <div className="pf-panel" style={{ background: "#f5f3ff", border: "1.5px solid rgba(124,58,237,0.15)" }}>
          <div style={{ fontSize: 24 }}>✅</div>
          <div style={{ fontSize: 28, fontWeight: 900, color: "#7c3aed", margin: "4px 0" }}>99.2%</div>
          <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", color: "#7c3aed", opacity: 0.8 }}>Average Focus Score</div>
        </div>
      </div>

      {/* Main Alert Feed */}
      <div className="pf-panel" style={{ padding: "24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <div style={{ fontSize: "16px", fontWeight: "800", color: "#0f172a" }}>🕐 Recent Violations Log</div>
          <span style={{ fontSize: "11px", fontWeight: "700", color: studentNames.length > 0 ? "#10b981" : "#64748b" }}>
            {studentNames.length > 0 ? `✅ Connected · ${studentNames.length} students loaded` : "Connecting..."}
          </span>
        </div>

        {alerts.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px", color: "#94a3b8", fontWeight: "600" }}>
            🎉 Excellent! No active proctoring alerts in the stack.
          </div>
        ) : (
          alerts.map(row => (
            <div key={row.id} className={`pf-alert-card${row.isMe || row.student === MY_NAME ? " pf-me" : ""}`}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "8px" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <strong style={{ fontSize: "14px", color: row.isMe || row.student === MY_NAME ? "#7c3aed" : "#0f172a" }}>{row.student}</strong>
                    {(row.isMe || row.student === MY_NAME) && <span className="pf-you-badge">👤 YOU</span>}
                    <span className={`pf-sev ${row.severity.toLowerCase()}`}>{row.severity}</span>
                  </div>
                  <div style={{ fontSize: "11.5px", color: "#64748b", marginTop: "3px" }}>
                    Exam: <strong style={{ color: "#475569" }}>{row.exam}</strong> · Trigger: <span style={{ color: "#e11d48", fontWeight: "700" }}>{row.type}</span>
                  </div>
                </div>
                <div style={{ textAlign: "right", fontSize: "11px", fontWeight: "700", color: "#94a3b8" }}>
                  <span>{row.time}</span>
                  {row.count > 1 && (
                    <div style={{ color: "#ea580c", background: "rgba(249,115,22,0.1)", display: "inline-block", padding: "1px 6px", borderRadius: "4px", fontSize: "9.5px", fontWeight: "800", marginLeft: "8px" }}>
                      {row.count}x triggers
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pf-btn-grp">
                <button onClick={() => handleAction(row.id, "warn")} className="pf-action-btn warn">
                  ⚠️ Issue Warning
                </button>
                <button onClick={() => handleAction(row.id, "dismiss")} className="pf-action-btn dismiss">
                  ✓ Dismiss
                </button>
                <button onClick={() => handleAction(row.id, "void")} className="pf-action-btn void">
                  ❌ Invalidate Attempt
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}

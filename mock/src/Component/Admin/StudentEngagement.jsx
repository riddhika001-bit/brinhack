import { useState } from "react";

// Generate heatmap squares (53 weeks * 7 days)
const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const HEATMAP_DATA = Array.from({ length: 371 }).map((_, i) => {
  // Simulate active study hours (0 to 6 hours)
  const val = Math.random() > 0.4 ? Math.floor(Math.random() * 6) + 1 : 0;
  return { id: i, hours: val };
});

const ACTIVE_STUDENTS = [
  { id: 1, name: "Amit Sharma", plannerTime: "12 hrs", gameTime: "4.5 hrs", testTime: "6 hrs", score: 86 },
  { id: 2, name: "Priya Patel", plannerTime: "18 hrs", gameTime: "2 hrs", testTime: "8 hrs", score: 92 },
  { id: 3, name: "Rohan Das", plannerTime: "9 hrs", gameTime: "8 hrs", testTime: "4.5 hrs", score: 74 },
  { id: 4, name: "Sneha Reddy", plannerTime: "14 hrs", gameTime: "1.5 hrs", testTime: "9 hrs", score: 81 },
  { id: 5, name: "Vikram Singh", plannerTime: "6 hrs", gameTime: "11 hrs", testTime: "3 hrs", score: 68 },
];

export default function StudentEngagement() {
  const [hoveredDay, setHoveredDay] = useState(null);

  const getHeatmapColor = (hours) => {
    if (hours === 0) return "#f1f5f9"; // empty
    if (hours <= 2) return "#dbeafe";  // light blue
    if (hours <= 4) return "#60a5fa";  // medium blue
    return "#2563eb";                  // deep blue
  };

  return (
    <>
      <style>{`
        .se-title { font-size: 24px; font-weight: 900; color: #0f172a; letter-spacing: -.03em; margin-bottom: 4px; }
        .se-sub { font-size: 13px; color: rgba(37,99,235,.45); margin-bottom: 24px; }
        .se-grid4 { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 24px; }
        .se-panel { background: rgba(255,255,255,0.92); border: 1.5px solid rgba(37,99,235,0.1); border-radius: 18px; padding: 20px; transition: all 0.2s; position: relative; }
        .se-panel:hover { transform: translateY(-2px); box-shadow: 0 8px 32px rgba(37,99,235,0.06); }
        
        /* Heatmap Grid */
        .se-heatmap-wrap { overflow-x: auto; padding-bottom: 8px; margin: 12px 0; }
        .se-heatmap-grid { display: grid; grid-auto-flow: column; grid-template-rows: repeat(7, 10px); gap: 3.5px; width: max-content; }
        .se-heatmap-square { width: 10px; height: 10px; border-radius: 2.5px; transition: transform 0.1s; cursor: pointer; }
        .se-heatmap-square:hover { transform: scale(1.3); z-index: 10; box-shadow: 0 0 8px rgba(37,99,235,0.4); }
        
        .se-heatmap-legend { display: flex; align-items: center; justify-content: flex-end; gap: 6px; font-size: 11px; color: #64748b; margin-top: 8px; }
        .se-legend-box { width: 10px; height: 10px; border-radius: 2px; }
        
        /* Table */
        .se-table-wrap { overflow-x: auto; border-radius: 12px; border: 1.5px solid rgba(37,99,235,0.08); margin-top: 14px; }
        .se-table { width: 100%; border-collapse: collapse; text-align: left; font-size: 13px; }
        .se-table th { background: rgba(37,99,235,0.04); color: #1e3a8a; font-weight: 800; padding: 12px 16px; border-bottom: 1.5px solid rgba(37,99,235,0.08); }
        .se-table td { padding: 12px 16px; border-bottom: 1px solid rgba(37,99,235,0.06); color: #334155; }
        .se-table tr:last-child td { border-bottom: none; }
        
        .se-feature-pill { display: inline-block; padding: 3px 8px; border-radius: 12px; font-size: 11px; font-weight: 700; margin-right: 6px; }
        .se-feature-pill.planner { background: rgba(37,99,235,0.09); color: #2563eb; }
        .se-feature-pill.game { background: rgba(244,63,94,0.09); color: #e11d48; }
        .se-feature-pill.test { background: rgba(124,58,237,0.09); color: #7c3aed; }
      `}</style>

      <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "11px", fontWeight: "700", letterSpacing: ".1em", textTransform: "uppercase", color: "#f59e0b", background: "rgba(245,158,11,0.09)", border: "1px solid rgba(245,158,11,0.18)", borderRadius: "20px", padding: "4px 12px", marginBottom: "10px" }}>
        <span>📅</span> Student Engagement
      </div>
      <h2 className="se-title">Engagement & Activity Analytics</h2>
      <p className="se-sub">View overall student study hours, feature engagement breakdown, and activity calendar heatmaps.</p>

      {/* Grid of stats */}
      <div className="se-grid4">
        <div className="se-panel" style={{ background: "#f0f9ff", border: "1.5px solid rgba(14,165,233,0.15)" }}>
          <div style={{ fontSize: 24 }}>📈</div>
          <div style={{ fontSize: 28, fontWeight: 900, color: "#0ea5e9", margin: "4px 0" }}>142 hrs</div>
          <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", color: "#0ea5e9", opacity: 0.8 }}>Weekly Study Hours</div>
        </div>
        <div className="se-panel" style={{ background: "#f0fdf4", border: "1.5px solid rgba(22,163,74,0.15)" }}>
          <div style={{ fontSize: 24 }}>✨</div>
          <div style={{ fontSize: 28, fontWeight: 900, color: "#16a34a", margin: "4px 0" }}>22 hrs</div>
          <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", color: "#16a34a", opacity: 0.8 }}>Average Daily Study</div>
        </div>
        <div className="se-panel" style={{ background: "#fdf2f8", border: "1.5px solid rgba(219,39,119,0.15)" }}>
          <div style={{ fontSize: 24 }}>🎮</div>
          <div style={{ fontSize: 28, fontWeight: 900, color: "#db2777", margin: "4px 0" }}>42.8%</div>
          <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", color: "#db2777", opacity: 0.8 }}>Game Interaction Rate</div>
        </div>
        <div className="se-panel" style={{ background: "#fffbeb", border: "1.5px solid rgba(217,119,6,0.15)" }}>
          <div style={{ fontSize: 24 }}>🔥</div>
          <div style={{ fontSize: 28, fontWeight: 900, color: "#d97706", margin: "4px 0" }}>14 days</div>
          <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", color: "#d97706", opacity: 0.8 }}>Peak Study Streak</div>
        </div>
      </div>

      {/* Heatmap Panel */}
      <div className="se-panel" style={{ padding: "24px", marginBottom: "24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
          <div style={{ fontSize: "16px", fontWeight: "800", color: "#0f172a" }}>🗓️ Platform Study Activity Calendar</div>
          {hoveredDay !== null && (
            <span style={{ fontSize: "12.5px", fontWeight: "700", color: "#2563eb", background: "rgba(37,99,235,0.08)", padding: "2px 10px", borderRadius: "10px" }}>
              Day {hoveredDay + 1}: <strong>{HEATMAP_DATA[hoveredDay].hours} study hours</strong>
            </span>
          )}
        </div>

        {/* Heatmap Grid Wrapper */}
        <div className="se-heatmap-wrap">
          <div className="se-heatmap-grid">
            {HEATMAP_DATA.map((day) => (
              <div
                key={day.id}
                className="se-heatmap-square"
                style={{ background: getHeatmapColor(day.hours) }}
                onMouseEnter={() => setHoveredDay(day.id)}
                onMouseLeave={() => setHoveredDay(null)}
              />
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="se-heatmap-legend">
          <span>Less</span>
          <div className="se-legend-box" style={{ background: "#f1f5f9" }} />
          <div className="se-legend-box" style={{ background: "#dbeafe" }} />
          <div className="se-legend-box" style={{ background: "#60a5fa" }} />
          <div className="se-legend-box" style={{ background: "#2563eb" }} />
          <span>More</span>
        </div>
      </div>

      {/* Feature Breakdown & Active List */}
      <div className="se-panel">
        <div style={{ fontSize: "16px", fontWeight: "800", color: "#0f172a", marginBottom: "14px" }}>👤 Active Student Weekly Engagement</div>
        <div className="se-table-wrap">
          <table className="se-table">
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Planner Time</th>
                <th>Game Arcade Time</th>
                <th>Mock Exam Time</th>
                <th>Average Score</th>
              </tr>
            </thead>
            <tbody>
              {ACTIVE_STUDENTS.map(row => (
                <tr key={row.id}>
                  <td style={{ fontWeight: "700" }}>{row.name}</td>
                  <td>
                    <span className="se-feature-pill planner">📅 Planner</span>
                    <strong>{row.plannerTime}</strong>
                  </td>
                  <td>
                    <span className="se-feature-pill game">🎮 Arcade</span>
                    <strong>{row.gameTime}</strong>
                  </td>
                  <td>
                    <span className="se-feature-pill test">📝 Exam</span>
                    <strong>{row.testTime}</strong>
                  </td>
                  <td style={{ fontWeight: "800", color: row.score >= 80 ? "#10b981" : "#ea580c" }}>
                    {row.score}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

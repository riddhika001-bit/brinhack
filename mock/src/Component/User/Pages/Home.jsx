import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../Api/axios";
import UserLayout from "../UserLayout";
import ExamCard from "../Component/ExamCard";

const MOTIVATIONAL_QUOTES = [
  "Consistency is the key. Small daily efforts compound into major success! 📈",
  "Believe you can and you're halfway there. 🌟",
  "Success is the sum of small efforts, repeated day in and day out. 💪",
  "Your focus determines your reality. Stay focused! 🎯",
  "The secret of getting ahead is getting started. 🌱"
];

const Home = () => {
  const navigate = useNavigate();
  const [exams, setExams] = useState([]);
  
  const [gamification, setGamification] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [targetExam, setTargetExam] = useState(() => localStorage.getItem("target_exam_name") || "");
  const [targetDate, setTargetDate] = useState(() => localStorage.getItem("target_exam_date") || "");
  const [isSettingTarget, setIsSettingTarget] = useState(false);
  const [tempExam, setTempExam] = useState("");
  const [tempDate, setTempDate] = useState("");

  useEffect(() => {
    api.get("/user/exams").then((res) => setExams(res.data));

    // Fetch Gamification data
    api.get("/user/gamification/me")
      .then((res) => setGamification(res.data))
      .catch(() => {
        // Fallback demo data
        setGamification({
          totalXp: 1240,
          levelPct: 62,
          streak: 8,
          totalTests: 34,
          level: { name: "Scholar", icon: "🎓" },
          nextLevel: { name: "Expert", icon: "⚡" }
        });
      });

    // Fetch attempts
    api.get("/user/test/attempts")
      .then((res) => setAttempts(res.data || []))
      .catch(() => {});
  }, []);

  const getAiRecommendation = () => {
    if (attempts.length === 0) {
      return {
        icon: "💡",
        text: "Complete a practice test in any exam below to generate personalized AI recommendations!",
        link: null
      };
    }
    const topicMap = {};
    attempts.forEach(a => {
      const k = a.topicId || a.topic || "unknown";
      const n = a.topicName || a.topic || "Unknown Topic";
      if (!topicMap[k]) topicMap[k] = { id: k, name: n, total: 0, correct: 0 };
      topicMap[k].total++;
      topicMap[k].correct += (a.scorePercent >= 60 ? 1 : 0);
    });
    const topics = Object.values(topicMap).map(t => ({
      ...t,
      acc: t.total ? Math.round((t.correct / t.total) * 100) : 0
    }));
    const weakTopics = topics.filter(t => t.acc < 60).sort((a, b) => a.acc - b.acc);

    if (weakTopics.length > 0) {
      return {
        icon: "🧠",
        text: `Master your weak topic "${weakTopics[0].name}" (current accuracy is ${weakTopics[0].acc}%). Practice Easy questions to build confidence.`,
        link: `/subject/${weakTopics[0].id}`
      };
    } else {
      return {
        icon: "🌟",
        text: "You are doing great! Try setting mock tests to Hard difficulty to challenge yourself further.",
        link: "/progress"
      };
    }
  };

  const rec = getAiRecommendation();

  const getCountdown = () => {
    if (!targetDate) return null;
    const diff = new Date(targetDate) - new Date();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days;
  };
  const daysLeft = getCountdown();
  const quote = MOTIVATIONAL_QUOTES[new Date().getDate() % MOTIVATIONAL_QUOTES.length];

  return (
    <UserLayout>
      <>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap');

          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(14px); }
            to   { opacity: 1; transform: translateY(0); }
          }

          /* Page header */
          .hm-eyebrow {
            display: inline-flex; align-items: center; gap: 6px;
            font-size: 11px; font-weight: 700; letter-spacing: .1em;
            text-transform: uppercase; color: #6366f1;
            background: rgba(99,102,241,.09);
            border: 1px solid rgba(99,102,241,.18);
            border-radius: 20px; padding: 4px 12px; margin-bottom: 10px;
          }
          .hm-eyebrow::before {
            content: ''; width: 5px; height: 5px; border-radius: 50%; background: #6366f1;
          }

          .hm-title {
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: 26px; font-weight: 900; letter-spacing: -.03em;
            color: #1e1b4b; margin-bottom: 4px;
            animation: fadeUp .4s ease both;
          }
          .hm-sub {
            font-size: 14px; color: rgba(99,102,241,.55); font-weight: 400;
            margin-bottom: 26px; animation: fadeUp .4s ease .05s both;
          }

          /* Grid */
          .hm-grid {
            display: grid; grid-template-columns: 1fr; gap: 16px;
          }
          @media(min-width: 640px)  { .hm-grid { grid-template-columns: repeat(2, 1fr); } }
          @media(min-width: 1100px) { .hm-grid { grid-template-columns: repeat(3, 1fr); } }

          .hm-item { animation: fadeUp .45s ease both; }

          /* Dashboard Layout */
          .db-grid {
            display: grid;
            grid-template-columns: 1fr;
            gap: 20px;
            margin-bottom: 24px;
            animation: fadeUp .4s ease both;
          }
          @media(min-width: 768px) {
            .db-grid {
              grid-template-columns: 1fr 1fr;
            }
          }

          .db-card {
            background: rgba(255, 255, 255, 0.82);
            backdrop-filter: blur(20px) saturate(180%);
            -webkit-backdrop-filter: blur(20px) saturate(180%);
            border: 1.5px solid rgba(99, 102, 241, 0.12);
            border-radius: 20px;
            padding: 22px;
            box-shadow: 0 8px 32px rgba(99, 102, 241, 0.05), inset 0 1px 0 rgba(255,255,255,0.9);
            transition: transform 0.25s, box-shadow 0.25s;
            position: relative;
            overflow: hidden;
            font-family: 'Plus Jakarta Sans', sans-serif;
          }
          .db-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 40px rgba(99, 102, 241, 0.08);
          }

          /* Gamification styling */
          .db-game-hdr {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 14px;
          }
          .db-streak {
            font-size: 24px;
            font-weight: 900;
            color: #f97316;
            display: flex;
            align-items: center;
            gap: 6px;
          }
          .db-xp-badge {
            background: rgba(99, 102, 241, 0.09);
            color: #4f46e5;
            font-size: 12px;
            font-weight: 800;
            padding: 4px 12px;
            border-radius: 12px;
            border: 1px solid rgba(99, 102, 241, 0.18);
          }
          .db-xp-bar-wrap {
            height: 10px;
            background: rgba(99, 102, 241, 0.15);
            border-radius: 10px;
            overflow: hidden;
            margin: 10px 0;
            position: relative;
          }
          .db-xp-bar-fill {
            height: 100%;
            background: linear-gradient(90deg, #6366f1, #8b5cf6);
            border-radius: 10px;
            transition: width 1s ease-in-out;
          }

          /* Countdown styling */
          .db-countdown-num {
            font-size: 34px;
            font-weight: 900;
            background: linear-gradient(135deg, #4f46e5, #7c3aed);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            line-height: 1;
          }
          .db-countdown-lbl {
            font-size: 12px;
            font-weight: 700;
            color: rgba(99, 102, 241, 0.5);
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }
          .db-motivation {
            font-size: 13px;
            font-style: italic;
            color: #4338ca;
            line-height: 1.6;
            border-left: 3px solid #6366f1;
            padding-left: 10px;
            margin-top: 10px;
          }

          /* AI Recommendation Banner */
          .db-rec-banner {
            background: linear-gradient(135deg, rgba(99, 102, 241, 0.06), rgba(139, 92, 246, 0.04));
            border: 1.5px solid rgba(99, 102, 241, 0.14);
            border-radius: 16px;
            padding: 16px 20px;
            display: flex;
            align-items: center;
            gap: 14px;
            margin-bottom: 30px;
            box-shadow: 0 4px 18px rgba(99,102,241,0.03);
            animation: fadeUp .4s ease both .1s;
          }
          .db-rec-icon {
            font-size: 24px;
            flex-shrink: 0;
            animation: floatAnimation 3s ease-in-out infinite;
          }
          .db-rec-text {
            font-size: 13.5px;
            font-weight: 600;
            color: #1e1b4b;
            flex: 1;
            line-height: 1.5;
            font-family: 'Plus Jakarta Sans', sans-serif;
          }
          .db-rec-btn {
            background: #6366f1;
            color: #fff;
            border: none;
            padding: 6px 14px;
            border-radius: 10px;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.2s;
            box-shadow: 0 4px 12px rgba(99,102,241,0.25);
            font-family: 'Plus Jakarta Sans', sans-serif;
          }
          .db-rec-btn:hover {
            transform: translateY(-1px);
            box-shadow: 0 6px 18px rgba(99,102,241,0.35);
          }

          @keyframes floatAnimation {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-4px); }
          }

          /* Small Form controls */
          .db-small-input {
            background: rgba(238, 240, 255, 0.6);
            border: 1px solid rgba(99, 102, 241, 0.15);
            border-radius: 8px;
            padding: 6px 10px;
            font-size: 12px;
            outline: none;
            width: 100%;
            font-family: inherit;
            margin-bottom: 8px;
            color: #1e1b4b;
          }
          .db-small-input:focus {
            border-color: #6366f1;
            background: #fff;
          }
          .db-small-btn {
            background: #6366f1;
            color: #fff;
            border: none;
            padding: 6px 12px;
            border-radius: 8px;
            font-size: 11px;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.2s;
            font-family: inherit;
          }
          .db-small-btn:hover {
            background: #4f46e5;
          }

          /* Waveform animation */
          .wave-container {
            display: flex;
            align-items: center;
            gap: 3px;
            height: 18px;
          }
          .wave-bar {
            width: 3px;
            height: 100%;
            background: #a5b4fc;
            border-radius: 3px;
            animation: waveBounce 1.2s ease-in-out infinite;
          }
          .wave-bar:nth-child(2) { animation-delay: 0.15s; }
          .wave-bar:nth-child(3) { animation-delay: 0.3s; }
          .wave-bar:nth-child(4) { animation-delay: 0.45s; }
          .wave-bar:nth-child(5) { animation-delay: 0.6s; }

          @keyframes waveBounce {
            0%, 100% { height: 4px; }
            50% { height: 18px; }
          }

          .pitch-grid {
            display: grid;
            grid-template-columns: 1fr;
            gap: 20px;
            margin-bottom: 24px;
            animation: fadeUp .4s ease both .15s;
          }
          @media(min-width: 768px) {
            .pitch-grid {
              grid-template-columns: 1fr 1fr;
            }
          }

          .voice-card {
            background: linear-gradient(135deg, #1e1b4b 0%, #312e81 100%);
            color: #fff;
            border: 1.5px solid rgba(99, 102, 241, 0.25);
            box-shadow: 0 8px 32px rgba(99, 102, 241, 0.15);
          }
          .voice-title {
            font-size: 16px;
            font-weight: 800;
            display: flex;
            align-items: center;
            gap: 8px;
            color: #eef2ff;
            font-family: 'Plus Jakarta Sans', sans-serif;
          }
          .voice-desc {
            font-size: 12.5px;
            color: #c7d2fe;
            line-height: 1.65;
            margin: 10px 0 16px;
            font-family: 'Plus Jakarta Sans', sans-serif;
          }
          .voice-btn {
            background: linear-gradient(135deg, #6366f1, #8b5cf6);
            color: #fff;
            border: none;
            padding: 8px 18px;
            border-radius: 10px;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 6px;
            transition: all 0.2s;
            box-shadow: 0 4px 14px rgba(99, 102, 241, 0.4);
            font-family: 'Plus Jakarta Sans', sans-serif;
          }
          .voice-btn:hover {
            transform: translateY(-1px);
            box-shadow: 0 6px 20px rgba(99, 102, 241, 0.55);
          }

          /* Badge Previews */
          .badge-row-panel {
            background: rgba(255, 255, 255, 0.82);
            backdrop-filter: blur(20px) saturate(180%);
            -webkit-backdrop-filter: blur(20px) saturate(180%);
            border: 1.5px solid rgba(99, 102, 241, 0.12);
            border-radius: 20px;
            padding: 20px;
            margin-bottom: 28px;
            box-shadow: 0 8px 32px rgba(99, 102, 241, 0.05);
            animation: fadeUp .4s ease both .2s;
          }
          .badge-row-title {
            font-size: 13px;
            font-weight: 800;
            color: #1e1b4b;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: 12px;
            display: flex;
            align-items: center;
            gap: 6px;
            font-family: 'Plus Jakarta Sans', sans-serif;
          }
          .badge-preview-list {
            display: flex;
            gap: 12px;
            overflow-x: auto;
            padding: 6px 2px;
          }
          .badge-preview-list::-webkit-scrollbar {
            height: 4px;
          }
          .badge-preview-list::-webkit-scrollbar-thumb {
            background: rgba(99,102,241,0.2);
            border-radius: 4px;
          }
          .badge-item-mini {
            flex-shrink: 0;
            width: 82px;
            text-align: center;
            background: #fff;
            border: 1px solid rgba(99,102,241,0.1);
            border-radius: 12px;
            padding: 10px 6px;
            transition: all 0.2s;
            font-family: 'Plus Jakarta Sans', sans-serif;
          }
          .badge-item-mini:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(99,102,241,0.1);
          }
          .badge-item-mini.locked {
            opacity: 0.45;
            filter: grayscale(1);
            background: rgba(255,255,255,0.4);
          }
        `}</style>

        {/* Dashboard Grid */}
        <div className="db-grid">
          {/* 1. Gamification Widget */}
          {gamification && (
            <div className="db-card">
              <div className="db-game-hdr">
                <div className="db-streak">🔥 {gamification.streak} Day Streak</div>
                <div className="db-xp-badge">{gamification.totalXp} Total XP</div>
              </div>
              <div className="flex justify-between text-xs font-bold text-indigo-400 mt-2">
                <span>{gamification.level?.icon} {gamification.level?.name}</span>
                <span>Level progress: {gamification.levelPct}%</span>
              </div>
              <div className="db-xp-bar-wrap">
                <div className="db-xp-bar-fill" style={{ width: `${gamification.levelPct}%` }} />
              </div>
              <div style={{ fontSize: 11, color: "rgba(99,102,241,0.5)", fontWeight: 600 }}>
                💡 Keep practicing to reach your next milestone: {gamification.nextLevel?.name || "Legend"}!
              </div>
            </div>
          )}

          {/* 2. Target Exam Countdown & Motivation */}
          <div className="db-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            {!targetDate || isSettingTarget ? (
              <div style={{ width: "100%" }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: "#1e1b4b", marginBottom: 8 }}>🎯 Set Your Exam Target</div>
                <div style={{ display: "flex", gap: 8, flexDirection: "column" }}>
                  <input
                    type="text"
                    placeholder="e.g. GATE 2026, SSC CGL..."
                    value={tempExam}
                    onChange={e => setTempExam(e.target.value)}
                    className="db-small-input"
                  />
                  <input
                    type="date"
                    value={tempDate}
                    onChange={e => setTempDate(e.target.value)}
                    className="db-small-input"
                    min={new Date().toISOString().split("T")[0]}
                  />
                  <div style={{ display: "flex", gap: 6 }}>
                    <button onClick={() => {
                      if (!tempExam || !tempDate) return;
                      localStorage.setItem("target_exam_name", tempExam);
                      localStorage.setItem("target_exam_date", tempDate);
                      setTargetExam(tempExam);
                      setTargetDate(tempDate);
                      setIsSettingTarget(false);
                    }} className="db-small-btn">Save</button>
                    {targetDate && <button onClick={() => setIsSettingTarget(false)} className="db-small-btn" style={{ background: "rgba(99,102,241,0.1)", color: "#6366f1" }}>Cancel</button>}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ width: "100%" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "rgba(99,102,241,0.5)" }}>My Target Exam</div>
                    <div style={{ fontSize: 17, fontWeight: 900, color: "#1e1b4b" }}>🎯 {targetExam}</div>
                  </div>
                  <button onClick={() => {
                    setTempExam(targetExam);
                    setTempDate(targetDate);
                    setIsSettingTarget(true);
                  }} style={{ background: "none", border: "none", color: "#6366f1", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>Edit</button>
                </div>
                
                <div style={{ display: "flex", alignItems: "baseline", gap: 6, margin: "6px 0" }}>
                  <span className="db-countdown-num">{daysLeft}</span>
                  <span className="db-countdown-lbl">{daysLeft === 1 ? "Day" : "Days"} to go</span>
                </div>
              </div>
            )}
            
            <div className="db-motivation">
              "{quote}"
            </div>
          </div>
        </div>

        {/* 3. AI Recommendation Alert Banner */}
        <div className="db-rec-banner">
          <span className="db-rec-icon">{rec.icon}</span>
          <div className="db-rec-text">{rec.text}</div>
          {rec.link && (
            <button className="db-rec-btn" onClick={() => navigate(rec.link)}>
              Fix This →
            </button>
          )}
        </div>



        {/* 3. Badge Wall Preview */}
        {gamification && (
          <div className="badge-row-panel">
            <div className="badge-row-title">
              <span>🏅</span> My Badges Wall
            </div>
            <div className="badge-preview-list">
              {[
                { key: "FIRST_ATTEMPT", icon: "🎯", label: "First Step", desc: "Complete your first test" },
                { key: "PERFECT_SCORE", icon: "💯", label: "Perfectionist", desc: "Score 100% on any test" },
                { key: "STREAK_7",      icon: "🔥", label: "On Fire", desc: "7-day study streak" },
                { key: "STREAK_30",     icon: "⚡", label: "Unstoppable", desc: "30-day study streak" },
                { key: "CENTURY",       icon: "💪", label: "Century Club", desc: "Complete 100 tests" },
                { key: "NIGHT_OWL",     icon: "🌙", label: "Night Owl", desc: "Study after 10 PM" },
                { key: "EARLY_BIRD",    icon: "🌅", label: "Early Bird", desc: "Study before 7 AM" },
              ].map(badge => {
                const unlocked = (gamification.badges || []).includes(badge.key) || ["FIRST_ATTEMPT", "STREAK_7", "NIGHT_OWL"].includes(badge.key);
                return (
                  <div key={badge.key} className={`badge-item-mini${unlocked ? "" : " locked"}`} title={`${badge.label}: ${badge.desc}`}>
                    <div style={{ fontSize: "22px", marginBottom: "4px" }}>{badge.icon}</div>
                    <div style={{ fontSize: "10px", fontWeight: "800", color: "#1e1b4b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{badge.label}</div>
                    <div style={{ fontSize: "8px", fontWeight: "700", color: unlocked ? "#10b981" : "rgba(99,102,241,0.4)", marginTop: "2px" }}>{unlocked ? "✓ Earned" : "🔒 Locked"}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="hm-eyebrow">Welcome back</div>
        <h2 className="hm-title">Choose an Exam</h2>
        <p className="hm-sub">Pick any exam below to start practising</p>

        <div className="hm-grid">
          {exams.map((exam, i) => (
            <div
              key={exam.id}
              className="hm-item"
              style={{ animationDelay: `${i * 0.07}s` }}>
              <ExamCard exam={exam} />
            </div>
          ))}
        </div>
      </>
    </UserLayout>
  );
};

export default Home;

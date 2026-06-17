import React, { useEffect, useRef, useState, useCallback } from "react";
import TestHeader from "./TestHeader";
import QuestionPanel from "./QuestionPanel";
import QuestionPalette from "./QuestionPalette";
import FooterControls from "./FooterControls";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import api from "../Api/axios";
import useAntiCheat from "../hooks/useAntiCheat";
import useFaceProctoring from "../hooks/useFaceProctoring";
import { enterFullscreen } from "../utils/fullscreen";
import { useTranslation } from "react-i18next";
import ScratchPad from "./ScratchPad";
import { trackAttempt } from "./trackAttempt";
import useRealtimeAnalytics from "./useRealtimeAnalytics";
import NudgeToast from "./Nudgetoast ";
import SplitScreenDetector from "../hooks/SplitScreenDetector";
import ViolationModal from "./ViolationModal";
import CameraToast from "./CameraToast";
import RulesModal from "./RulesModal";

const MAX_VIOLATIONS = 5;

function calculateCorrect(questions, answers) {
  let correct = 0;
  questions.forEach((q) => {
    const ans = answers[q.id];
    if (ans && ans.selected === q.correct) correct++;
  });
  return correct;
}

/**
 * sessionId strategy:
 * - SOLO/GROUP: use Date.now() as a unique session ID per test run
 *   This fixes the bug where topicId was reused across multiple attempts
 *   of the same topic, mixing up behavioral data.
 * - REAL: use res.data.sessionId from backend (already unique)
 *
 * After SOLO submit, store { attemptId → sessionId } in localStorage
 * so SettingsPage can look up the correct sessionId for each attempt.
 */

const SESSION_MAP_KEY = "ep_session_map"; // localStorage key

export const getSessionIdForAttempt = (attemptId) => {
  try {
    const map = JSON.parse(localStorage.getItem(SESSION_MAP_KEY) || "{}");
    return map[String(attemptId)] ?? null;
  } catch { return null; }
};

const saveSessionMapping = (attemptId, sessionId) => {
  try {
    const map = JSON.parse(localStorage.getItem(SESSION_MAP_KEY) || "{}");
    map[String(attemptId)] = sessionId;
    // keep only last 50 entries to avoid bloat
    const keys = Object.keys(map);
    if (keys.length > 50) delete map[keys[0]];
    localStorage.setItem(SESSION_MAP_KEY, JSON.stringify(map));
  } catch { /* non-critical */ }
};

const MockTestPage = ({ mode = "SOLO", groupExamId = null }) => {
  const { t }        = useTranslation();
  const location     = useLocation();
  const navigate     = useNavigate();
  const { topicId, examId } = useParams();

  const [questions,  setQuestions]  = useState([]);
  const [currentQ,   setCurrentQ]   = useState(0);
  const [answers,    setAnswers]     = useState({});
  const [examName,   setExamName]    = useState("Mock Test");
  const [duration,   setDuration]    = useState(0);
  const [review,     setReview]      = useState(new Set());
  const [violations, setViolations]  = useState(0);
  const [violationReason, setViolationReason] = useState("");
  const [sessionId,  setSessionId]   = useState(null);
  const [showViolModal, setShowViolModal] = useState(false);
  const [cameraError, setCameraError]     = useState(null);
  const [showRules, setShowRules]         = useState(true);

  // ref ensures trackAttempt always has current sessionId even before re-render
  const sessionIdRef = useRef(null);

  const setSession = (id) => {
    sessionIdRef.current = id;
    setSessionId(id);
  };

  const submitted = useRef(false);

  const { analytics, triggerAnalysis } = useRealtimeAnalytics(sessionId);

  /* ── SUBMIT ── */
  const handleSubmit = async () => {
    if (submitted.current) return;
    submitted.current = true;

    try {
      if (mode === "REAL") {
        const res = await api.post(
          `/real-exam/submit/${sessionIdRef.current}`, answers
        );
        navigate("/result", { state: res.data });
        return;
      }

      if (mode === "GROUP") {
        const score     = calculateCorrect(questions, answers);
        const attempted = Object.keys(answers).length;
        await api.post(`/group-exam/${groupExamId}/submit`, {
          score, attempted, timeTaken: duration,
        });
        navigate(`/group-exams/${groupExamId}/leaderboard`);
        return;
      }

      // SOLO — save attemptId → sessionId mapping after submit
      const res = await api.post(
        `/user/test/submit?topicId=${topicId}`, { answers }
      );
      // Store mapping so SettingsPage can find behavioral data for this attempt
      if (res.data?.attemptId && sessionIdRef.current) {
        saveSessionMapping(res.data.attemptId, sessionIdRef.current);
      }
      navigate("/result", { state: res.data });

    } catch (err) {
      console.error("Submit error", err);
      submitted.current = false;
    }
  };

  /* ── ANTI-CHEAT ── */
  const registerViolation = useCallback((reason) => {
    if (showRules) return;
    const safeReason = reason || t("mock.genericViolation");
    setViolationReason(safeReason);
    setViolations((v) => {
      const newCount = v + 1;
      try {
        const studentName = localStorage.getItem("name") || "Harshit Vishwakarma";
        const cleanExamName = examName || "Mock Test";
        const timeStr = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
        const severityStr = newCount >= 4 ? "CRITICAL" : newCount >= 2 ? "HIGH" : "MEDIUM";
        
        const newViolation = {
          id: Date.now(),
          student: studentName,
          exam: cleanExamName,
          type: safeReason,
          time: timeStr,
          severity: severityStr,
          count: newCount,
          isMe: true
        };

        // Write to local storage as fallback/local history
        const existing = JSON.parse(localStorage.getItem("proctor_my_violations") || "[]");
        const filtered = existing.filter(x => !(x.student === studentName && x.exam === cleanExamName && x.type === safeReason));
        filtered.unshift(newViolation);
        localStorage.setItem("proctor_my_violations", JSON.stringify(filtered));

        // Send to backend database in real-time
        api.post("/user/proctor/violation", {
          studentName,
          examName: cleanExamName,
          violationType: safeReason,
          severity: severityStr,
          count: newCount
        }).catch(err => {
          console.error("Failed to send violation to proctoring feed", err);
        });

      } catch (e) {
        console.error("Failed to write proctoring log", e);
      }
      return newCount;
    });
  }, [showRules, t, examName]);

  useEffect(() => {
    if (violations === 0) return;
    // Show custom violation modal for each warning
    setShowViolModal(true);
    if (violations >= MAX_VIOLATIONS) {
      // Auto-submit after showing modal briefly
      const t = setTimeout(() => {
        setShowViolModal(false);
        handleSubmit();
      }, 3000);
      return () => clearTimeout(t);
    }
  }, [violations]);

  const handleCameraError = useCallback((msg) => {
    setCameraError(msg);
  }, []);

  useAntiCheat({ onViolation: registerViolation });
  const { videoRef, cameraActive } = useFaceProctoring({
    enabled: !showRules,
    onViolation: registerViolation,
    onError: handleCameraError,
  });

  const handleStartExam = () => {
    setShowRules(false);
    enterFullscreen();
  };

  /* ── LOAD QUESTIONS ── */
  useEffect(() => {
    const loadQuestions = async () => {
      if (mode === "REAL") {
        try {
          const res = await api.post("/real-exam/start", {
            examId:   Number(examId),
            duration: location.state?.duration || 1800,
          });
          setQuestions(res.data.questions);
          setDuration(
            Math.floor((new Date(res.data.endTime).getTime() - Date.now()) / 1000)
          );
          // REAL exam: backend sessionId is already unique
          setSession(res.data.sessionId);
          return;
        } catch (err) {
          if (err.response?.status === 410) {
            setCameraError("All questions exhausted for this exam. Redirecting...");
            setTimeout(() => navigate("/real-exams"), 2500);
            return;
          }
          throw err;
        }
      }

      if (mode === "GROUP") {
        const g   = await api.get(`/group-exam/${groupExamId}`);
        const tid = g.data.topicId;
        setExamName("Group Exam");
        const res = await api.get(`/user/questions?topicId=${tid}`);
        setQuestions(res.data);
        setDuration(res.data.length * 60);
        // Unique sessionId per group test run
        setSession(Date.now());
        return;
      }

      // SOLO — unique sessionId per test run using timestamp
      const res = await api.get(`/user/questions?topicId=${topicId}`);
      setQuestions(res.data);
      setDuration(res.data.length * 60);
      // FIXED: was Number(topicId) — caused data mixing across attempts of same topic
      setSession(Date.now());
    };

    loadQuestions();
  }, [topicId, groupExamId, mode, examId]);

  /* ── ANSWER CHANGE → trackAttempt ── */
  const handleAnswerChange = (questionId, payload, timeSpent, optionChanges) => {
    setAnswers((prev) => ({ ...prev, [questionId]: payload }));

    const sid = sessionIdRef.current;
    if (!sid) return;

    trackAttempt(
      {
        sessionId:      sid,
        questionId:     questionId,
        timeSpent:      timeSpent     || 0,
        optionChanges:  optionChanges || 0,
        revisits:       0,
        answeredCorrect: false,
        timestamp:      Date.now(),
      },
      triggerAnalysis
    );
  };

  if (questions.length === 0) {
    return (
      <div className="h-screen flex items-center justify-center">
        {t("common.loading")}
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Rules Modal on mount */}
      <RulesModal
        isOpen={showRules}
        onStart={handleStartExam}
      />

      {/* Camera error toast */}
      {cameraError && (
        <CameraToast
          message={cameraError}
          onClose={() => setCameraError(null)}
        />
      )}

      {/* Custom violation modal — replaces browser alert() */}
      {showViolModal && (
        <ViolationModal
          violations={violations}
          maxViolations={MAX_VIOLATIONS}
          reason={violationReason}
          onClose={violations >= MAX_VIOLATIONS ? undefined : () => setShowViolModal(false)}
          autoCloseMs={violations >= MAX_VIOLATIONS ? 3000 : 5000}
        />
      )}
      {!showRules && !cameraError && (
        <video
          ref={videoRef}
          autoPlay muted playsInline
          style={{
            position: "fixed",
            top: 16,
            right: 16,
            width: 120,
            height: 90,
            background: "#0f172a",
            border: "2px solid rgba(139,92,246,0.4)",
            borderRadius: 10,
            zIndex: 150,
            objectFit: "cover",
            opacity: cameraActive ? 1 : 0,
            pointerEvents: cameraActive ? "auto" : "none",
            transition: "opacity 0.3s ease-in-out",
          }}
        />
      )}
      {/* Violation counter badge */}
      <div style={{
        position: "fixed",
        top: 116,
        right: 16,
        zIndex: 150,
        background: violations > 0 ? "#fee2e2" : "#dcfce7",
        color: violations > 0 ? "#dc2626" : "#16a34a",
        border: `1px solid ${violations > 0 ? "#fca5a5" : "#86efac"}`,
        borderRadius: 20,
        padding: "4px 12px",
        fontSize: 11,
        fontWeight: 800,
        letterSpacing: "0.05em",
        textTransform: "uppercase",
      }}>
        {violations === 0 ? "✓ Clean" : `⚠ ${violations}/${MAX_VIOLATIONS} Violations`}
      </div>

      <NudgeToast nudges={analytics?.nudges} />

{/* Split screen / Edge Copilot detector */}
<SplitScreenDetector
  onViolation={registerViolation}
  onSplitActive={(active) => {
    console.log("Split screen active:", active);
  }}
/>

      <TestHeader
        examName={t(examName)}
        duration={duration}
        onTimeUp={handleSubmit}
        analytics={analytics}
        isPaused={showRules}
      />

      <div className="flex flex-1 p-4 gap-4 overflow-hidden">
        <QuestionPanel
          question={questions[currentQ]}
          index={currentQ}
          answers={answers}
          setAnswers={setAnswers}
          onAnswerChange={handleAnswerChange}
        />
        <ScratchPad />
        <QuestionPalette
          questions={questions}
          currentQ={currentQ}
          setCurrentQ={setCurrentQ}
          answers={answers}
          review={review}
        />
      </div>

      <FooterControls
        currentQ={currentQ}
        total={questions.length}
        setCurrentQ={setCurrentQ}
        review={review}
        setReview={setReview}
        onSubmit={handleSubmit}
      />
    </div>
  );
};

export default MockTestPage;
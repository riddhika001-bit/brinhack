import React, { useEffect, useRef, useState } from "react";

/**
 * IncomingCallModal
 *
 * Shows a full-screen animated "incoming call" modal when teacher calls.
 * Plays a ringtone using Web Audio API (no file needed).
 * Props:
 *   caller: string  — teacher's name
 *   onAccept: fn    — student accepts call
 *   onDecline: fn   — student declines call
 */
export default function IncomingCallModal({ caller, onAccept, onDecline }) {
  const audioCtxRef = useRef(null);
  const ringtoneRef = useRef(null);
  const [dots, setDots] = useState(".");

  /* Animated dots */
  useEffect(() => {
    const t = setInterval(() => setDots(d => d.length >= 3 ? "." : d + "."), 500);
    return () => clearInterval(t);
  }, []);

  /* Ringtone using Web Audio API */
  useEffect(() => {
    let ctx, intervalId;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      audioCtxRef.current = ctx;

      const playBeep = () => {
        if (ctx.state === "closed") return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.setValueAtTime(1100, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.4);
      };

      playBeep();
      intervalId = setInterval(playBeep, 1500);
      ringtoneRef.current = intervalId;
    } catch (e) {
      console.warn("Audio ctx error:", e);
    }

    return () => {
      clearInterval(intervalId);
      if (ctx && ctx.state !== "closed") ctx.close();
    };
  }, []);

  const stopRingtone = () => {
    clearInterval(ringtoneRef.current);
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close();
    }
  };

  const handleAccept = () => { stopRingtone(); onAccept?.(); };
  const handleDecline = () => { stopRingtone(); onDecline?.(); };

  return (
    <div style={{
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.85)",
      backdropFilter: "blur(12px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 999999,
      animation: "icFadeIn 0.3s ease",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;800;900&display=swap');
        @keyframes icFadeIn { from { opacity:0 } to { opacity:1 } }
        @keyframes icPulse { 0%,100%{transform:scale(1);box-shadow:0 0 0 0 rgba(34,197,94,0.6)} 50%{transform:scale(1.05);box-shadow:0 0 0 20px rgba(34,197,94,0)} }
        @keyframes icRing { 0%,100%{transform:rotate(-15deg)} 50%{transform:rotate(15deg)} }
        @keyframes icWave {
          0%   { transform: scale(1);   opacity: 0.6; }
          100% { transform: scale(2.5); opacity: 0;   }
        }
      `}</style>

      <div style={{
        textAlign: "center",
        color: "#fff",
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        padding: "40px 32px",
        maxWidth: 380,
        width: "90%",
      }}>

        {/* Pulsing avatar with wave rings */}
        <div style={{ position: "relative", display: "inline-block", marginBottom: 32 }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              background: "rgba(34,197,94,0.25)",
              animation: `icWave 2s ease-out ${i * 0.5}s infinite`,
            }}/>
          ))}
          <div style={{
            width: 100,
            height: 100,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #22c55e, #16a34a)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 42,
            position: "relative",
            zIndex: 1,
            animation: "icPulse 1.5s ease-in-out infinite",
          }}>
            👨‍🏫
          </div>
        </div>

        {/* Caller info */}
        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.12em", fontWeight: 700 }}>
          Incoming Call
        </div>
        <div style={{ fontSize: 28, fontWeight: 900, marginBottom: 8, letterSpacing: "-0.02em" }}>
          {caller || "Your Teacher"}
        </div>
        <div style={{ fontSize: 15, color: "rgba(255,255,255,0.5)", marginBottom: 48 }}>
          is calling you{dots}
        </div>

        {/* Action buttons */}
        <div style={{ display: "flex", justifyContent: "center", gap: 48 }}>
          {/* Decline */}
          <div style={{ textAlign: "center" }}>
            <button
              onClick={handleDecline}
              style={{
                width: 72,
                height: 72,
                borderRadius: "50%",
                background: "#ef4444",
                border: "none",
                fontSize: 28,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 10px",
                transition: "transform 0.15s, background 0.15s",
                boxShadow: "0 8px 24px rgba(239,68,68,0.4)",
              }}
              onMouseEnter={e => e.currentTarget.style.transform = "scale(1.1)"}
              onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
            >
              📵
            </button>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", fontWeight: 700 }}>Decline</div>
          </div>

          {/* Accept */}
          <div style={{ textAlign: "center" }}>
            <button
              onClick={handleAccept}
              style={{
                width: 72,
                height: 72,
                borderRadius: "50%",
                background: "#22c55e",
                border: "none",
                fontSize: 28,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 10px",
                transition: "transform 0.15s, background 0.15s",
                animation: "icPulse 1.5s ease-in-out infinite",
                boxShadow: "0 8px 24px rgba(34,197,94,0.5)",
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.1)"; e.currentTarget.style.animationPlayState = "paused"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.animationPlayState = "running"; }}
            >
              📞
            </button>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", fontWeight: 700 }}>Accept</div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useRef } from "react";

/**
 * ViolationModal — Beautiful anti-cheat warning popup
 *
 * Props:
 *  - violations: number (current violation count)
 *  - maxViolations: number (max allowed)
 *  - reason: string (reason for violation)
 *  - onClose: fn (dismiss modal)
 *  - autoCloseMs: number (auto-close after N ms, default 4000)
 */
export default function ViolationModal({
  violations,
  maxViolations,
  reason,
  onClose,
  autoCloseMs = 4000,
}) {
  const timerRef = useRef(null);
  const progressRef = useRef(null);

  const isLast = violations >= maxViolations - 1; // 1 warning left
  const isDanger = violations >= maxViolations;

  const color = isDanger
    ? { bg: "#ef4444", light: "#fee2e2", border: "#ef4444", text: "#dc2626" }
    : isLast
    ? { bg: "#f97316", light: "#fff7ed", border: "#f97316", text: "#ea580c" }
    : { bg: "#f59e0b", light: "#fffbeb", border: "#f59e0b", text: "#d97706" };

  const icon = isDanger ? "🚨" : isLast ? "⚠️" : "⚡";
  const title = isDanger
    ? "Auto-Submit Triggered!"
    : isLast
    ? "Final Warning!"
    : `Warning ${violations} of ${maxViolations}`;

  useEffect(() => {
    if (autoCloseMs && onClose) {
      // Animate progress bar
      if (progressRef.current) {
        progressRef.current.style.transition = `width ${autoCloseMs}ms linear`;
        requestAnimationFrame(() => {
          if (progressRef.current) progressRef.current.style.width = "0%";
        });
      }
      timerRef.current = setTimeout(onClose, autoCloseMs);
    }
    return () => clearTimeout(timerRef.current);
  }, [autoCloseMs, onClose]);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.55)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 99999,
        animation: "vioFadeIn 0.2s ease",
      }}
      onClick={onClose}
    >
      <style>{`
        @keyframes vioFadeIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
        @keyframes vioPulse { 0%,100% { box-shadow: 0 0 0 0 ${color.bg}44; } 50% { box-shadow: 0 0 0 16px ${color.bg}00; } }
        @keyframes vioShake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-8px)} 40%{transform:translateX(8px)} 60%{transform:translateX(-5px)} 80%{transform:translateX(5px)} }
      `}</style>

      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff",
          borderRadius: 20,
          padding: "32px 36px",
          maxWidth: 440,
          width: "90%",
          boxShadow: `0 24px 60px rgba(0,0,0,0.2), 0 0 0 3px ${color.border}`,
          position: "relative",
          overflow: "hidden",
          animation: "vioShake 0.4s ease",
        }}
      >
        {/* Top accent bar */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 5,
            background: `linear-gradient(90deg, ${color.bg}, ${color.bg}99)`,
          }}
        />

        {/* Progress bar (auto-close countdown) */}
        {onClose && (
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: 3,
              background: `${color.bg}22`,
            }}
          >
            <div
              ref={progressRef}
              style={{
                height: "100%",
                width: "100%",
                background: color.bg,
                transition: "none",
              }}
            />
          </div>
        )}

        {/* Icon + Title */}
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
          <div
            style={{
              fontSize: 40,
              lineHeight: 1,
              animation: "vioPulse 1.5s infinite",
              borderRadius: "50%",
            }}
          >
            {icon}
          </div>
          <div>
            <div
              style={{
                fontSize: 20,
                fontWeight: 900,
                color: color.text,
                letterSpacing: "-0.02em",
                fontFamily: "system-ui, sans-serif",
              }}
            >
              {title}
            </div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "rgba(0,0,0,.4)",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                marginTop: 2,
              }}
            >
              Anti-Cheat Detection
            </div>
          </div>
        </div>

        {/* Reason box */}
        <div
          style={{
            background: color.light,
            border: `1px solid ${color.border}44`,
            borderRadius: 12,
            padding: "12px 16px",
            fontSize: 14,
            color: "#1e293b",
            marginBottom: 20,
            lineHeight: 1.5,
          }}
        >
          <strong>Reason:</strong> {reason}
        </div>

        {/* Violation meter */}
        <div style={{ marginBottom: 20 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 12,
              fontWeight: 700,
              color: "rgba(0,0,0,.5)",
              marginBottom: 8,
            }}
          >
            <span>Violations</span>
            <span style={{ color: color.text }}>
              {violations} / {maxViolations}
            </span>
          </div>
          <div
            style={{
              height: 8,
              background: "#f1f5f9",
              borderRadius: 999,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${(violations / maxViolations) * 100}%`,
                background: `linear-gradient(90deg, #f59e0b, ${color.bg})`,
                borderRadius: 999,
                transition: "width 0.5s ease",
              }}
            />
          </div>
          <div
            style={{
              marginTop: 8,
              fontSize: 12,
              color: "rgba(0,0,0,.5)",
              fontStyle: "italic",
            }}
          >
            {isDanger
              ? "Test auto-submitted due to repeated violations."
              : `${maxViolations - violations} more violation(s) will auto-submit your test.`}
          </div>
        </div>

        {/* Dismiss button */}
        {!isDanger && onClose && (
          <button
            onClick={onClose}
            style={{
              width: "100%",
              padding: "12px",
              background: color.bg,
              color: "#fff",
              border: "none",
              borderRadius: 12,
              fontSize: 14,
              fontWeight: 800,
              cursor: "pointer",
              transition: "opacity 0.2s",
            }}
            onMouseEnter={(e) => (e.target.style.opacity = 0.85)}
            onMouseLeave={(e) => (e.target.style.opacity = 1)}
          >
            I Understand — Continue Test
          </button>
        )}
      </div>
    </div>
  );
}

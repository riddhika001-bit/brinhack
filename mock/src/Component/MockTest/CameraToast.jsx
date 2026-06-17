import React, { useEffect, useRef } from "react";

/**
 * CameraToast — Non-blocking toast for camera/model errors
 * Auto-dismisses after 6 seconds
 */
export default function CameraToast({ message, onClose }) {
  const barRef = useRef(null);

  useEffect(() => {
    if (barRef.current) {
      barRef.current.style.transition = "width 6000ms linear";
      requestAnimationFrame(() => {
        if (barRef.current) barRef.current.style.width = "0%";
      });
    }
    const t = setTimeout(onClose, 6000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 99998,
        background: "#1e293b",
        color: "#fff",
        borderRadius: 14,
        padding: "16px 20px",
        maxWidth: 340,
        boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
        display: "flex",
        alignItems: "flex-start",
        gap: 12,
        animation: "ctSlideIn 0.3s ease",
        overflow: "hidden",
      }}
    >
      <style>{`
        @keyframes ctSlideIn { from { opacity:0; transform:translateX(40px); } to { opacity:1; transform:translateX(0); } }
      `}</style>
      <div style={{ fontSize: 24, flexShrink: 0 }}>📷</div>
      <div>
        <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 4 }}>
          Camera Access Issue
        </div>
        <div style={{ fontSize: 13, opacity: 0.75, lineHeight: 1.4 }}>
          {message || "Camera could not be accessed. Proctoring disabled."}
        </div>
      </div>
      <button
        onClick={onClose}
        style={{
          background: "none",
          border: "none",
          color: "rgba(255,255,255,0.5)",
          cursor: "pointer",
          fontSize: 18,
          padding: 0,
          flexShrink: 0,
          marginTop: -2,
        }}
      >
        ×
      </button>
      {/* Auto-close progress bar */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 3,
          background: "rgba(255,255,255,0.1)",
        }}
      >
        <div
          ref={barRef}
          style={{
            height: "100%",
            width: "100%",
            background: "#f59e0b",
            transition: "none",
          }}
        />
      </div>
    </div>
  );
}

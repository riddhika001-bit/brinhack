import React, { useState, useEffect } from "react";

export default function RulesModal({ isOpen, onStart }) {
  const [lang, setLang] = useState("en"); // en, hi, kan
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (!isOpen) return;
    setCountdown(5);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  const content = {
    en: {
      title: "Exam Proctoring Rules",
      subtitle: "Please read the following guidelines carefully before starting the exam. The exam requires fullscreen mode and continuous camera proctoring.",
      warning: "Max Violations Allowed: 5. Reaching this limit will automatically submit your test.",
      sec1: "1. Camera & Face Proctoring",
      sec2: "2. Browser & Keyboard Proctoring",
      startBtn: countdown > 0 ? `Please read rules (${countdown}s)` : "I Understand — Start Exam",
      rules: [
        { name: "No face detected", desc: "Triggered if you step away from the camera, block it, or if your room is too dark." },
        { name: "Multiple faces detected", desc: "Triggered if another person enters the camera frame." },
        { name: "Face shifted", desc: "Triggered if you turn your head away from the screen significantly." },
        { name: "Eye movement detected", desc: "Triggered if you repeatedly look away from the screen to read cheating material." },
        { name: "Tab Switch", desc: "Swapping tabs, opening other apps, or minimizing the browser is blocked." },
        { name: "Window Lost Focus", desc: "Clicking outside the exam interface or pressing Alt+Tab." },
        { name: "Split Screen", desc: "Using Windows Snap or Edge Copilot to split your browser screen." },
        { name: "Fullscreen Exit", desc: "Exiting the mandatory fullscreen mode via Esc or F11." },
        { name: "Right Click", desc: "Right-clicking to open search, translations, or Inspect Element." },
        { name: "Keyboard Shortcuts", desc: "Any shortcuts like Ctrl+C, Ctrl+V, Ctrl+F, Ctrl+U, Ctrl+P, F12, Alt+Tab, Windows+Tab." }
      ]
    },
    hi: {
      title: "परीक्षा प्रॉक्टरिंग नियम",
      subtitle: "कृपया परीक्षा शुरू करने से पहले निम्नलिखित नियमों को ध्यान से पढ़ें। परीक्षा के लिए फुलस्क्रीन मोड और निरंतर कैमरा प्रॉक्टरिंग आवश्यक है।",
      warning: "अधिकतम अनुमत उल्लंघन: 5. इस सीमा तक पहुँचने पर आपका टेस्ट स्वतः सबमिट हो जाएगा।",
      sec1: "1. कैमरा और चेहरा प्रॉक्टरिंग",
      sec2: "2. ब्राउज़र और कीबोर्ड प्रॉक्टरिंग",
      startBtn: countdown > 0 ? `कृपया नियम पढ़ें (${countdown}s)` : "मुझे समझ आ गया — परीक्षा शुरू करें",
      rules: [
        { name: "चेहरा नहीं मिला", desc: "यदि आप कैमरे से दूर जाते हैं, उसे ब्लॉक करते हैं, या कमरे में अंधेरा होता है।" },
        { name: "एक से अधिक चेहरे", desc: "यदि कोई अन्य व्यक्ति कैमरे के फ्रेम में प्रवेश करता है।" },
        { name: "चेहरा हिल गया", desc: "यदि आप अपना सिर स्क्रीन से काफी दूर घुमाते हैं।" },
        { name: "आँखों की हलचल", desc: "यदि आप चीटिंग मटेरियल पढ़ने के लिए बार-बार स्क्रीन से दूर देखते हैं।" },
        { name: "टैब बदलना", desc: "टैब बदलना, अन्य ऐप्स खोलना या ब्राउज़र को छोटा करना प्रतिबंधित है।" },
        { name: "विंडो फोकस खोना", desc: "परीक्षा स्क्रीन के बाहर क्लिक करना या Alt+Tab दबाना।" },
        { name: "स्प्लिट स्क्रीन", desc: "स्क्रीन को विभाजित करने के लिए विंडोज स्नैप या एज कोपायलट का उपयोग करना।" },
        { name: "फुलस्क्रीन से बाहर निकलना", desc: "Esc या F11 के माध्यम से अनिवार्य फुलस्क्रीन मोड को छोड़ना।" },
        { name: "राइट क्लिक", desc: "सर्च, ट्रांसलेशन, या इन्स्पेक्ट एलिमेंट खोलने के लिए राइट-क्लिक ब्लॉक रहेगा।" },
        { name: "कीबोर्ड शॉर्टकट्स", desc: "कोई भी शॉर्टकट जैसे Ctrl+C, Ctrl+V, Ctrl+F, Ctrl+U, Ctrl+P, F12, Alt+Tab, Windows+Tab।" }
      ]
    },
    kan: {
      title: "ಪರೀಕ್ಷಾ ನಿಯಮಗಳು",
      subtitle: "ಪರೀಕ್ಷೆಯನ್ನು ಪ್ರಾರಂಭಿಸುವ ಮುನ್ನ ದಯವಿಟ್ಟು ಕೆಳಗಿನ ನಿಯಮಗಳನ್ನು ಎಚ್ಚರಿಕೆಯಿಂದ ಓದಿ. ಪರೀಕ್ಷೆಗೆ ಫುಲ್‌ಸ್ಕ್ರೀನ್ ಮೋಡ್ ಮತ್ತು ನಿರಂತರ ಕ್ಯಾಮೆರಾ ವೀಕ್ಷಣೆ ಕಡ್ಡಾಯವಾಗಿದೆ.",
      warning: "ಗರಿಷ್ಠ ಉಲ್ಲಂಘನೆಗಳ ಮಿತಿ: 5. ಈ ಮಿತಿಯನ್ನು ತಲುಪಿದರೆ ನಿಮ್ಮ ಪರೀಕ್ಷೆಯು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಸಲ್ಲಿಕೆಯಾಗುತ್ತದೆ.",
      sec1: "1. ಕ್ಯಾಮೆರಾ ಮತ್ತು ಮುಖ ಪತ್ತೆ ನಿಯಮಗಳು",
      sec2: "2. ಬ್ರೌಸರ್ ಮತ್ತು ಕೀಬೋರ್ಡ್ ನಿಯಮಗಳು",
      startBtn: countdown > 0 ? `ದಯವಿಟ್ಟು ನಿಯಮಗಳನ್ನು ಓದಿ (${countdown}s)` : "ನನಗೆ ಅರ್ಥವಾಯಿತು — ಪರೀಕ್ಷೆ ಪ್ರಾರಂಭಿಸಿ",
      rules: [
        { name: "ಮುಖ ಪತ್ತೆಯಾಗಿಲ್ಲ", desc: "ಕ್ಯಾಮೆರಾ ಮುಂದೆ ನೀವು ಇಲ್ಲದಿದ್ದಾಗ, ಅದನ್ನು ಮುಚ್ಚಿದಾಗ ಅಥವಾ ಕತ್ತಲಿದ್ದಾಗ." },
        { name: "ಹಲವಾರು ಮುಖಗಳು", desc: "ಕ್ಯಾಮೆರಾ ಫ್ರೇಮ್‌ನಲ್ಲಿ ಮತ್ತೊಬ್ಬ ವ್ಯಕ್ತಿ ಕಾಣಿಸಿಕೊಂಡಾಗ." },
        { name: "ಮುಖವು ಸರಿದಿದೆ", desc: "ಸ್ಕ್ರೀನ್‌ನಿಂದ ನಿಮ್ಮ ಮುಖವನ್ನು ಗಮನಾರ್ಹವಾಗಿ ಬೇರೆಡೆಗೆ ತಿರುಗಿಸಿದಾಗ." },
        { name: "ಕಣ್ಣಿನ ಚಲನೆ", desc: "ಚೀಟಿಂಗ್ ಮಾಡಲು ನಿಮ್ಮ ಕಣ್ಣುಗಳು ಸ್ಕ್ರೀನ್‌ನಿಂದ ದೂರ ಚಲಿಸಿದಾಗ." },
        { name: "ಟ್ಯಾಬ್ ಬದಲಾವಣೆ", desc: "ಬೇರೆ ಟ್ಯಾಬ್ ತೆರೆಯುವುದು, ಇತರ ಆ್ಯಪ್‌ಗಳನ್ನು ಓಪನ್ ಮಾಡುವುದು ಅಥವಾ ಮಿನಿಮೈಸ್ ಮಾಡುವುದನ್ನು ಬ್ಲಾಕ್ ಮಾಡಲಾಗಿದೆ." },
        { name: "ವಿಂಡೋ ಫೋಕಸ್ ಕಳೆದುಕೊಳ್ಳುವುದು", desc: "ಪರೀಕ್ಷಾ ಸ್ಕ್ರೀನ್‌ನಿಂದ ಹೊರಗೆ ಕ್ಲಿಕ್ ಮಾಡಿದಾಗ ಅಥವಾ Alt+Tab ಮಾಡಿದಾಗ." },
        { name: "ಸ್ಪ್ಲಿಟ್ ಸ್ಕ್ರೀನ್", desc: "ವಿಂಡೋಸ್ ಸ್ನ್ಯಾಪ್ ಅಥವಾ ಎಡ್ಜ್ ಕೋಪೈಲಟ್ ಬಳಸಿ ಸ್ಕ್ರೀನ್ ಇಬ್ಬಾಗ ಮಾಡಿದಾಗ." },
        { name: "ಫುಲ್‌ಸ್ಕ್ರೀನ್ ನಿರ್ಗಮನ", desc: "Esc ಅಥವಾ F11 ಬಳಸಿ ಕಡ್ಡಾಯ ಫುಲ್‌ಸ್ಕ್ರೀನ್ ಮೋಡ್‌ನಿಂದ ಹೊರಗೆ ಬಂದಾಗ." },
        { name: "ರೈಟ್ ಕ್ಲಿಕ್", desc: "ಕೋಡ್ ನೋಡಲು ಅಥವಾ ಸರ್ಚ್ ಮಾಡಲು ರೈಟ್-ಕ್ಲಿಕ್ ಬ್ಲಾಕ್ ಮಾಡಲಾಗುತ್ತದೆ." },
        { name: "ಕೀಬೋರ್ಡ್ ಶಾರ್ಟ್‌ಕಟ್‌ಗಳು", desc: "Ctrl+C, Ctrl+V, Ctrl+F, Ctrl+U, Ctrl+P, F12, Alt+Tab, Windows+Tab ನಂತಹ ಶಾರ್ಟ್‌ಕಟ್‌ಗಳು." }
      ]
    }
  }[lang];

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 9999,
      background: "rgba(15,23,42,0.7)",
      backdropFilter: "blur(12px)",
      WebkitBackdropFilter: "blur(12px)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 20, fontFamily: "'Plus Jakarta Sans', sans-serif"
    }}>
      <div style={{
        background: "rgba(255, 255, 255, 0.95)",
        border: "1px solid rgba(99, 102, 241, 0.25)",
        borderRadius: 24,
        width: "100%", maxWidth: 680,
        boxShadow: "0 20px 50px rgba(0, 0, 0, 0.3)",
        display: "flex", flexDirection: "column",
        maxHeight: "90vh", overflow: "hidden",
        animation: "rulesIn 0.4s cubic-bezier(0.16, 1, 0.3, 1)"
      }}>
        <style>{`
          @keyframes rulesIn {
            from { opacity: 0; transform: scale(0.95) translateY(10px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
          }
          .rules-tab {
            padding: 8px 18px; border-radius: 20px; font-size: 13px; font-weight: 700;
            cursor: pointer; transition: all 0.2s; border: 1.5px solid transparent;
          }
          .rules-tab.active {
            background: rgba(99, 102, 241, 0.1);
            color: #4f46e5; border-color: rgba(99, 102, 241, 0.25);
          }
          .rules-tab.inactive {
            color: #64748b; background: transparent;
          }
          .rules-tab:hover {
            background: rgba(99, 102, 241, 0.05);
          }
          .rules-section::-webkit-scrollbar {
            width: 6px;
          }
          .rules-section::-webkit-scrollbar-track {
            background: transparent;
          }
          .rules-section::-webkit-scrollbar-thumb {
            background: rgba(99, 102, 241, 0.2);
            border-radius: 3px;
          }
        `}</style>

        {/* Header */}
        <div style={{
          padding: "24px 28px 16px",
          borderBottom: "1px solid rgba(99, 102, 241, 0.1)",
          background: "linear-gradient(135deg, rgba(99, 102, 241, 0.03), rgba(139, 92, 246, 0.03))"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h2 style={{ fontSize: 22, fontWeight: 900, color: "#1e1b4b", margin: 0, letterSpacing: "-0.02em" }}>
              🛡️ {content.title}
            </h2>
            {/* Lang switcher */}
            <div style={{ display: "flex", gap: 6, background: "rgba(99, 102, 241, 0.05)", borderRadius: 24, padding: 4 }}>
              <button className={`rules-tab ${lang === "en" ? "active" : "inactive"}`} onClick={() => setLang("en")}>EN</button>
              <button className={`rules-tab ${lang === "hi" ? "active" : "inactive"}`} onClick={() => setLang("hi")}>हिंदी</button>
              <button className={`rules-tab ${lang === "kan" ? "active" : "inactive"}`} onClick={() => setLang("kan")}>ಕನ್ನಡ</button>
            </div>
          </div>
          <p style={{ fontSize: 13, lineHeight: 1.5, color: "#64748b", margin: 0 }}>
            {content.subtitle}
          </p>
        </div>

        {/* Warning Badge */}
        <div style={{
          margin: "14px 28px 0",
          background: "linear-gradient(135deg, #fff1f2, #ffe4e6)",
          border: "1.5px solid rgba(239, 68, 68, 0.2)",
          borderRadius: 14,
          padding: "10px 14px",
          fontSize: 12, fontWeight: 800, color: "#e11d48",
          display: "flex", alignItems: "center", gap: 8
        }}>
          <span>⚠️</span>
          <span>{content.warning}</span>
        </div>

        {/* Scrollable Rules Content */}
        <div className="rules-section" style={{
          flex: 1, overflowY: "auto", padding: "16px 28px",
          display: "flex", flexDirection: "column", gap: 20
        }}>
          {/* Section 1: Camera rules */}
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 800, color: "#4f46e5", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 }}>
              {content.sec1}
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 10 }}>
              {content.rules.slice(0, 4).map((r, idx) => (
                <div key={idx} style={{
                  background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 12, padding: "10px 14px"
                }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", marginBottom: 2 }}>📷 {r.name}</div>
                  <div style={{ fontSize: 11.5, color: "#64748b", lineHeight: 1.4 }}>{r.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Browser rules */}
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 800, color: "#7c3aed", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 }}>
              {content.sec2}
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 10 }}>
              {content.rules.slice(4).map((r, idx) => (
                <div key={idx} style={{
                  background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 12, padding: "10px 14px"
                }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", marginBottom: 2 }}>💻 {r.name}</div>
                  <div style={{ fontSize: 11.5, color: "#64748b", lineHeight: 1.4 }}>{r.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: "16px 28px 24px",
          borderTop: "1px solid rgba(99, 102, 241, 0.1)",
          display: "flex", justifyContent: "flex-end",
          background: "linear-gradient(135deg, rgba(99, 102, 241, 0.01), rgba(139, 92, 246, 0.01))"
        }}>
          <button
            disabled={countdown > 0}
            onClick={onStart}
            style={{
              padding: "12px 32px",
              borderRadius: 14,
              fontSize: 14,
              fontWeight: 800,
              color: "#fff",
              background: countdown > 0 
                ? "#cbd5e1" 
                : "linear-gradient(135deg, #6366f1, #8b5cf6)",
              border: "none",
              cursor: countdown > 0 ? "not-allowed" : "pointer",
              boxShadow: countdown > 0 ? "none" : "0 4px 14px rgba(99, 102, 241, 0.35)",
              transition: "all 0.2s"
            }}
          >
            {content.startBtn}
          </button>
        </div>
      </div>
    </div>
  );
}

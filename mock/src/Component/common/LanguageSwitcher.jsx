import { useTranslation } from "react-i18next";

const LanguageSwitcher = ({ className, style }) => {
  const { i18n } = useTranslation();

  const handleChange = (e) => {
    const lang = e.target.value;
    i18n.changeLanguage(lang);
    localStorage.setItem("lang", lang);
  };

  const getSelectValue = () => {
    if (!i18n.language) return "en";
    if (i18n.language.startsWith("hi")) return "hi";
    if (i18n.language.startsWith("kan") || i18n.language.startsWith("kn")) return "kan";
    return "en";
  };

  return (
    <>
      <style>{`
        .lang-switch-select {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 13px;
          font-weight: 600;
          padding: 6px 12px;
          border-radius: 10px;
          border: 1.5px solid rgba(99,102,241,0.2);
          background: rgba(255,255,255,0.82);
          backdrop-filter: blur(8px);
          color: #1e1b4b;
          cursor: pointer;
          outline: none;
          transition: all 0.2s;
        }
        .lang-switch-select:hover {
          border-color: #6366f1;
          background: rgba(255,255,255,0.95);
        }
        .lang-switch-select:focus {
          border-color: #6366f1;
          box-shadow: 0 0 0 3px rgba(99,102,241,0.15);
        }
      `}</style>
      <select
        value={getSelectValue()}
        onChange={handleChange}
        className={`lang-switch-select ${className || ""}`}
        style={style}
      >
        <option value="en">English</option>
        <option value="hi">हिंदी</option>
        <option value="kan">ಕನ್ನಡ</option>
      </select>
    </>
  );
};

export default LanguageSwitcher;
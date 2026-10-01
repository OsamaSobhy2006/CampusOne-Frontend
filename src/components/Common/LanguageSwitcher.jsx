function LanguageSwitcher({ language, setLanguage }) {
  return (
    <div className="language-switcher">
      <button
        type="button"
        className={`language-option ${language === "ar" ? "active" : ""}`}
        onClick={() => setLanguage("ar")}
      >
        عربي
      </button>
      <button
        type="button"
        className={`language-option ${language === "en" ? "active" : ""}`}
        onClick={() => setLanguage("en")}
      >
        EN
      </button>
    </div>
  );
}

export default LanguageSwitcher;
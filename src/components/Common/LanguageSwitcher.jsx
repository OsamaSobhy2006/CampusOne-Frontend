import './LanguageSwitcher.css';

function LanguageSwitcher({ language, setLanguage }) {
  const toggleLanguage = () => {
    const newLanguage = language === 'en' ? 'ar' : 'en';

    console.log('CURRENT:', language);
    console.log('CHANGING TO:', newLanguage);

    setLanguage(newLanguage);
  };

  return (
    <button
      type="button"
      className="language-switcher"
      onClick={toggleLanguage}
    >
      {language === 'en' ? 'عربي' : 'EN'}
    </button>
  );
}

export default LanguageSwitcher;
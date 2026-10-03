import { useState } from "react";
import { ArrowRight } from "lucide-react";
import BrandLogo from "../Common/BrandLogo";
import LanguageSwitcher from "../Common/LanguageSwitcher";
import BookIcon from "../Common/BookIcon";
import "./Welcome.css";
import { useNavigate } from "react-router";

function Welcome() {
  const navigate = useNavigate();
  const [activeSlide, setActiveSlide] = useState(0);
  const [language, setLanguage] = useState("en");

  const isArabic = language === "ar";

  const handleGetStarted = () => {
    navigate("/login")
  };

  return (
    <main className="welcome-page position-relative overflow-hidden" dir={isArabic ? "rtl" : "ltr"}>
      <div className="welcome-background position-absolute top-0 start-0 w-100 h-100" />
      <div className="welcome-overlay position-absolute top-0 start-0 w-100 h-100" />

      <header className="welcome-header position-relative z-2 d-flex justify-content-center align-items-center">
        <BrandLogo />
        <div className="language-container position-absolute">
          <LanguageSwitcher language={language} setLanguage={setLanguage} />
        </div>
      </header>

      <section className="welcome-content position-relative z-2 d-flex flex-column justify-content-center align-items-center text-center">
        <BookIcon />

        <h1 className="welcome-title fw-bold text-white">
          {isArabic ? "مرحبًا بك في CampusOne" : "Welcome to CampusOne"}
        </h1>

        <p className="welcome-description text-white">
          {isArabic ? (
            <>
              مساعدك الذكي لتجربة جامعية
              <br />
              أفضل.
            </>
          ) : (
            <>
              Your smart assistant for a better
              <br />
              campus experience.
            </>
          )}
        </p>

        <button
          type="button"
          className="get-started-button border-0 d-flex align-items-center justify-content-center gap-2"
          onClick={handleGetStarted}
        >
          <span>{isArabic ? "ابدأ الآن" : "Get Started"}</span>
          <ArrowRight className={isArabic ? "arrow-rtl" : ""} size={20} strokeWidth={2} />
        </button>

        <div className="welcome-indicators d-flex align-items-center">
          {[0, 1, 2, 3, 4].map((index) => (
            <button
              key={index}
              type="button"
              aria-label={`Go to slide ${index + 1}`}
              className={`welcome-indicator ${activeSlide === index ? "active" : ""}`}
              onClick={() => setActiveSlide(index)}
            />
          ))}
        </div>
      </section>
    </main>
  );
}

export default Welcome;
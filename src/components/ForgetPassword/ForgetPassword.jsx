import { useState } from "react";
import { ArrowLeft, BookOpen, LockKeyhole, Send } from "lucide-react";
import LanguageSwitcher from "../Common/LanguageSwitcher";
import "./ForgetPassword.css";
import { useNavigate } from "react-router";

function ForgotPassword() {
  const nagivate = useNavigate()
  const [language, setLanguage] = useState("en");
  const [email, setEmail] = useState("");

  const isArabic = language === "ar";

  const handleSubmit = (event) => {
    event.preventDefault();

    console.log("Send reset link:", email);
  };

  const handleBackToLogin = () => {
    nagivate("/login")
  };

  return (
    <main
      className="forgot-password-page position-relative overflow-hidden"
      dir={isArabic ? "rtl" : "ltr"}
    >
      <div className="forgot-password-background position-absolute top-0 start-0 w-100 h-100" />

      <div className="forgot-password-overlay position-absolute top-0 start-0 w-100 h-100" />

      <div className="forgot-password-language position-absolute">
        <LanguageSwitcher
          language={language}
          setLanguage={setLanguage}
        />
      </div>

      <section className="forgot-password-content position-relative z-2 d-flex justify-content-center align-items-center">
        <div className="forgot-password-card">
          <div className="forgot-password-brand">
            <BookOpen size={20} strokeWidth={2} />
            <span>
              CampusOne
            </span>
          </div>

          <div className="forgot-password-icon">
            <LockKeyhole
              size={22}
              strokeWidth={2.25}
            />
          </div>

          <div className="forgot-password-heading text-center">
            <h1>
              {isArabic ? "نسيت كلمة المرور؟" : "Forgot Password?"}
            </h1>

            <p>
              {isArabic
                ? "أدخل بريدك الجامعي أو اسم المستخدم وسنرسل لك رابط إعادة التعيين."
                : "Enter your university email or username and we'll send you a reset link."}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="forgot-password-field">
              <label htmlFor="forgot-email">
                {isArabic
                  ? "البريد الجامعي أو اسم المستخدم"
                  : "University Email or Username"}
              </label>

              <div className="forgot-password-input-wrapper">
                <Send
                  size={17}
                  strokeWidth={1.8}
                />

                <input
                  id="forgot-email"
                  type="text"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={
                    isArabic
                      ? "البريد الجامعي أو اسم المستخدم"
                      : "University email or username"
                  }
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="send-reset-button"
            >
              {isArabic ? "إرسال رابط إعادة التعيين" : "Send Reset Link"}
            </button>
          </form>

          <button
            type="button"
            className="back-to-login"
            onClick={handleBackToLogin}
          >
            <ArrowLeft
              size={16}
              strokeWidth={1.8}
              className={isArabic ? "back-arrow-rtl" : ""}
            />

            <span>
              {isArabic ? "العودة لتسجيل الدخول" : "Back to Login"}
            </span>
          </button>
        </div>
      </section>
    </main>
  );
}

export default ForgotPassword;
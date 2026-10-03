import { useState } from "react";
import { BookOpen, LockKeyhole, Send } from "lucide-react";
import LanguageSwitcher from "../Common/LanguageSwitcher";
import "./Login.css";
import { useNavigate } from "react-router";

function Login() {
  const navigate = useNavigate()
  const [language, setLanguage] = useState("en");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const isArabic = language === "ar";

  const handleSubmit = (event) => {
    event.preventDefault();

    console.log("Login:", {
      email,
      password,
    });
    navigate("/home")
  };

  const handleForgotPassword = () => {
    navigate("/forget-password")
  };

  return (
    <main
      className="login-page position-relative overflow-hidden"
      dir={isArabic ? "rtl" : "ltr"}
    >
      <div className="login-background position-absolute top-0 start-0 w-100 h-100" />

      <div className="login-overlay position-absolute top-0 start-0 w-100 h-100" />

      <div className="login-language position-absolute">
        <LanguageSwitcher
          language={language}
          setLanguage={setLanguage}
        />
      </div>

      <section className="login-content position-relative z-2 d-flex justify-content-center align-items-center">
        <div className="login-card">
          <div className="login-brand">
            <BookOpen size={20} strokeWidth={2} />
            <span>CampusOne</span>
          </div>

          <div className="login-heading text-center">
            <h1>
              {isArabic ? "مرحبًا بعودتك" : "Welcome Back"}
            </h1>

            <p>
              {isArabic
                ? "قم بتسجيل الدخول إلى حسابك الجامعي"
                : "Sign in to your university account"}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="login-field">
              <label htmlFor="email">
                {isArabic
                  ? "البريد الجامعي أو اسم المستخدم"
                  : "University Email or Username"}
              </label>

              <div className="login-input-wrapper">
                <Send size={17} strokeWidth={1.8} />

                <input
                  id="email"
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

            <div className="login-field">
              <label htmlFor="password">
                {isArabic ? "كلمة المرور" : "Password"}
              </label>

              <div className="login-input-wrapper">
                <LockKeyhole size={17} strokeWidth={1.8} />

                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={isArabic ? "كلمة المرور" : "Password"}
                  required
                />
              </div>
            </div>

            <div className="login-actions">
              <button
                type="button"
                className="forgot-password"
                onClick={handleForgotPassword}
              >
                {isArabic ? "نسيت كلمة المرور؟" : "Forgot Password?"}
              </button>
            </div>

            <button
              type="submit"
              className="login-button"
              onClick={handleSubmit}
            >
              {isArabic ? "تسجيل الدخول" : "Login"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

export default Login;
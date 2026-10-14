import { useState } from "react";
import { BookOpen, LockKeyhole, Send } from "lucide-react";
import { useNavigate } from "react-router";
import toast, { Toaster } from "react-hot-toast";
import LanguageSwitcher from "../Common/LanguageSwitcher";
import { loginUser } from "../../services/authService";
import "./Login.css";
import { useLanguage } from "../../context/LanguageContext";

function Login() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const isArabic = language === "ar";

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) 
      return;

    setLoading(true);

    try {
      await loginUser(email.trim(), password);
      toast.success(isArabic ? "تم تسجيل الدخول بنجاح" : "Login successful");

      navigate("/home", { replace: true });
    } catch (error) {
      toast.error(
        isArabic
          ? "فشل تسجيل الدخول. تحقق من البريد الإلكتروني وكلمة المرور."
          : error.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    navigate("/forget-password");
  };

  return (
    <main
      className="login-page position-relative overflow-hidden"
      dir={isArabic ? "rtl" : "ltr"}
    >
      <Toaster
        position="top-right"
        toastOptions={{ duration: 3000 }}
      />

      <div className="login-background position-absolute top-0 start-0 w-100 h-100" />

      <div className="login-overlay position-absolute top-0 start-0 w-100 h-100" />

      <div className="login-language position-absolute">
        <LanguageSwitcher/>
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
                  ? "البريد الجامعي"
                  : "University Email"}
              </label>

              <div className="login-input-wrapper">
                <Send size={17} strokeWidth={1.8} />

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={
                    isArabic
                      ? "أدخل بريدك الإلكتروني"
                      : "Enter your university email"
                  }
                  autoComplete="username"
                  required
                  disabled={loading}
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
                  placeholder={isArabic ? "أدخل كلمة المرور" : "Enter your password"}
                  autoComplete="current-password"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="login-actions">
              <button
                type="button"
                className="forgot-password"
                onClick={handleForgotPassword}
                disabled={loading}
              >
                {isArabic ? "نسيت كلمة المرور؟" : "Forgot Password?"}
              </button>
            </div>

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading
                ? isArabic ? "جارٍ تسجيل الدخول..." : "Signing in..."
                : isArabic ? "تسجيل الدخول" : "Login"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

export default Login;
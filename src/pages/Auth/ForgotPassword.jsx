import { useState } from "react";
import { ArrowLeft, BookOpen, LockKeyhole, Send } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { useNavigate } from "react-router";
import { forgotPassword } from "../../services/authService";
import { useLanguage } from "../../context/LanguageContext";
import "./ForgetPassword.css";
import LanguageSwitcher from "../../components/Common/LanguageSwitcher";

function ForgotPassword() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const isArabic = language === "ar";

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      toast.error(
        isArabic
          ? "من فضلك أدخل بريدك الجامعي."
          : "Please enter your university email."
      );
      return;
    }

    try {
      setSubmitting(true);
      await forgotPassword(trimmedEmail);
      setSent(true);
      toast.success(
        isArabic
          ? "إذا كان البريد مسجلاً، فقد تم إرسال رابط إعادة التعيين."
          : "If the email is registered, a password reset link has been sent."
      );
    } catch (error) {
      toast.error(
        error.message ||
          (isArabic
            ? "تعذر إرسال رابط إعادة التعيين."
            : "Unable to send reset link.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleBackToLogin = () => {
    navigate("/login");
  };

  return (
    <main
      className="forgot-password-page position-relative overflow-hidden"
      dir={isArabic ? "rtl" : "ltr"}
      lang={language}
    >
      <Toaster position={isArabic ? "top-left" : "top-right"} />

      <div className="forgot-password-background position-absolute top-0 start-0 w-100 h-100" />

      <div className="forgot-password-overlay position-absolute top-0 start-0 w-100 h-100" />

      <div className="forgot-password-language position-absolute">
        <LanguageSwitcher />
      </div>

      <section className="forgot-password-content position-relative z-2 d-flex justify-content-center align-items-center">
        <div className="forgot-password-card">
          <div className="forgot-password-brand">
            <BookOpen size={20} strokeWidth={2} />
            <span>CampusOne</span>
          </div>

          <div className="forgot-password-icon">
            <LockKeyhole size={22} strokeWidth={2.25} />
          </div>

          <div className="forgot-password-heading text-center">
            <h1>
              {isArabic ? "نسيت كلمة المرور؟" : "Forgot Password?"}
            </h1>

            <p>
              {isArabic
                ? "أدخل بريدك الجامعي وسنرسل لك رابط إعادة التعيين."
                : "Enter your university email and we'll send you a reset link."}
            </p>
          </div>

          {sent && (
            <div className="forgot-password-notice">
              {isArabic
                ? "تم إرسال رابط إعادة التعيين إلى بريدك الإلكتروني إذا كان مسجلاً في المنصة."
                : "A password reset link has been sent to your email if it is registered."}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="forgot-password-field">
              <label htmlFor="forgot-email">
                {isArabic ? "البريد الجامعي" : "University Email"}
              </label>

              <div className="forgot-password-input-wrapper">
                <Send size={17} strokeWidth={1.8} />

                <input
                  id="forgot-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={
                    isArabic
                      ? "البريد الإلكتروني الجامعي"
                      : "University email"
                  }
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="send-reset-button"
              disabled={submitting}
            >
              {submitting
                ? isArabic
                  ? "جاري الإرسال..."
                  : "Sending..."
                : isArabic
                ? "إرسال رابط إعادة التعيين"
                : "Send Reset Link"}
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
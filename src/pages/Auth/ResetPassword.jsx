import { useMemo, useState } from "react";
import { ArrowLeft, BookOpen, KeyRound, Lock } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { useNavigate, useSearchParams } from "react-router";
import { resetPassword } from "../../services/authService";
import { useLanguage } from "../../context/LanguageContext";
import "./ResetPassword.css";
import LanguageSwitcher from "../../components/Common/LanguageSwitcher";

function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { language } = useLanguage();
  const isArabic = language === "ar";

  const initialEmail = useMemo(
    () => searchParams.get("email") || "",
    [searchParams]
  );
  const token = useMemo(() => searchParams.get("token") || "", [searchParams]);

  const [email, setEmail] = useState(initialEmail);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!token) {
      toast.error(
        isArabic
          ? "الرابط ينقصه رمز الاستعادة. اطلب رابطاً جديداً."
          : "Reset token is missing. Please request a new link."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error(
        isArabic
          ? "كلمتا المرور غير متطابقتين."
          : "New passwords do not match."
      );
      return;
    }

    try {
      setSubmitting(true);
      await resetPassword({
        email: email.trim(),
        token,
        newPassword,
      });
      toast.success(
        isArabic
          ? "تم تغيير كلمة المرور بنجاح."
          : "Password has been reset successfully."
      );
      setTimeout(() => navigate("/login"), 1200);
    } catch (error) {
      toast.error(
        error.message ||
          (isArabic
            ? "تعذر تغيير كلمة المرور."
            : "Unable to reset password.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main
      className="reset-password-page position-relative overflow-hidden"
      dir={isArabic ? "rtl" : "ltr"}
      lang={language}
    >
      <Toaster position={isArabic ? "top-left" : "top-right"} />

      <div className="reset-password-background position-absolute top-0 start-0 w-100 h-100" />

      <div className="reset-password-overlay position-absolute top-0 start-0 w-100 h-100" />

      <div className="reset-password-language position-absolute">
        <LanguageSwitcher />
      </div>

      <section className="reset-password-content position-relative z-2 d-flex justify-content-center align-items-center">
        <div className="reset-password-card">
          <div className="reset-password-brand">
            <BookOpen size={20} strokeWidth={2} />
            <span>CampusOne</span>
          </div>

          <div className="reset-password-icon">
            <KeyRound size={22} strokeWidth={2.25} />
          </div>

          <div className="reset-password-heading text-center">
            <h1>
              {isArabic ? "إعادة تعيين كلمة المرور" : "Reset Password"}
            </h1>

            <p>
              {isArabic
                ? "أدخل كلمة المرور الجديدة لحسابك الجامعي."
                : "Enter a new password for your CampusOne account."}
            </p>
          </div>

          {!token && (
            <div className="reset-password-warning">
              {isArabic
                ? "رمز الاستعادة غير موجود في الرابط. ارجع إلى نسيت كلمة المرور لطلب رابط جديد."
                : "Missing reset token in URL. Go back to Forgot Password to request a new link."}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="reset-password-field">
              <label htmlFor="reset-email">
                {isArabic ? "البريد الجامعي" : "University Email"}
              </label>
              <div className="reset-password-input-wrapper">
                <Lock size={17} strokeWidth={1.8} />
                <input
                  id="reset-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={
                    isArabic ? "البريد الإلكتروني الجامعي" : "University email"
                  }
                  required
                />
              </div>
            </div>

            <div className="reset-password-field">
              <label htmlFor="reset-new-password">
                {isArabic ? "كلمة المرور الجديدة" : "New Password"}
              </label>
              <div className="reset-password-input-wrapper">
                <Lock size={17} strokeWidth={1.8} />
                <input
                  id="reset-new-password"
                  type="password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder={
                    isArabic ? "أدخل كلمة المرور الجديدة" : "Enter new password"
                  }
                  required
                />
              </div>
            </div>

            <div className="reset-password-field">
              <label htmlFor="reset-confirm-password">
                {isArabic ? "تأكيد كلمة المرور الجديدة" : "Confirm New Password"}
              </label>
              <div className="reset-password-input-wrapper">
                <Lock size={17} strokeWidth={1.8} />
                <input
                  id="reset-confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder={
                    isArabic
                      ? "أكد كلمة المرور الجديدة"
                      : "Confirm new password"
                  }
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="reset-submit-button"
              disabled={submitting}
            >
              {submitting
                ? isArabic
                  ? "جاري التغيير..."
                  : "Resetting..."
                : isArabic
                ? "تغيير كلمة المرور"
                : "Reset Password"}
            </button>
          </form>

          <button
            type="button"
            className="back-to-login"
            onClick={() => navigate("/login")}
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

export default ResetPassword;
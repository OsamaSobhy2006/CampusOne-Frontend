import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router";
import {
  BookOpen,
  FileText,
  ArrowLeft,
  X,
  CheckCircle,
  AlertCircle,
  RotateCcw,
  AlertTriangle,
  CalendarDays,
} from "lucide-react";

import { useLanguage } from "../../context/LanguageContext";
import { hasAnyRole } from "../../utils/authRoles";
import "./BookDetails.css";

const API_ORIGIN = import.meta.env.VITE_API_BASE_URL;
const API_URL = API_ORIGIN;

const MIN_DURATION_DAYS = 1;
const MAX_DURATION_DAYS = 30;

const authenticatedFetch = async (endpoint, options = {}) => {
  const token = localStorage.getItem("accessToken");

  const headers = {
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  return fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });
};

const translations = {
  en: {
    loading: "Loading book details...",
    notFound: "Book not found.",
    back: "Back to Library",
    close: "Close",
    closeMessage: "Close message",
    loadError: "Unable to load book details.",
    fetchError: "Failed to load book details.",
    checkingPayment: "Checking your payment status...",
    paymentSuccess: "Your fine has been paid successfully",
    paymentPending: "Payment is not confirmed yet. Please check again.",
    verifyError: "Unable to verify payment.",
    paymentCancelled: "Payment was cancelled.",
    borrowUnavailable: "Book is not available for borrowing.",
    borrowSuccess: (days) =>
      `Book borrowed successfully for ${days} ${days === 1 ? "day" : "days"}`,
    borrowError: "An error occurred while borrowing.",
    invalidDuration: `Please enter a valid number of days between ${MIN_DURATION_DAYS} and ${MAX_DURATION_DAYS}.`,
    borrowModalTitle: "Borrow Duration",
    borrowModalQuestion: "How many days would you like to borrow",
    durationLabel: "Duration (in days)",
    durationHint: `Enter between ${MIN_DURATION_DAYS} and ${MAX_DURATION_DAYS} days.`,
    confirmBorrow: "Confirm Borrow",
    borrowRequestNotFound: "Borrow request not found.",
    returnUnavailable: "Unable to return this book.",
    returnSuccess: "Book returned successfully",
    returnError: "An error occurred while returning the book.",
    alreadyPaid: "This fine has already been paid.",
    paymentSessionError: "Unable to create payment session.",
    checkoutMissing: "Checkout URL was not returned.",
    paymentFailed: "Payment failed.",
    currentlyBorrowed: "Currently Borrowed",
    available: "Available for Borrowing",
    digitalHardcopy: "Digital & Hardcopy",
    description: "Description",
    noDescription: "No description available for this book.",
    author: "Author",
    borrowDate: "Borrow Date",
    dueDate: "Due Date",
    returnDate: "Return Date",
    borrowStatus: "Borrow Status",
    finePayment: "Fine Payment",
    paid: "Paid",
    unpaid: "Unpaid",
    finePaid: "Fine Paid Successfully:",
    outstandingFine: "Outstanding fine:",
    redirecting: "Redirecting to Stripe...",
    payFine: "Pay Fine with Stripe",
    borrowed: "Currently Borrowed",
    borrowing: "Borrowing...",
    borrowBook: "Borrow Book",
    returning: "Returning...",
    returnBook: "Return Book",
    readOnline: "Read Online (PDF)",
    returnTitle: "Return This Book?",
    returnQuestion: "Are you sure you want to return",
    returnWarning:
      "Returning the book will make it available to other students. Any unpaid fine will remain due.",
    cancel: "Cancel",
    yesReturn: "Yes, Return",
    noPdf: "No PDF file is available for this book.",
    closePdf: "Close PDF reader",
    statusBorrowed: "Borrowed",
    statusOverdue: "Overdue",
    statusReturned: "Returned",
  },

  ar: {
    loading: "جاري تحميل تفاصيل الكتاب...",
    notFound: "الكتاب غير موجود.",
    back: "العودة إلى المكتبة",
    close: "إغلاق",
    closeMessage: "إغلاق الرسالة",
    loadError: "تعذر تحميل تفاصيل الكتاب.",
    fetchError: "فشل تحميل تفاصيل الكتاب.",
    checkingPayment: "جاري التحقق من حالة الدفع...",
    paymentSuccess: "تم دفع الغرامة بنجاح",
    paymentPending: "لم يتم تأكيد الدفع بعد. يرجى المحاولة مرة أخرى.",
    verifyError: "تعذر التحقق من الدفع.",
    paymentCancelled: "تم إلغاء عملية الدفع.",
    borrowUnavailable: "الكتاب غير متاح للاستعارة.",
    borrowSuccess: (days) =>
      days === 1
        ? "تمت استعارة الكتاب بنجاح لمدة يوم واحد"
        : days === 2
        ? "تمت استعارة الكتاب بنجاح لمدة يومين"
        : `تمت استعارة الكتاب بنجاح لمدة ${days} أيام`,
    borrowError: "حدث خطأ أثناء استعارة الكتاب.",
    invalidDuration: `من فضلك أدخل عدد أيام صحيح بين ${MIN_DURATION_DAYS} و ${MAX_DURATION_DAYS} يومًا.`,
    borrowModalTitle: "مدة الاستعارة",
    borrowModalQuestion: "كم يومًا تريد استعارة",
    durationLabel: "المدة (بالأيام)",
    durationHint: `أدخل رقمًا من ${MIN_DURATION_DAYS} إلى ${MAX_DURATION_DAYS} يومًا.`,
    confirmBorrow: "تأكيد الاستعارة",
    borrowRequestNotFound: "طلب الاستعارة غير موجود.",
    returnUnavailable: "تعذر إرجاع هذا الكتاب.",
    returnSuccess: "تم إرجاع الكتاب بنجاح",
    returnError: "حدث خطأ أثناء إرجاع الكتاب.",
    alreadyPaid: "تم دفع هذه الغرامة بالفعل.",
    paymentSessionError: "تعذر إنشاء جلسة الدفع.",
    checkoutMissing: "لم يتم استلام رابط الدفع.",
    paymentFailed: "فشلت عملية الدفع.",
    currentlyBorrowed: "مستعار حاليًا",
    available: "متاح للاستعارة",
    digitalHardcopy: "نسخة رقمية وورقية",
    description: "الوصف",
    noDescription: "لا يوجد وصف متاح لهذا الكتاب.",
    author: "المؤلف",
    borrowDate: "تاريخ الاستعارة",
    dueDate: "تاريخ الاستحقاق",
    returnDate: "تاريخ الإرجاع",
    borrowStatus: "حالة الاستعارة",
    finePayment: "حالة دفع الغرامة",
    paid: "مدفوعة",
    unpaid: "غير مدفوعة",
    finePaid: "تم دفع الغرامة بنجاح:",
    outstandingFine: "الغرامة المستحقة:",
    redirecting: "جاري تحويلك إلى Stripe...",
    payFine: "ادفع الغرامة عبر Stripe",
    borrowed: "مستعار حاليًا",
    borrowing: "جاري الاستعارة...",
    borrowBook: "استعارة الكتاب",
    returning: "جاري الإرجاع...",
    returnBook: "إرجاع الكتاب",
    readOnline: "قراءة أونلاين (PDF)",
    returnTitle: "إرجاع هذا الكتاب؟",
    returnQuestion: "هل أنت متأكد أنك تريد إرجاع",
    returnWarning:
      "بإرجاع الكتاب سيصبح متاحًا للطلاب الآخرين. ستظل أي غرامة غير مدفوعة مستحقة.",
    cancel: "إلغاء",
    yesReturn: "نعم، إرجاع الكتاب",
    noPdf: "لا يوجد ملف PDF متاح لهذا الكتاب.",
    closePdf: "إغلاق قارئ PDF",
    statusBorrowed: "مستعار",
    statusOverdue: "متأخر",
    statusReturned: "تم إرجاعه",
  },
};

const BookDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { language } = useLanguage();

  const t = translations[language] || translations.en;
  const isArabic = language === "ar";

  // Check current user's role
  const isAdminUser = hasAnyRole(["Admin"]);

  const [book, setBook] = useState(null);
  const [borrowStatus, setBorrowStatus] = useState(null);

  const [loading, setLoading] = useState(true);
  const [borrowing, setBorrowing] = useState(false);
  const [returning, setReturning] = useState(false);
  const [payingFine, setPayingFine] = useState(false);

  const [showPdf, setShowPdf] = useState(false);
  const [showBorrowModal, setShowBorrowModal] = useState(false);
  const [durationDays, setDurationDays] = useState("");
  const [durationError, setDurationError] = useState("");
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [message, setMessage] = useState(null);

  // Fetch book details and current user's borrow status
  const fetchBookDetails = useCallback(async () => {
    try {
      setLoading(true);

      const [bookResponse, statusResponse] = await Promise.all([
        authenticatedFetch(`/Books/${id}`),
        authenticatedFetch(`/Borrow/status/${id}`),
      ]);

      if (!bookResponse.ok) {
        throw new Error(t.fetchError);
      }

      const bookData = await bookResponse.json();
      setBook(bookData);

      if (statusResponse.ok) {
        const statusData = await statusResponse.json();
        setBorrowStatus(statusData);
      } else {
        setBorrowStatus(null);
      }
    } catch (error) {
      console.error("Error loading book details:", error);

      setMessage({
        type: "error",
        text: t.loadError,
      });
    } finally {
      setLoading(false);
    }
  }, [id, t.fetchError, t.loadError]);

  useEffect(() => {
    fetchBookDetails();
  }, [fetchBookDetails]);

  // Verify payment after returning from Stripe
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paymentResult = params.get("payment");

    if (!paymentResult) return;

    let cancelled = false;

    const verifyPayment = async () => {
      try {
        if (paymentResult === "success") {
          setMessage({
            type: "success",
            text: t.checkingPayment,
          });

          let paymentConfirmed = false;

          for (let attempt = 0; attempt < 5; attempt++) {
            if (cancelled) return;

            const response = await authenticatedFetch(
              `/Borrow/status/${id}`
            );

            if (!response.ok) {
              throw new Error(t.verifyError);
            }

            const data = await response.json();

            if (cancelled) return;

            setBorrowStatus(data);

            if (data.isFinePaid) {
              paymentConfirmed = true;
              break;
            }

            if (attempt < 4) {
              await new Promise((resolve) => setTimeout(resolve, 2000));
            }
          }

          if (!cancelled) {
            setMessage({
              type: paymentConfirmed ? "success" : "error",
              text: paymentConfirmed
                ? t.paymentSuccess
                : t.paymentPending,
            });
          }
        } else if (paymentResult === "cancelled") {
          setMessage({
            type: "error",
            text: t.paymentCancelled,
          });
        }
      } catch (error) {
        if (!cancelled) {
          setMessage({
            type: "error",
            text: error.message || t.verifyError,
          });
        }
      } finally {
        if (!cancelled) {
          window.history.replaceState(
            {},
            document.title,
            window.location.pathname
          );
        }
      }
    };

    verifyPayment();

    return () => {
      cancelled = true;
    };
  }, [id, language]);

  // Open borrow modal so student can set duration
  const handleOpenBorrowModal = () => {
    setDurationDays("");
    setDurationError("");
    setShowBorrowModal(true);
  };

  // Borrow book with student-entered durationDays
  const handleConfirmBorrow = async (e) => {
    e.preventDefault();

    const parsedDays = Number(durationDays);

    if (
      !Number.isInteger(parsedDays) ||
      parsedDays < MIN_DURATION_DAYS ||
      parsedDays > MAX_DURATION_DAYS
    ) {
      setDurationError(t.invalidDuration);
      return;
    }

    try {
      setDurationError("");
      setBorrowing(true);
      setMessage(null);

      const response = await authenticatedFetch(
        `/Borrow/request/${id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            durationDays: parsedDays,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.title || t.borrowUnavailable
        );
      }

      setShowBorrowModal(false);
      await fetchBookDetails();

      const actualDays = data.durationDays ?? parsedDays;

      setMessage({
        type: "success",
        text: data.message || t.borrowSuccess(actualDays),
      });
    } catch (error) {
      setDurationError(error.message || t.borrowError);
      setMessage({
        type: "error",
        text: error.message || t.borrowError,
      });
    } finally {
      setBorrowing(false);
    }
  };

  // Open return confirmation
  const handleReturnBook = () => {
    setShowReturnModal(true);
  };

  // Confirm and return book
  const confirmReturnBook = async () => {
    try {
      if (!borrowStatus?.id) {
        throw new Error(t.borrowRequestNotFound);
      }

      setReturning(true);
      setMessage(null);

      const response = await authenticatedFetch(
        `/Borrow/return/${borrowStatus.id}`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.title || t.returnUnavailable
        );
      }

      setShowReturnModal(false);

      await fetchBookDetails();

      setMessage({
        type: "success",
        text: t.returnSuccess,
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || t.returnError,
      });
    } finally {
      setReturning(false);
    }
  };

  // Pay fine with Stripe
  const handlePayFine = async () => {
    try {
      if (!borrowStatus?.id) {
        throw new Error(t.borrowRequestNotFound);
      }

      if (isFinePaid) {
        throw new Error(t.alreadyPaid);
      }

      setPayingFine(true);
      setMessage(null);

      const response = await authenticatedFetch(
        `/Borrow/create-checkout-session/${borrowStatus.id}`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.title || t.paymentSessionError
        );
      }

      if (!data.checkoutUrl) {
        throw new Error(t.checkoutMissing);
      }

      window.location.href = data.checkoutUrl;
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || t.paymentFailed,
      });

      setPayingFine(false);
    }
  };

  // PDF URL
  const rawPdfUrl = book?.fileUrl;

  const pdfUrl = rawPdfUrl
    ? rawPdfUrl.startsWith("http")
      ? rawPdfUrl
      : `${API_ORIGIN}${rawPdfUrl.startsWith("/") ? "" : "/"}${rawPdfUrl}`
    : null;

  const handleReadOnline = () => {
    setShowPdf(true);
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        {t.loading}
      </div>
    );
  }

  if (!book) {
    return (
      <div className="loading-spinner">
        {t.notFound}

        <button onClick={() => navigate("/library")}>
          {t.back}
        </button>
      </div>
    );
  }

  // Global book availability: visible to every user
  const isBookAvailable = book.isAvailable === true;

  // Current user's personal borrow status
  const isBorrowedByCurrentUser =
    borrowStatus?.isBorrowed === true;

  // Only the borrower can return the book
  const canReturnBook =
    isBorrowedByCurrentUser &&
    borrowStatus?.status !== "Returned";

  const fineAmount = Number(borrowStatus?.fineAmount || 0);
  const isFinePaid = borrowStatus?.isFinePaid === true;

  const borrowDate = borrowStatus?.borrowDate
    ? new Date(borrowStatus.borrowDate).toLocaleDateString(
        isArabic ? "ar-EG" : "en-US"
      )
    : null;

  const dueDate = borrowStatus?.dueDate
    ? new Date(borrowStatus.dueDate).toLocaleDateString(
        isArabic ? "ar-EG" : "en-US"
      )
    : null;

  const returnDate = borrowStatus?.returnDate
    ? new Date(borrowStatus.returnDate).toLocaleDateString(
        isArabic ? "ar-EG" : "en-US"
      )
    : null;

  const translatedStatus = {
    Borrowed: t.statusBorrowed,
    Overdue: t.statusOverdue,
    Returned: t.statusReturned,
  };

  return (
    <div className="book-details-container">

      {/* Back Button */}
      <button
        className="back-btn"
        onClick={() => navigate("/library")}
      >
        <ArrowLeft
          size={18}
          style={{
            transform: isArabic ? "scaleX(-1)" : "none",
          }}
        />
        {t.back}
      </button>

      {/* Notification */}
      {message && (
        <div className={`book-message book-message--${message.type}`}>
          {message.type === "success" ? (
            <CheckCircle size={20} />
          ) : (
            <AlertCircle size={20} />
          )}

          <span>{message.text}</span>

          <button
            onClick={() => setMessage(null)}
            aria-label={t.closeMessage}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Book Details */}
      <div className="book-details-card">

        {/* Book Cover */}
        <div
          className={`book-cover-lg book-cover--${book.cover || "navy"}`}
        >
          <BookOpen size={55} strokeWidth={1.5} />
          <h2>{book.title}</h2>
        </div>

        {/* Book Information */}
        <div className="book-info">

          <div>
            <h1 className="book-title-main">
              {book.title}
            </h1>

            <p className="book-author-main">
              {t.author}: {book.author}
            </p>
          </div>

          {/* Global Availability */}
          <div className="book-tags">
            <span
              className={`tag ${
                isBookAvailable
                  ? "tag-available"
                  : "tag-unavailable"
              }`}
            >
              {isBookAvailable
                ? t.available
                : t.currentlyBorrowed}
            </span>

            <span className="tag tag-type">
              {t.digitalHardcopy}
            </span>
          </div>

          {/* Description */}
          <div className="book-description">
            <h3>{t.description}</h3>

            <p>
              {book.description || t.noDescription}
            </p>
          </div>

          {/* Personal Borrow Information */}
          {borrowStatus?.id && (
            <div className="borrow-info">
              {borrowDate && (
                <p>
                  {t.borrowDate}: {borrowDate}
                </p>
              )}

              {dueDate && (
                <p>
                  {t.dueDate}: {dueDate}
                </p>
              )}

              {returnDate && (
                <p>
                  {t.returnDate}: {returnDate}
                </p>
              )}

              <p>
                {t.borrowStatus}:{" "}
                {translatedStatus[borrowStatus.status] ||
                  borrowStatus.status}
              </p>

              {fineAmount > 0 && (
                <p>
                  {t.finePayment}: {isFinePaid ? t.paid : t.unpaid}
                </p>
              )}
            </div>
          )}

          {/* Fine */}
          {borrowStatus?.id && fineAmount > 0 && (
            <div className="fine-warning-box">
              {isFinePaid ? (
                <>
                  <CheckCircle size={20} color="green" />

                  <span>
                    {t.finePaid}{" "}
                    <strong>{fineAmount.toFixed(2)} EGP</strong>
                  </span>
                </>
              ) : (
                <>
                  <AlertCircle size={20} />

                  <span>
                    {t.outstandingFine}{" "}
                    <strong>{fineAmount.toFixed(2)} EGP</strong>
                  </span>

                  <button
                    className="pay-stripe-btn"
                    onClick={handlePayFine}
                    disabled={payingFine}
                  >
                    {payingFine
                      ? t.redirecting
                      : t.payFine}
                  </button>
                </>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="book-actions">

            {/* Borrow button: hidden for Admin */}
            {!isAdminUser && (
              <button
                className="btn-borrow"
                onClick={handleOpenBorrowModal}
                disabled={borrowing || !isBookAvailable}
              >
                <BookOpen size={18} />

                {!isBookAvailable
                  ? t.borrowed
                  : borrowing
                  ? t.borrowing
                  : t.borrowBook}
              </button>
            )}

            {/* Return button: hidden for Admin */}
            {!isAdminUser && canReturnBook && (
              <button
                className="btn-borrow"
                onClick={handleReturnBook}
                disabled={returning}
              >
                <RotateCcw size={18} />

                {returning
                  ? t.returning
                  : t.returnBook}
              </button>
            )}

            {/* Read PDF: visible for everyone */}
            <button
              className="btn-read"
              onClick={handleReadOnline}
              disabled={!pdfUrl}
            >
              <FileText size={18} />
              {t.readOnline}
            </button>

          </div>
        </div>
      </div>

      {/* Borrow Duration Pop-up Modal */}
      {showBorrowModal && (
        <div
          onClick={() => {
            if (!borrowing) setShowBorrowModal(false);
          }}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(8, 20, 38, 0.65)",
            backdropFilter: "blur(5px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            zIndex: 9999,
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="borrow-modal-title"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#ffffff",
              width: "100%",
              maxWidth: "440px",
              borderRadius: "20px",
              padding: "32px",
              position: "relative",
              textAlign: "center",
              boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
              animation: "returnModalAppear 0.25s ease",
            }}
          >
            <button
              type="button"
              onClick={() => setShowBorrowModal(false)}
              disabled={borrowing}
              aria-label={t.close}
              style={{
                position: "absolute",
                top: "16px",
                right: isArabic ? "auto" : "16px",
                left: isArabic ? "16px" : "auto",
                border: "none",
                background: "#f1f5f9",
                width: "34px",
                height: "34px",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: "#475569",
              }}
            >
              <X size={18} />
            </button>

            <div
              style={{
                width: "72px",
                height: "72px",
                borderRadius: "50%",
                background: "#eef2ff",
                color: "#4f46e5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 20px",
              }}
            >
              <CalendarDays size={32} />
            </div>

            <h2
              id="borrow-modal-title"
              style={{
                color: "#172554",
                fontSize: "23px",
                fontWeight: 700,
                marginBottom: "10px",
              }}
            >
              {t.borrowModalTitle}
            </h2>

            <p
              style={{
                color: "#64748b",
                fontSize: "15px",
                lineHeight: 1.7,
                marginBottom: "20px",
              }}
            >
              {t.borrowModalQuestion}{" "}
              <strong style={{ color: "#334155" }}>
                {book.title}
              </strong>
              {isArabic ? "؟" : "?"}
            </p>

            <form onSubmit={handleConfirmBorrow}>
              <div
                style={{
                  textAlign: isArabic ? "right" : "left",
                  marginBottom: "18px",
                }}
              >
                <label
                  htmlFor="borrow-duration-input"
                  style={{
                    display: "block",
                    color: "#1e293b",
                    fontSize: "14px",
                    fontWeight: 600,
                    marginBottom: "8px",
                  }}
                >
                  {t.durationLabel} *
                </label>

                <input
                  id="borrow-duration-input"
                  type="number"
                  min={MIN_DURATION_DAYS}
                  max={MAX_DURATION_DAYS}
                  step={1}
                  value={durationDays}
                  onChange={(e) => {
                    setDurationDays(e.target.value);
                    if (durationError) setDurationError("");
                  }}
                  placeholder={isArabic ? "مثال: 5" : "e.g. 5"}
                  required
                  autoFocus
                  style={{
                    width: "100%",
                    padding: "12px 14px",
                    border: `1px solid ${durationError ? "#ef4444" : "#cbd5e1"}`,
                    borderRadius: "10px",
                    fontSize: "15px",
                    color: "#0f172a",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />

                <small
                  style={{
                    display: "block",
                    marginTop: "6px",
                    color: durationError ? "#dc2626" : "#64748b",
                    fontSize: "12.5px",
                  }}
                >
                  {durationError || t.durationHint}
                </small>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "12px",
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowBorrowModal(false)}
                  disabled={borrowing}
                  style={{
                    flex: 1,
                    padding: "13px",
                    border: "1px solid #e2e8f0",
                    borderRadius: "10px",
                    background: "#ffffff",
                    color: "#475569",
                    fontWeight: 600,
                    cursor: borrowing ? "not-allowed" : "pointer",
                  }}
                >
                  {t.cancel}
                </button>

                <button
                  type="submit"
                  disabled={borrowing}
                  style={{
                    flex: 1,
                    padding: "13px",
                    border: "none",
                    borderRadius: "10px",
                    background: "#4f46e5",
                    color: "#ffffff",
                    fontWeight: 600,
                    cursor: borrowing ? "not-allowed" : "pointer",
                    opacity: borrowing ? 0.7 : 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                  }}
                >
                  <BookOpen size={17} />

                  {borrowing
                    ? t.borrowing
                    : t.confirmBorrow}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Return Confirmation Modal */}
      {showReturnModal && (
        <div
          onClick={() => {
            if (!returning) setShowReturnModal(false);
          }}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(8, 20, 38, 0.65)",
            backdropFilter: "blur(5px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            zIndex: 9999,
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="return-modal-title"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#ffffff",
              width: "100%",
              maxWidth: "440px",
              borderRadius: "20px",
              padding: "32px",
              position: "relative",
              textAlign: "center",
              boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
              animation: "returnModalAppear 0.25s ease",
            }}
          >
            <button
              onClick={() => setShowReturnModal(false)}
              disabled={returning}
              aria-label={t.close}
              style={{
                position: "absolute",
                top: "16px",
                right: "16px",
                border: "none",
                background: "#f1f5f9",
                width: "34px",
                height: "34px",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: "#475569",
              }}
            >
              <X size={18} />
            </button>

            <div
              style={{
                width: "72px",
                height: "72px",
                borderRadius: "50%",
                background: "#eef2ff",
                color: "#4f46e5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 20px",
              }}
            >
              <RotateCcw size={32} />
            </div>

            <h2
              id="return-modal-title"
              style={{
                color: "#172554",
                fontSize: "23px",
                fontWeight: 700,
                marginBottom: "12px",
              }}
            >
              {t.returnTitle}
            </h2>

            <p
              style={{
                color: "#64748b",
                fontSize: "15px",
                lineHeight: 1.7,
                marginBottom: "12px",
              }}
            >
              {t.returnQuestion}{" "}
              <strong style={{ color: "#334155" }}>
                {book.title}
              </strong>
              ؟
            </p>

            <div
              style={{
                background: "#fffbeb",
                border: "1px solid #fde68a",
                borderRadius: "10px",
                padding: "12px",
                display: "flex",
                alignItems: "center",
                gap: "9px",
                textAlign: isArabic ? "right" : "left",
                marginBottom: "24px",
                color: "#92400e",
                fontSize: "13px",
              }}
            >
              <AlertTriangle size={19} />
              {t.returnWarning}
            </div>

            <div
              style={{
                display: "flex",
                gap: "12px",
              }}
            >
              <button
                onClick={() => setShowReturnModal(false)}
                disabled={returning}
                style={{
                  flex: 1,
                  padding: "13px",
                  border: "1px solid #e2e8f0",
                  borderRadius: "10px",
                  background: "#ffffff",
                  color: "#475569",
                  fontWeight: 600,
                  cursor: returning ? "not-allowed" : "pointer",
                }}
              >
                {t.cancel}
              </button>

              <button
                onClick={confirmReturnBook}
                disabled={returning}
                style={{
                  flex: 1,
                  padding: "13px",
                  border: "none",
                  borderRadius: "10px",
                  background: "#4f46e5",
                  color: "#ffffff",
                  fontWeight: 600,
                  cursor: returning ? "not-allowed" : "pointer",
                  opacity: returning ? 0.7 : 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                }}
              >
                <RotateCcw size={17} />

                {returning
                  ? t.returning
                  : t.yesReturn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PDF Reader */}
      {showPdf && (
        <div className="pdf-reader">
          <div className="pdf-reader-header">
            <div>
              <FileText size={20} />
              <h3>{book.title}</h3>
            </div>

            <button
              onClick={() => setShowPdf(false)}
              aria-label={t.closePdf}
            >
              <X size={22} />
              {t.close}
            </button>
          </div>

          {pdfUrl ? (
            <iframe
              src={pdfUrl}
              title={book.title}
              width="100%"
              height="750"
              style={{ border: "none" }}
            />
          ) : (
            <p>{t.noPdf}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default BookDetails;
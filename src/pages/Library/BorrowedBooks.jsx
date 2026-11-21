
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Clock,
  RotateCcw,
  CreditCard,
  RefreshCw,
  Library,
  AlertCircle,
  CheckCircle2,
  BookMarked,
  X,
  AlertTriangle,
} from "lucide-react";

import { useLanguage } from "../../context/LanguageContext";
import "./BorrowedBooks.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const API_URL = `${API_BASE_URL}/Borrow`;

// Authorization Headers
function getAuthHeaders() {
  const token = localStorage.getItem("accessToken");

  if (!token) {
    throw new Error("User is not authenticated. Please login first.");
  }

  return {
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
  };
}

const translate = (language, en, ar) =>
  language === "ar" ? ar : en;

function formatDate(date, language) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString(
    language === "ar" ? "ar-EG" : "en-US",
    {
      year: "numeric",
      month: "short",
      day: "numeric",
    }
  );
}

function getStatusClass(status) {
  switch (status) {
    case "Borrowed":
      return "borrowed";
    case "Overdue":
      return "overdue";
    case "Returned":
      return "returned";
    default:
      return "default";
  }
}

function getStatusText(status, language) {
  const statuses = {
    Borrowed: ["Borrowed", "مستعار"],
    Overdue: ["Overdue", "متأخر"],
    Returned: ["Returned", "تم الإرجاع"],
  };

  const value = statuses[status];

  return value
    ? translate(language, value[0], value[1])
    : status;
}

// Borrowed Book Card
function BorrowedBookCard({
  book,
  onReturn,
  onPayFine,
  busy,
  language,
}) {
  const isReturned = book.status === "Returned";
  const hasFine = Number(book.fineAmount) > 0;
  const canPayFine = hasFine && !book.isFinePaid;

  return (
    <article className="borrowed-book-card">
      <div
        className={`borrowed-book-cover borrowed-book-cover--${book.cover || "navy"}`}
      >
        <BookOpen size={38} strokeWidth={1.6} />
        <span>{book.title}</span>
      </div>

      <div className="borrowed-book-content">
        <div className="borrowed-book-heading">
          <div>
            <h3>{book.title}</h3>

            <p className="borrowed-book-author">
              {translate(language, "By", "بواسطة")} {book.author}
            </p>
          </div>

          <span
            className={`borrowed-status borrowed-status--${getStatusClass(book.status)}`}
          >
            {getStatusText(book.status, language)}
          </span>
        </div>

        {book.description && (
          <p className="borrowed-book-description">
            {book.description}
          </p>
        )}

        <div className="borrowed-book-dates">
          <div className="borrowed-date-item">
            <CalendarDays size={17} />

            <div>
              <span>
                {translate(language, "Borrowed on", "تاريخ الاستعارة")}
              </span>

              <strong>
                {formatDate(book.borrowDate, language)}
              </strong>
            </div>
          </div>

          <div className="borrowed-date-item">
            <Clock size={17} />

            <div>
              <span>
                {translate(language, "Due date", "تاريخ التسليم")}
              </span>

              <strong>
                {formatDate(book.dueDate, language)}
              </strong>
            </div>
          </div>

          {isReturned && (
            <div className="borrowed-date-item">
              <RotateCcw size={17} />

              <div>
                <span>
                  {translate(language, "Returned on", "تاريخ الإرجاع")}
                </span>

                <strong>
                  {formatDate(book.returnDate, language)}
                </strong>
              </div>
            </div>
          )}
        </div>

        {hasFine ? (
          <div className="borrowed-fine">
            <div>
              <strong>
                {translate(language, "Late return fine", "غرامة التأخير")}
              </strong>

              <span>
                {book.isFinePaid
                  ? translate(language, "Payment completed", "تم الدفع")
                  : translate(language, "Payment required", "مطلوب الدفع")}
              </span>
            </div>

            <strong className="borrowed-fine-amount">
              {Number(book.fineAmount).toFixed(2)} EGP
            </strong>
          </div>
        ) : (
          <div className="borrowed-no-fine">
            <CheckCircle2 size={16} />

            {translate(
              language,
              "No outstanding fine",
              "لا توجد غرامات مستحقة"
            )}
          </div>
        )}

        {book.isFinePaid && book.paidAt && (
          <p className="borrowed-paid-date">
            {translate(language, "Paid on", "تم الدفع بتاريخ")}{" "}
            {formatDate(book.paidAt, language)}
          </p>
        )}

        <div className="borrowed-book-actions">
          <button
            type="button"
            className="borrowed-details-btn"
            onClick={() => onReturn(book)}
            disabled={isReturned || busy}
          >
            <RotateCcw size={17} />

            {isReturned
              ? translate(language, "Returned", "تم الإرجاع")
              : translate(language, "Return Book", "إرجاع الكتاب")}
          </button>

          {canPayFine && (
            <button
              type="button"
              className="borrowed-pay-btn"
              onClick={() => onPayFine(book)}
              disabled={busy}
            >
              <CreditCard size={17} />

              {translate(language, "Pay Fine", "دفع الغرامة")}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

// Main Borrowed Books Page
export default function BorrowedBooks() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const isArabic = language === "ar";

  const [books, setBooks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState("");

  const [selectedBook, setSelectedBook] = useState(null);
  const [returning, setReturning] = useState(false);

  // Fetch Borrowed Books
  const fetchBorrowedBooks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/my-borrowed-books`,
        {
          method: "GET",
          headers: getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(
          translate(
            language,
            `Could not load your borrowed books. Status: ${response.status}`,
            `تعذر تحميل الكتب المستعارة. كود الخطأ: ${response.status}`
          )
        );
      }

      const data = await response.json();

      setBooks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error loading borrowed books:", err);

      setError(
        err.message ||
          translate(language, "Something went wrong.", "حدث خطأ ما.")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBorrowedBooks();
  }, []);

  // Filter Books
  const activeBooks = books.filter(
    (book) =>
      book.status === "Borrowed" ||
      book.status === "Overdue"
  );

  const returnedBooks = books.filter(
    (book) => book.status === "Returned"
  );

  const displayedBooks =
    filter === "active"
      ? activeBooks
      : filter === "returned"
        ? returnedBooks
        : books;

  // Calculate Unpaid Fines
  const unpaidFines = books
    .filter((book) => !book.isFinePaid)
    .reduce(
      (total, book) =>
        total + Number(book.fineAmount || 0),
      0
    );

  // Open Return Confirmation
  const handleReturn = (book) => {
    setSelectedBook(book);
  };

  // Confirm Return
  const confirmReturn = async () => {
    if (!selectedBook) return;

    try {
      setReturning(true);
      setBusyId(selectedBook.borrowRequestId);
      setMessage("");
      setError("");

      const response = await fetch(
        `${API_URL}/return/${selectedBook.borrowRequestId}`,
        {
          method: "POST",
          headers: getAuthHeaders(),
        }
      );

      const responseText = await response.text();

      if (!response.ok) {
        throw new Error(
          responseText ||
            translate(
              language,
              "Could not return this book.",
              "تعذر إرجاع الكتاب."
            )
        );
      }

      setSelectedBook(null);

      setMessage(
        translate(
          language,
          "Book returned successfully.",
          "تم إرجاع الكتاب بنجاح."
        )
      );

      await fetchBorrowedBooks();
    } catch (err) {
      setError(
        err.message ||
          translate(
            language,
            "Could not return this book.",
            "تعذر إرجاع الكتاب."
          )
      );
    } finally {
      setReturning(false);
      setBusyId(null);
    }
  };

  // Pay Fine
  const handlePayFine = async (book) => {
    try {
      setBusyId(book.borrowRequestId);
      setMessage("");
      setError("");

      const response = await fetch(
        `${API_URL}/create-checkout-session/${book.borrowRequestId}`,
        {
          method: "POST",
          headers: getAuthHeaders(),
        }
      );

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            data?.title ||
            translate(
              language,
              `Could not start fine payment. Status: ${response.status}`,
              `تعذر بدء عملية دفع الغرامة. كود الخطأ: ${response.status}`
            )
        );
      }

      if (!data?.checkoutUrl) {
        throw new Error(
          translate(
            language,
            "Payment link was not returned by the server.",
            "لم يتم استلام رابط الدفع من الخادم."
          )
        );
      }

      window.location.href = data.checkoutUrl;
    } catch (err) {
      setError(
        err.message ||
          translate(
            language,
            "Could not start fine payment.",
            "تعذر بدء عملية دفع الغرامة."
          )
      );

      setBusyId(null);
    }
  };

  return (
    <main
      className="borrowed-page"
      dir={isArabic ? "rtl" : "ltr"}
    >
      <header className="borrowed-page-header">
        <button
          type="button"
          className="borrowed-back-btn"
          onClick={() => navigate("/library")}
        >
          <ArrowLeft
            size={18}
            style={{
              transform: isArabic ? "rotate(180deg)" : "none",
            }}
          />

          {translate(language, "Back to Library", "العودة إلى المكتبة")}
        </button>

        <div className="borrowed-title-row">
          <div className="borrowed-title-icon">
            <BookMarked size={27} />
          </div>

          <div>
            <h1>
              {translate(language, "My Borrowed Books", "كتبي المستعارة")}
            </h1>

            <p>
              {translate(
                language,
                "Manage your borrowed books, returns, and late fees.",
                "تابع كتبك المستعارة وعمليات الإرجاع وغرامات التأخير."
              )}
            </p>
          </div>
        </div>
      </header>

      {/* Statistics */}
      <section className="borrowed-stats">
        <div className="borrowed-stat-card">
          <span className="borrowed-stat-icon">
            <BookOpen size={21} />
          </span>

          <div>
            <strong>{activeBooks.length}</strong>

            <span>
              {translate(
                language,
                "Currently Borrowed",
                "الكتب المستعارة حاليًا"
              )}
            </span>
          </div>
        </div>

        <div className="borrowed-stat-card">
          <span className="borrowed-stat-icon returned-icon">
            <CheckCircle2 size={21} />
          </span>

          <div>
            <strong>{returnedBooks.length}</strong>

            <span>
              {translate(
                language,
                "Returned Books",
                "الكتب التي تم إرجاعها"
              )}
            </span>
          </div>
        </div>

        <div className="borrowed-stat-card">
          <span className="borrowed-stat-icon fine-icon">
            <CreditCard size={21} />
          </span>

          <div>
            <strong>{unpaidFines.toFixed(2)} EGP</strong>

            <span>
              {translate(
                language,
                "Unpaid Fines",
                "الغرامات غير المدفوعة"
              )}
            </span>
          </div>
        </div>
      </section>

      {/* Alerts */}
      {message && (
        <div className="borrowed-alert borrowed-alert--success">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      {error && (
        <div className="borrowed-alert borrowed-alert--error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Books List */}
      <section className="borrowed-list-section">
        <div className="borrowed-list-heading">
          <div>
            <h2>
              {translate(
                language,
                "Your Library Activity",
                "نشاطك في المكتبة"
              )}
            </h2>

            <p>
              {translate(
                language,
                "View and manage your borrowing history.",
                "استعرض وتابع سجل استعاراتك."
              )}
            </p>
          </div>

          <button
            type="button"
            className="borrowed-refresh-btn"
            onClick={fetchBorrowedBooks}
            disabled={loading}
          >
            <RefreshCw size={17} />
            {translate(language, "Refresh", "تحديث")}
          </button>
        </div>

        {/* Filters */}
        <div className="borrowed-filters">
          <button
            type="button"
            className={filter === "all" ? "active" : ""}
            onClick={() => setFilter("all")}
          >
            {translate(language, "All", "الكل")} ({books.length})
          </button>

          <button
            type="button"
            className={filter === "active" ? "active" : ""}
            onClick={() => setFilter("active")}
          >
            {translate(language, "Borrowed", "مستعار")} ({activeBooks.length})
          </button>

          <button
            type="button"
            className={filter === "returned" ? "active" : ""}
            onClick={() => setFilter("returned")}
          >
            {translate(language, "Returned", "تم الإرجاع")} ({returnedBooks.length})
          </button>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="borrowed-empty-state">
            <RefreshCw
              size={30}
              className="borrowed-loading-icon"
            />

            <h3>
              {translate(
                language,
                "Loading your books...",
                "جاري تحميل كتبك..."
              )}
            </h3>

            <p>
              {translate(
                language,
                "Please wait while we get your borrowing history.",
                "من فضلك انتظر حتى يتم تحميل سجل الاستعارات."
              )}
            </p>
          </div>
        ) : error && books.length === 0 ? (
          <div className="borrowed-empty-state">
            <AlertCircle size={34} />

            <h3>
              {translate(
                language,
                "Unable to load books",
                "تعذر تحميل الكتب"
              )}
            </h3>

            <p>{error}</p>

            <button
              type="button"
              onClick={fetchBorrowedBooks}
            >
              {translate(language, "Try Again", "حاول مرة أخرى")}
            </button>
          </div>
        ) : displayedBooks.length === 0 ? (
          <div className="borrowed-empty-state">
            <Library size={36} />

            <h3>
              {filter === "active"
                ? translate(
                    language,
                    "No books currently borrowed",
                    "لا توجد كتب مستعارة حاليًا"
                  )
                : filter === "returned"
                  ? translate(
                      language,
                      "No returned books yet",
                      "لم يتم إرجاع أي كتب بعد"
                    )
                  : translate(
                      language,
                      "No borrowing history yet",
                      "لا يوجد سجل استعارات حتى الآن"
                    )}
            </h3>

            <p>
              {filter === "active"
                ? translate(
                    language,
                    "Books you borrow will appear here.",
                    "الكتب التي تستعيرها ستظهر هنا."
                  )
                : translate(
                    language,
                    "Explore the library and borrow your first book.",
                    "تصفح المكتبة واستعر كتابك الأول."
                  )}
            </p>

            <button
              type="button"
              onClick={() => navigate("/library/catalog")}
            >
              {translate(language, "Explore Library", "تصفح المكتبة")}
            </button>
          </div>
        ) : (
          <div className="borrowed-books-list">
            {displayedBooks.map((book) => (
              <BorrowedBookCard
                key={book.borrowRequestId}
                book={book}
                onReturn={handleReturn}
                onPayFine={handlePayFine}
                busy={busyId === book.borrowRequestId}
                language={language}
              />
            ))}
          </div>
        )}
      </section>

      {/* Return Confirmation Modal */}
      {selectedBook && (
        <div
          className="return-modal-overlay"
          onClick={() => !returning && setSelectedBook(null)}
        >
          <div
            className="return-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="return-modal-title"
            dir={isArabic ? "rtl" : "ltr"}
          >
            <button
              type="button"
              className="return-modal-close"
              onClick={() => setSelectedBook(null)}
              disabled={returning}
              aria-label={translate(language, "Close", "إغلاق")}
            >
              <X size={20} />
            </button>

            <div className="return-modal-icon">
              <AlertTriangle size={28} />
            </div>

            <h2 id="return-modal-title">
              {translate(
                language,
                "Return this book?",
                "هل تريد إرجاع هذا الكتاب؟"
              )}
            </h2>

            <p className="return-modal-description">
              {translate(
                language,
                "Are you sure you want to return",
                "هل أنت متأكد أنك تريد إرجاع"
              )}

              <strong> {selectedBook.title} </strong>

              {translate(
                language,
                "to the library?",
                "إلى المكتبة؟"
              )}
            </p>

            <p className="return-modal-note">
              {translate(
                language,
                "Once confirmed, this book will be marked as returned.",
                "بمجرد التأكيد، سيتم تسجيل الكتاب على أنه تم إرجاعه."
              )}
            </p>

            <div className="return-modal-actions">
              <button
                type="button"
                className="return-modal-cancel"
                onClick={() => setSelectedBook(null)}
                disabled={returning}
              >
                {translate(language, "Cancel", "إلغاء")}
              </button>

              <button
                type="button"
                className="return-modal-confirm"
                onClick={confirmReturn}
                disabled={returning}
              >
                {returning ? (
                  <>
                    <RefreshCw
                      size={17}
                      className="borrowed-loading-icon"
                    />

                    {translate(
                      language,
                      "Returning...",
                      "جاري الإرجاع..."
                    )}
                  </>
                ) : (
                  <>
                    <RotateCcw size={17} />

                    {translate(
                      language,
                      "Confirm Return",
                      "تأكيد الإرجاع"
                    )}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

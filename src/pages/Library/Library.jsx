
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router";
import {
  Search,
  BookOpen,
  Users,
  Box,
  Plus,
  Pencil,
  Trash2,
  X,
  LoaderCircle,
} from "lucide-react";

import { useLanguage } from "../../context/LanguageContext";
import { hasAnyRole } from "../../utils/authRoles";
import {
  getFeaturedBooks,
  searchBooks,
  createBook,
  updateBook,
  uploadBookPdf,
  deleteBook,
} from "../../services/libraryService";

import "./Library.css";
import HERO_IMAGE from "../../assets/library-hero-image.jpg";

const translations = {
  en: {
    library: "CampusOne Library",
    tagline: "Explore. Learn. Grow.",
    description:
      "Access books, digital resources, and study materials to support your academic journey.",
    searchPlaceholder: "Search for books, authors, or topics...",
    search: "Search",
    searchLabel: "Search the library",
    featured: "Featured Books",
    borrowRead: "Borrow / Read",
    loading: "Loading books...",
    noBooks: "No books found.",
    searchError: "Failed to search books.",
    services: "Library Services",
    borrowReturn: "Borrow & Return",
    borrowDescription: "Manage your borrowed books and returns",
    studyGroups: "Study Groups",
    studyDescription: "Connect with students and learn together",
    research: "Research Support",
    researchDescription: "Get AI-powered help with your academic research",
    addBook: "Add Book",
    editBook: "Edit Book",
    deleteBook: "Delete Book",
    title: "Book Title",
    author: "Author",
    cover: "Cover Style",
    descriptionLabel: "Description",
    pdfFile: "Upload PDF Book",
    pdfHint: "PDF only, maximum size 25 MB.",
    pdfSelected: "Selected file",
    existingPdf: "An existing PDF is available. Select another file to replace it.",
    available: "Available for borrowing",
    save: "Save Book",
    update: "Update Book",
    cancel: "Cancel",
    confirmDelete: "Are you sure you want to delete this book?",
    confirm: "Yes, Delete",
    saving: "Saving...",
    deleting: "Deleting...",
    added: "Book added successfully.",
    updated: "Book updated successfully.",
    deleted: "Book deleted successfully.",
    required: "Please enter the book title and author.",
    actionError: "Something went wrong.",
    coverNavy: "Navy",
    coverTeal: "Teal",
    coverIndigo: "Indigo",
    coverOcean: "Ocean",
    invalidPdf: "Please select a PDF file.",
    largePdf: "PDF size must not exceed 25 MB.",
    missingBookId: "Book was saved, but its ID could not be retrieved.",
  },

  ar: {
    library: "مكتبة CampusOne",
    tagline: "اكتشف. تعلم. تطور.",
    description:
      "استكشف الكتب والمصادر الرقمية والمواد التعليمية لدعم رحلتك الأكاديمية.",
    searchPlaceholder: "ابحث عن كتاب أو مؤلف أو موضوع...",
    search: "بحث",
    searchLabel: "ابحث في المكتبة",
    featured: "الكتب المميزة",
    borrowRead: "استعارة / قراءة",
    loading: "جاري تحميل الكتب...",
    noBooks: "لم يتم العثور على كتب.",
    searchError: "حدث خطأ أثناء البحث عن الكتب.",
    services: "خدمات المكتبة",
    borrowReturn: "الاستعارة والإرجاع",
    borrowDescription: "إدارة الكتب المستعارة وعمليات الإرجاع",
    studyGroups: "مجموعات الدراسة",
    studyDescription: "تواصل مع الطلاب وتعلموا معًا",
    research: "الدعم البحثي",
    researchDescription: "احصل على مساعدة بالذكاء الاصطناعي في أبحاثك",
    addBook: "إضافة كتاب",
    editBook: "تعديل الكتاب",
    deleteBook: "حذف الكتاب",
    title: "عنوان الكتاب",
    author: "المؤلف",
    cover: "لون الغلاف",
    descriptionLabel: "الوصف",
    pdfFile: "رفع ملف الكتاب PDF",
    pdfHint: "ملفات PDF فقط، بحد أقصى 25 ميجابايت.",
    pdfSelected: "الملف المختار",
    existingPdf: "يوجد ملف PDF حاليًا. اختاري ملفًا آخر لاستبداله.",
    available: "متاح للاستعارة",
    save: "حفظ الكتاب",
    update: "تحديث الكتاب",
    cancel: "إلغاء",
    confirmDelete: "هل أنت متأكد من حذف هذا الكتاب؟",
    confirm: "نعم، احذف",
    saving: "جاري الحفظ...",
    deleting: "جاري الحذف...",
    added: "تمت إضافة الكتاب بنجاح.",
    updated: "تم تعديل الكتاب بنجاح.",
    deleted: "تم حذف الكتاب بنجاح.",
    required: "من فضلك أدخل عنوان الكتاب واسم المؤلف.",
    actionError: "حدث خطأ، حاول مرة أخرى.",
    coverNavy: "كحلي",
    coverTeal: "تركواز",
    coverIndigo: "نيلي",
    coverOcean: "أزرق",
    invalidPdf: "من فضلك اختاري ملف PDF.",
    largePdf: "حجم ملف PDF يجب ألا يتجاوز 25 ميجابايت.",
    missingBookId: "تم حفظ الكتاب لكن لم نتمكن من الحصول على رقمه.",
  },
};

function removeDuplicateBooks(books) {
  if (!Array.isArray(books)) return [];

  const uniqueBooks = new Map();

  books.forEach((book) => {
    const key = `${book.title?.trim().toLowerCase()}-${book.author?.trim().toLowerCase()}`;

    if (!uniqueBooks.has(key)) {
      uniqueBooks.set(key, book);
    }
  });

  return Array.from(uniqueBooks.values());
}

function LibraryHero({ t }) {
  return (
    <section
      className="lib-hero"
      style={{ backgroundImage: `url(${HERO_IMAGE})` }}
    >
      <div className="lib-hero__overlay" />

      <div className="lib-hero__content">
        <div className="lib-hero__title-row">
          <BookOpen size={27} className="lib-hero__icon" />
          <h1 className="lib-hero__title">{t.library}</h1>
        </div>

        <p className="lib-hero__tagline">{t.tagline}</p>
        <p className="lib-hero__desc">{t.description}</p>
      </div>
    </section>
  );
}

function LibrarySearch({ value, onChange, onSubmit, t }) {
  return (
    <form className="lib-search" onSubmit={onSubmit} role="search">
      <Search size={24} className="lib-search__icon" />

      <input
        type="text"
        className="lib-search__input"
        placeholder={t.searchPlaceholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={t.searchLabel}
      />

      <button type="submit" className="lib-search__btn">
        {t.search}
      </button>
    </form>
  );
}

function SectionHeader({ title, action }) {
  return (
    <div className="lib-section__header">
      <h2 className="lib-section__title">{title}</h2>
      {action}
    </div>
  );
}

function BookCard({ book, onAction, onEdit, onDelete, isAdmin, t }) {
  const coverStyles = ["navy", "teal", "indigo", "ocean"];
  const cover = coverStyles.includes(book.cover) ? book.cover : "navy";

  return (
    <article className="lib-book">
      <div
        className={`lib-book__cover lib-book__cover--${cover}`}
        onClick={() => onAction(book)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter") onAction(book);
        }}
      >
        <BookOpen size={33} strokeWidth={1.75} />
        <span className="lib-book__cover-title">{book.title}</span>
      </div>

      <h3 className="lib-book__title">{book.title}</h3>
      <p className="lib-book__author">{book.author}</p>

      <button
        type="button"
        className="lib-book__btn"
        onClick={() => onAction(book)}
      >
        {t.borrowRead}
      </button>

      {isAdmin && (
        <div className="lib-book__admin-actions">
          <button
            type="button"
            className="lib-admin-btn lib-admin-btn--edit"
            onClick={() => onEdit(book)}
          >
            <Pencil size={15} />
            {t.editBook}
          </button>

          <button
            type="button"
            className="lib-admin-btn lib-admin-btn--delete"
            onClick={() => onDelete(book)}
          >
            <Trash2 size={15} />
            {t.deleteBook}
          </button>
        </div>
      )}
    </article>
  );
}

function FeaturedBooks({
  books,
  loading,
  onAction,
  onEdit,
  onDelete,
  isAdmin,
  onAdd,
  t,
}) {
  return (
    <section className="lib-card">
      <SectionHeader
        title={t.featured}
        action={
          isAdmin && (
            <button
              type="button"
              className="lib-add-book-btn"
              onClick={onAdd}
            >
              <Plus size={18} />
              {t.addBook}
            </button>
          )
        }
      />

      {loading ? (
        <p className="lib-catalog-message">{t.loading}</p>
      ) : books.length === 0 ? (
        <p className="lib-catalog-message">{t.noBooks}</p>
      ) : (
        <div className="lib-books">
          {books.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              onAction={onAction}
              onEdit={onEdit}
              onDelete={onDelete}
              isAdmin={isAdmin}
              t={t}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function ServiceCard({ service, onClick }) {
  const Icon = service.icon;

  return (
    <button
      type="button"
      className="lib-service"
      onClick={() => onClick(service)}
    >
      <span className="lib-service__icon">
        <Icon size={20} />
      </span>

      <span className="lib-service__title">{service.title}</span>
      <span className="lib-service__desc">{service.description}</span>
    </button>
  );
}

function LibraryServices({ services, onSelect, t }) {
  return (
    <section className="lib-card">
      <SectionHeader title={t.services} />

      <div className="lib-services">
        {services.map((service) => (
          <ServiceCard
            key={service.id}
            service={service}
            onClick={onSelect}
          />
        ))}
      </div>
    </section>
  );
}

function BookFormModal({ book, onClose, onSubmit, saving, t }) {
  const [form, setForm] = useState({
    title: book?.title || "",
    author: book?.author || "",
    cover: book?.cover || "navy",
    description: book?.description || "",
    isAvailable: book?.isAvailable ?? true,
  });

  const [pdfFile, setPdfFile] = useState(null);
  const [fileError, setFileError] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    setFileError("");
    setPdfFile(null);

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setFileError(t.invalidPdf);
      e.target.value = "";
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setFileError(t.largePdf);
      e.target.value = "";
      return;
    }

    setPdfFile(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.author.trim() || fileError) {
      return;
    }

    onSubmit({
      bookData: {
        ...form,
        title: form.title.trim(),
        author: form.author.trim(),
        cover: form.cover || "navy",
        description: form.description.trim() || null,
      },
      pdfFile,
    });
  };

  return (
    <div className="lib-modal-overlay" onMouseDown={onClose}>
      <div
        className="lib-modal"
        role="dialog"
        aria-modal="true"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="lib-modal__header">
          <h2>{book ? t.editBook : t.addBook}</h2>

          <button
            type="button"
            className="lib-modal__close"
            onClick={onClose}
            disabled={saving}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="lib-book-form">
          <label>
            {t.title} *
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              maxLength={200}
              required
            />
          </label>

          <label>
            {t.author} *
            <input
              name="author"
              value={form.author}
              onChange={handleChange}
              maxLength={150}
              required
            />
          </label>

          <label>
            {t.cover}
            <select
              name="cover"
              value={form.cover}
              onChange={handleChange}
            >
              <option value="navy">{t.coverNavy}</option>
              <option value="teal">{t.coverTeal}</option>
              <option value="indigo">{t.coverIndigo}</option>
              <option value="ocean">{t.coverOcean}</option>
            </select>
          </label>

          <label>
            {t.descriptionLabel}
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              maxLength={1000}
              rows={3}
            />
          </label>

          <label>
            {t.pdfFile}
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
            />
            <small>{t.pdfHint}</small>
          </label>

          {pdfFile && (
            <p>
              {t.pdfSelected}: {pdfFile.name}
            </p>
          )}

          {book?.fileUrl && !pdfFile && (
            <p>{t.existingPdf}</p>
          )}

          {fileError && (
            <p className="lib-form-error">{fileError}</p>
          )}

          <label className="lib-checkbox-label">
            <input
              type="checkbox"
              name="isAvailable"
              checked={form.isAvailable}
              onChange={handleChange}
            />
            {t.available}
          </label>

          <div className="lib-modal__actions">
            <button
              type="button"
              className="lib-modal__cancel"
              onClick={onClose}
              disabled={saving}
            >
              {t.cancel}
            </button>

            <button
              type="submit"
              className="lib-modal__save"
              disabled={saving || !!fileError}
            >
              {saving && <LoaderCircle size={17} className="lib-spin" />}
              {saving ? t.saving : book ? t.update : t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteBookModal({ book, onClose, onConfirm, deleting, t }) {
  return (
    <div className="lib-modal-overlay" onMouseDown={onClose}>
      <div
        className="lib-modal lib-modal--confirm"
        role="dialog"
        aria-modal="true"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="lib-modal__header">
          <h2>{t.deleteBook}</h2>
          <button
            type="button"
            className="lib-modal__close"
            onClick={onClose}
            disabled={deleting}
          >
            <X size={20} />
          </button>
        </div>

        <p>{t.confirmDelete}</p>
        <strong>{book.title}</strong>

        <div className="lib-modal__actions">
          <button
            type="button"
            className="lib-modal__cancel"
            onClick={onClose}
            disabled={deleting}
          >
            {t.cancel}
          </button>

          <button
            type="button"
            className="lib-modal__delete"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? t.deleting : t.confirm}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Library() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const t = translations[language] || translations.en;
  const isAdmin = hasAnyRole(["Admin"]);

  const [query, setQuery] = useState("");
  const [featuredBooks, setFeaturedBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formBook, setFormBook] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState(null);

  const libraryServices = [
    {
      id: "borrow",
      title: t.borrowReturn,
      description: t.borrowDescription,
      icon: BookOpen,
      to: "/library/borrowed",
    },
    {
      id: "study-groups",
      title: t.studyGroups,
      description: t.studyDescription,
      icon: Users,
      to: "/study-groups",
    },
    {
      id: "research",
      title: t.research,
      description: t.researchDescription,
      icon: Box,
      to: "/ai-assistant",
    },
  ];

  const loadBooks = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getFeaturedBooks();
      console.table(data);
   setFeaturedBooks(data);} catch (error) {
      console.error("Error fetching books:", error);
      setFeaturedBooks([]);
      setMessage({
        type: "error",
        text: error.message || t.actionError,
      });
    } finally {
      setLoading(false);
    }
  }, [t.actionError]);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  const handleSearch = async (e) => {
    e.preventDefault();

    const q = query.trim();

    if (!q) {
      loadBooks();
      return;
    }

    try {
      setLoading(true);
      const data = await searchBooks(q);
   setFeaturedBooks(data); } catch (error) {
      console.error("Error searching books:", error);
      setFeaturedBooks([]);
      setMessage({
        type: "error",
        text: error.message || t.searchError,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBookAction = (book) => {
    navigate(`/library/book/${book.id}`);
  };

const handleSaveBook = async ({ bookData, pdfFile }) => {
  try {
    setSaving(true);
    setMessage(null);

    console.log("FORM BOOK:", formBook);
    console.log("BOOK DATA:", bookData);

    let bookId;

    if (formBook) {
      console.log("EDIT MODE - Updating ID:", formBook.id);

      await updateBook(formBook.id, bookData);
      bookId = formBook.id;
    } else {
      console.log("ADD MODE - Creating new book");

      const createdBook = await createBook(bookData);
      bookId = createdBook?.id ?? createdBook?.book?.id;
    }

    if (pdfFile) {
      if (!bookId) {
        throw new Error(t.missingBookId);
      }

      await uploadBookPdf(bookId, pdfFile);
    }

    setMessage({
      type: "success",
      text: formBook ? t.updated : t.added,
    });

    setShowForm(false);
    setFormBook(null);

    await loadBooks();
  } catch (error) {
    console.error("Error saving book:", error);

    setMessage({
      type: "error",
      text: error.message || t.actionError,
    });
  } finally {
    setSaving(false);
  }
};

  const handleDeleteBook = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);
      setMessage(null);

      await deleteBook(deleteTarget.id);

      setDeleteTarget(null);
      setMessage({ type: "success", text: t.deleted });
      await loadBooks();
    } catch (error) {
      console.error("Error deleting book:", error);
      setMessage({
        type: "error",
        text: error.message || t.actionError,
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleService = (service) => {
    navigate(service.to);
  };

  return (
    <div className="lib-root">
      <div className="lib-page">
        <LibraryHero t={t} />

        <LibrarySearch
          value={query}
          onChange={setQuery}
          onSubmit={handleSearch}
          t={t}
        />

        {message && (
          <div className={`lib-feedback lib-feedback--${message.type}`}>
            <span>{message.text}</span>
            <button
              type="button"
              onClick={() => setMessage(null)}
              aria-label="Close message"
            >
              <X size={17} />
            </button>
          </div>
        )}

        <div className="lib-grid">
          <div className="lib-grid__main">
            <FeaturedBooks
              books={featuredBooks}
              loading={loading}
              onAction={handleBookAction}
              onEdit={(book) => {
                setFormBook(book);
                setShowForm(true);
              }}
              onDelete={setDeleteTarget}
              isAdmin={isAdmin}
              onAdd={() => {
                setFormBook(null);
                setShowForm(true);
              }}
              t={t}
            />

            <LibraryServices
              services={libraryServices}
              onSelect={handleService}
              t={t}
            />
          </div>
        </div>
      </div>

      {showForm && isAdmin && (
        <BookFormModal
          book={formBook}
          onClose={() => {
            if (!saving) {
              setShowForm(false);
              setFormBook(null);
            }
          }}
          onSubmit={handleSaveBook}
          saving={saving}
          t={t}
        />
      )}

      {deleteTarget && isAdmin && (
        <DeleteBookModal
          book={deleteTarget}
          onClose={() => {
            if (!deleting) setDeleteTarget(null);
          }}
          onConfirm={handleDeleteBook}
          deleting={deleting}
          t={t}
        />
      )}
    </div>
  );
}

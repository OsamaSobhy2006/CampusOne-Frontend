import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  Search,
  BookOpen,
  Users,
  Box,
} from "lucide-react";

import { useLanguage } from "../../context/LanguageContext";
import "./Library.css";
import HERO_IMAGE from "../../assets/library-hero-image.jpg";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Get Authorization Headers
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
    loading: "Loading books from database...",
    noBooks: "No books found.",
    searchError: "Failed to search books.",
    services: "Library Services",
    borrowReturn: "Borrow & Return",
    borrowDescription: "Manage your borrowed books and returns",
    studyGroups: "Study Groups",
    studyDescription: "Connect with students and learn together",
    research: "Research Support",
    researchDescription:
      "Get AI-powered help with your academic research",
  },

  ar: {
    library: "مكتبة CampusOne",
    tagline: "اكتشف. تعلّم. تطوّر.",
    description:
      "استكشف الكتب والمصادر الرقمية والمواد التعليمية لدعم رحلتك الأكاديمية.",
    searchPlaceholder: "ابحث عن كتاب أو مؤلف أو موضوع...",
    search: "بحث",
    searchLabel: "ابحث في المكتبة",
    featured: "الكتب المميزة",
    viewAll: "عرض الكل",
    borrowRead: "استعارة / قراءة",
    loading: "جاري تحميل الكتب من قاعدة البيانات...",
    noBooks: "لم يتم العثور على كتب.",
    searchError: "حدث خطأ أثناء البحث عن الكتب.",
    services: "خدمات المكتبة",
    borrowReturn: "الاستعارة والإرجاع",
    borrowDescription: "إدارة الكتب المستعارة وعمليات الإرجاع",
    studyGroups: "مجموعات الدراسة",
    studyDescription: "تواصل مع الطلاب وتعلموا معًا",
    research: "الدعم البحثي",
    researchDescription:
      "احصل على مساعدة بالذكاء الاصطناعي في أبحاثك الأكاديمية",
  },
};

// Remove Duplicate Books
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

// Hero Section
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

// Search Component
function LibrarySearch({ value, onChange, onSubmit, t }) {
  return (
    <form className="lib-search" onSubmit={onSubmit} role="search">
      <Search
        size={24}
        className="lib-search__icon"
        aria-hidden="true"
      />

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

// Section Header
function SectionHeader({ title }) {
  return (
    <div className="lib-section__header">
      <h2 className="lib-section__title">{title}</h2>
    </div>
  );
}

// Book Card
function BookCard({ book, onAction, t }) {
  return (
    <article
      className="lib-book"
      onClick={() => onAction(book)}
      style={{ cursor: "pointer" }}
    >
      <div
        className={`lib-book__cover lib-book__cover--${book.cover || "navy"}`}
      >
        <BookOpen size={33} strokeWidth={1.75} />

        <span className="lib-book__cover-title">
          {book.title}
        </span>
      </div>

      <h3 className="lib-book__title">{book.title}</h3>
      <p className="lib-book__author">{book.author}</p>

      <button
        type="button"
        className="lib-book__btn"
        onClick={(e) => {
          e.stopPropagation();
          onAction(book);
        }}
      >
        {t.borrowRead}
      </button>
    </article>
  );
}

// Featured Books
function FeaturedBooks({ books, loading, onAction, t }) {
  return (
    <section className="lib-card">
      <SectionHeader title={t.featured} />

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
              t={t}
            />
          ))}
        </div>
      )}
    </section>
  );
}

// Service Card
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

      <span className="lib-service__title">
        {service.title}
      </span>

      <span className="lib-service__desc">
        {service.description}
      </span>
    </button>
  );
}

// Library Services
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

// Main Library Page
export default function Library() {
  const navigate = useNavigate();
  const { language } = useLanguage();

  const t = translations[language] || translations.en;

  const [query, setQuery] = useState("");
  const [featuredBooks, setFeaturedBooks] = useState([]);
  const [loading, setLoading] = useState(true);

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

  // Fetch Featured Books using authenticatedFetch
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true);

        const response = await fetch(
          `${API_BASE_URL}/Books/featured`,
          {
            method: "GET",
            headers: getAuthHeaders(),
          }
        );

        if (!response.ok) {
          throw new Error(
            `Failed to fetch books: ${response.status}`
          );
        }

        const data = await response.json();

        setFeaturedBooks(removeDuplicateBooks(data));
      } catch (error) {
        console.error("Error fetching books:", error);
        setFeaturedBooks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  // Search Books using authenticatedFetch
  const handleSearch = async (e) => {
    e.preventDefault();

    const q = query.trim();

    if (!q) return;

    try {
      setLoading(true);

      const response = await fetch(
        `${API_BASE_URL}/Books/search?q=${encodeURIComponent(q)}`,
        {
          method: "GET",
          headers: getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Failed to search books: ${response.status}`
        );
      }

      const data = await response.json();

      setFeaturedBooks(removeDuplicateBooks(data));
    } catch (error) {
      console.error("Error searching books:", error);
      setFeaturedBooks([]);
    } finally {
      setLoading(false);
    }
  };

  // Navigate to Book Details
  const handleBookAction = (book) => {
    navigate(`/library/book/${book.id}`);
  };

  const handleViewAll = () => {
    navigate("/library/catalog");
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

        <div className="lib-grid">
          <div className="lib-grid__main">
            <FeaturedBooks
              books={featuredBooks}
              loading={loading}
              onAction={handleBookAction}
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
    </div>
  );
}
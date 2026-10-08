import { useState } from "react";
import {
  Search,
  BookOpen,
  ArrowRight,
  Sparkles,
  Users,
  Library as LibraryIcon,
  Box,
  BookMarked,
  FileText,
} from "lucide-react";
import "./Library.css";

/* Swap this for a local image if you prefer, e.g.
   import heroImage from "../../assets/library-hero.jpg"; */
const HERO_IMAGE =
  "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1600&q=80";

const featuredBooks = [
  { id: 1, title: "Clean Code", author: "Robert C. Martin", cover: "navy" },
  {
    id: 2,
    title: "Database System Concepts",
    author: "Abraham Silberschatz",
    cover: "teal",
  },
  {
    id: 3,
    title: "Design Patterns",
    author: "Erich Gamma et al.",
    cover: "indigo",
  },
  { id: 4, title: "Computer Networks", author: "James Kurose", cover: "ocean" },
];

/* Add a `to` path to each item and use your router's <Link> if you want real navigation. */
const quickAccessItems = [
  {
    id: "e-resources",
    label: "E-Resources",
    icon: BookOpen,
    to: "/library/e-resources",
  },
  {
    id: "catalog",
    label: "Library Catalog",
    icon: LibraryIcon,
    to: "/library/catalog",
  },
  {
    id: "borrowed",
    label: "My Borrowed Books",
    icon: BookMarked,
    to: "/library/borrowed",
  },
  {
    id: "study",
    label: "Study Resources",
    icon: FileText,
    to: "/library/study-resources",
  },
];

const libraryServices = [
  {
    id: "search",
    title: "Search Books",
    description: "Find help and resources",
    icon: Search,
  },
  {
    id: "borrow",
    title: "Borrow & Return",
    description: "Find help and resources",
    icon: BookOpen,
  },
  {
    id: "rooms",
    title: "Study Rooms",
    description: "Find help and resources",
    icon: Users,
  },
  {
    id: "research",
    title: "Research Support",
    description: "Find help and resources",
    icon: Box,
  },
];

/* ---------- Hero ---------- */
function LibraryHero() {
  return (
    <section
      className="lib-hero"
      style={{ backgroundImage: `url(${HERO_IMAGE})` }}
    >
      <div className="lib-hero__overlay" />
      <div className="lib-hero__content">
        <div className="lib-hero__title-row">
          <BookOpen size={27} className="lib-hero__icon" />
          <h1 className="lib-hero__title">CampusOne Library</h1>
        </div>
        <p className="lib-hero__tagline">Explore. Learn. Grow.</p>
        <p className="lib-hero__desc">
          Access books, digital resources, and study materials to support your
          academic journey.
        </p>
      </div>
    </section>
  );
}

/* ---------- Search ---------- */
function LibrarySearch({ value, onChange, onSubmit }) {
  return (
    <form className="lib-search" onSubmit={onSubmit} role="search">
      <Search size={24} className="lib-search__icon" aria-hidden="true" />
      <input
        type="text"
        className="lib-search__input"
        placeholder="Search for books, authors, or topics..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Search the library"
      />
      <button type="submit" className="lib-search__btn">
        Search
      </button>
    </form>
  );
}

/* ---------- Section header ---------- */
function SectionHeader({ title, onViewAll }) {
  return (
    <div className="lib-section__header">
      <h2 className="lib-section__title">{title}</h2>
      <button type="button" className="lib-link" onClick={onViewAll}>
        View All <ArrowRight size={18} className="lib-flip" />
      </button>
    </div>
  );
}

/* ---------- Featured books ---------- */
function BookCard({ book, onAction }) {
  return (
    <article className="lib-book">
      <div className={`lib-book__cover lib-book__cover--${book.cover}`}>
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
        Borrow / Read
      </button>
    </article>
  );
}

function FeaturedBooks({ books, onViewAll, onAction }) {
  return (
    <section className="lib-card">
      <SectionHeader title="Featured Books" onViewAll={onViewAll} />
      <div className="lib-books">
        {books.map((book) => (
          <BookCard key={book.id} book={book} onAction={onAction} />
        ))}
      </div>
    </section>
  );
}

/* ---------- Quick access ---------- */
function QuickAccess({ items, onNavigate }) {
  return (
    <section className="lib-card lib-quick">
      <h2 className="lib-section__title lib-quick__heading">
        Quick Access
        <ArrowRight size={21} className="lib-quick__heading-arrow lib-flip" />
      </h2>
      <ul className="lib-quick__list">
        {items.map(({ id, label, icon: Icon, to }) => (
          <li key={id}>
            <button
              type="button"
              className="lib-quick__item"
              onClick={() => onNavigate(to)}
            >
              <Icon size={20} className="lib-quick__icon" />
              <span className="lib-quick__label">{label}</span>
              <ArrowRight size={18} className="lib-quick__arrow lib-flip" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Goals card ---------- */
function GoalsCard() {
  return (
    <aside className="lib-goals">
      <Sparkles size={27} className="lib-goals__icon" />
      <div>
        <h3 className="lib-goals__title">Small Steps. Big Goals.</h3>
        <p className="lib-goals__desc">
          Everything you need, in one connected campus.
        </p>
      </div>
    </aside>
  );
}

/* ---------- Services ---------- */
function ServiceCard({ service, onClick }) {
  const Icon = service.icon;
  return (
    <button
      type="button"
      className="lib-service"
      onClick={() => onClick(service)}
    >
      <span className="lib-service__icon">
        <Icon size={24} />
      </span>
      <span className="lib-service__title">{service.title}</span>
      <span className="lib-service__desc">{service.description}</span>
    </button>
  );
}

function LibraryServices({ services, onViewAll, onSelect }) {
  return (
    <section className="lib-card">
      <SectionHeader title="Library Services" onViewAll={onViewAll} />
      <div className="lib-services">
        {services.map((service) => (
          <ServiceCard key={service.id} service={service} onClick={onSelect} />
        ))}
      </div>
    </section>
  );
}

/* ---------- Page ---------- */
export default function Library() {
  const [query, setQuery] = useState("");

  // Replace these handlers with real navigation / API calls.
  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    console.log("Search library for:", q);
  };
  const handleBookAction = (book) => console.log("Borrow / Read:", book.title);
  const handleViewAll = (section) => console.log("View all:", section);
  const handleNavigate = (to) => console.log("Navigate to:", to); // e.g. navigate(to) from react-router
  const handleService = (service) => console.log("Service:", service.title);

  return (
    <div className="lib-page">
      <LibraryHero />
      <LibrarySearch
        value={query}
        onChange={setQuery}
        onSubmit={handleSearch}
      />

      <div className="lib-grid">
        <div className="lib-grid__main">
          <FeaturedBooks
            books={featuredBooks}
            onViewAll={() => handleViewAll("books")}
            onAction={handleBookAction}
          />
          <LibraryServices
            services={libraryServices}
            onViewAll={() => handleViewAll("services")}
            onSelect={handleService}
          />
        </div>

        <div className="lib-grid__side">
          <QuickAccess items={quickAccessItems} onNavigate={handleNavigate} />
          <GoalsCard />
        </div>
      </div>
    </div>
  );
}

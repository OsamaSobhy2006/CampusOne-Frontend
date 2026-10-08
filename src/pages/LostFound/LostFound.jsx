import { useMemo, useState } from "react";
import {
  Search,
  Box,
  ArrowRight,
  MapPin,
  Calendar,
  MoreVertical,
  Landmark,
  ShieldCheck,
  Heart,
  CheckCircle2,
  Briefcase,
  Smartphone,
  Key,
  CreditCard,
  GlassWater,
  Wallet,
  Headphones,
  Calculator,
  Umbrella,
  Notebook,
} from "lucide-react";
import "./LostFound.css";

/* ---------- Data ----------
   `image`: put a URL (or an imported local image) here to show a photo.
   When it is empty, a coloured tile with the item's icon is shown instead.
   `date` is an ISO string so sorting and formatting work. */
const lostItems = [
  {
    id: "l1",
    type: "lost",
    title: "Black Backpack",
    location: "Main Library",
    date: "2026-09-19T14:30:00",
    description:
      "A black backpack with a small white logo on the front pocket. It contains my laptop.",
    icon: Briefcase,
    tone: "brown",
    image: "",
  },
  {
    id: "l2",
    type: "lost",
    title: "iPhone 13",
    location: "Faculty Building - Room 2",
    date: "2026-09-18T11:45:00",
    description:
      "Lost my phone after the lecture. It has a transparent case with stickers.",
    icon: Smartphone,
    tone: "orange",
    image: "",
  },
  {
    id: "l3",
    type: "lost",
    title: "Keys",
    location: "Cafeteria",
    date: "2026-09-14T13:20:00",
    description: "Set of house and locker keys with a blue keychain.",
    icon: Key,
    tone: "slate",
    image: "",
  },
  {
    id: "l4",
    type: "lost",
    title: "Student ID Card",
    location: "Engineering Building",
    date: "2026-09-12T09:10:00",
    description:
      "Student ID card in a gray holder. The name is partly worn off.",
    icon: CreditCard,
    tone: "slate",
    image: "",
  },
];

const foundItems = [
  {
    id: "f1",
    type: "found",
    title: "Water Bottle",
    location: "Student Center",
    date: "2026-09-19T12:45:00",
    description:
      "Found near the student center. There is a small scratch on the side.",
    icon: GlassWater,
    tone: "teal",
    image: "",
  },
  {
    id: "f2",
    type: "found",
    title: "Wallet",
    location: "Main Gate",
    date: "2026-09-17T16:10:00",
    description:
      "A black wallet with some ID cards inside. Please claim it from the security office.",
    icon: Wallet,
    tone: "dark",
    image: "",
  },
  {
    id: "f3",
    type: "found",
    title: "AirPods",
    location: "Faculty Building - Room 3",
    date: "2026-09-16T08:30:00",
    description: "Found in the classroom. Waiting for the owner to claim it.",
    icon: Headphones,
    tone: "cyan",
    image: "",
  },
  {
    id: "f4",
    type: "found",
    title: "Scientific Calculator",
    location: "Library",
    date: "2026-09-15T15:00:00",
    description: "Gray scientific calculator left on a study table.",
    icon: Calculator,
    tone: "slate",
    image: "",
  },
  {
    id: "f5",
    type: "found",
    title: "Umbrella",
    location: "Bus Stop",
    date: "2026-09-14T10:25:00",
    description: "Navy blue folding umbrella with a wooden handle.",
    icon: Umbrella,
    tone: "navy",
    image: "",
  },
  {
    id: "f6",
    type: "found",
    title: "Notebook",
    location: "Lecture Hall B",
    date: "2026-09-13T17:40:00",
    description: "Green spiral notebook with chemistry notes.",
    icon: Notebook,
    tone: "green",
    image: "",
  },
];

const quickActions = [
  {
    id: "report-lost",
    title: "Report Lost Item",
    subtitle: "Let us know what you lost",
    icon: Search,
    to: "/lost-found/report-lost",
  },
  {
    id: "report-found",
    title: "Report Found Item",
    subtitle: "Help someone get it back",
    icon: Box,
    to: "/lost-found/report-found",
  },
];

const tips = [
  "Be as specific as possible in your description.",
  "Check both Lost and Found sections.",
  "You'll be notified if someone finds your item.",
  "Help your fellow students!",
];

const tabs = [
  { id: "all", label: "All", icon: null },
  { id: "lost", label: "Lost", icon: Search },
  { id: "found", label: "Found", icon: Box },
];

const sortOptions = [
  { id: "newest", label: "Newest" },
  { id: "oldest", label: "Oldest" },
];

/* In the "All" tab each column previews the same number of items so both cards end up equal in size.
   "View All" (or the Lost / Found tab) shows everything. */
const PREVIEW_COUNT = 3;

const formatDate = (iso) => {
  const d = new Date(iso);
  const day = d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const time = d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${day} · ${time}`;
};

/* ---------- Hero ---------- */
function Hero() {
  return (
    <section className="lf-hero">
      <span className="lf-hero__badge">
        <Search size={26} strokeWidth={2.25} />
      </span>
      <div className="lf-hero__text">
        <h1 className="lf-hero__title">Lost &amp; Found</h1>
        <p className="lf-hero__lead">
          Find what you lost, or help someone get their missing item back.
        </p>
        <p className="lf-hero__sub">
          Together we keep our campus safer and more connected.
        </p>
      </div>
      <div className="lf-hero__art" aria-hidden="true">
        <p className="lf-hero__slogan">
          Small items...
          <strong>Big stories!</strong>
        </p>
        <Landmark size={44} strokeWidth={1.5} className="lf-hero__landmark" />
      </div>
    </section>
  );
}

/* ---------- Search + filters ---------- */
function SearchPanel({
  query,
  onQueryChange,
  onSubmit,
  tab,
  onTabChange,
  sort,
  onSortChange,
}) {
  return (
    <section className="lf-panel">
      <form className="lf-search" onSubmit={onSubmit} role="search">
        <Search size={14} className="lf-search__icon" aria-hidden="true" />
        <input
          type="text"
          className="lf-search__input"
          placeholder="Search for items (e.g. phone, backpack, keys, wallet...)"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          aria-label="Search lost and found items"
        />
        <button type="submit" className="lf-search__btn">
          Search
        </button>
      </form>

      <div className="lf-filters">
        <div className="lf-tabs" role="group" aria-label="Filter items">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`lf-tab${tab === id ? " lf-tab--active" : ""}`}
              aria-pressed={tab === id}
              onClick={() => onTabChange(id)}
            >
              {Icon && <Icon size={11} />}
              {label}
            </button>
          ))}
        </div>

        <label className="lf-sort">
          <span className="lf-sort__label">Sort by:</span>
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="lf-sort__select"
          >
            {sortOptions.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
}

/* ---------- Items ---------- */
function ItemCard({ item, onDetails, onMenu }) {
  const Icon = item.icon;
  return (
    <article className="lf-item">
      <div className={`lf-item__media lf-item__media--${item.tone}`}>
        {item.image ? (
          <img
            src={item.image}
            alt={item.title}
            className="lf-item__img"
            loading="lazy"
          />
        ) : (
          <Icon
            size={26}
            strokeWidth={1.5}
            className="lf-item__fallback"
            aria-hidden="true"
          />
        )}
        <span className={`lf-item__tag lf-item__tag--${item.type}`}>
          {item.type === "lost" ? "Lost" : "Found"}
        </span>
      </div>

      <div className="lf-item__body">
        <div className="lf-item__top">
          <h3 className="lf-item__title">{item.title}</h3>
          <button
            type="button"
            className="lf-item__menu"
            aria-label={`More options for ${item.title}`}
            onClick={() => onMenu(item)}
          >
            <MoreVertical size={13} />
          </button>
        </div>

        <p className="lf-item__meta">
          <MapPin size={9} /> {item.location}
        </p>
        <p className="lf-item__meta">
          <Calendar size={9} /> {formatDate(item.date)}
        </p>
        <p className="lf-item__desc">{item.description}</p>

        <button
          type="button"
          className="lf-item__btn"
          onClick={() => onDetails(item)}
        >
          View Details <ArrowRight size={10} className="lf-flip" />
        </button>
      </div>
    </article>
  );
}

function ItemsColumn({ title, items, limit, onViewAll, onDetails, onMenu }) {
  const visibleItems = limit ? items.slice(0, limit) : items;
  return (
    <section className="lf-card lf-column">
      <div className="lf-card__header">
        <h2 className="lf-card__title">
          {title} {items.length}
        </h2>
        <button type="button" className="lf-link" onClick={onViewAll}>
          View All <ArrowRight size={10} className="lf-flip" />
        </button>
      </div>

      {items.length === 0 ? (
        <p className="lf-empty">No items match your search.</p>
      ) : (
        <div className="lf-column__list">
          {visibleItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onDetails={onDetails}
              onMenu={onMenu}
            />
          ))}
        </div>
      )}
    </section>
  );
}

/* ---------- Side column ---------- */
function SideHeader({ title }) {
  return (
    <div className="lf-card__header">
      <h2 className="lf-card__title">{title}</h2>
      <ArrowRight size={12} className="lf-side__arrow lf-flip" />
    </div>
  );
}

function QuickActions({ actions, onSelect }) {
  return (
    <section className="lf-card">
      <SideHeader title="Quick Actions" />
      <div className="lf-actions">
        {actions.map(({ id, title, subtitle, icon: Icon, to }) => (
          <button
            key={id}
            type="button"
            className="lf-action"
            onClick={() => onSelect(to)}
          >
            <span className="lf-action__icon">
              <Icon size={13} />
            </span>
            <span className="lf-action__text">
              <span className="lf-action__title">{title}</span>
              <span className="lf-action__sub">{subtitle}</span>
            </span>
            <ArrowRight size={11} className="lf-flip" />
          </button>
        ))}
      </div>
    </section>
  );
}

function SafetyCard() {
  return (
    <aside className="lf-safety">
      <div className="lf-safety__head">
        <ShieldCheck size={16} className="lf-safety__icon" />
        <div>
          <h3 className="lf-safety__title">Campus Safety</h3>
          <p className="lf-safety__text">
            Lost something important? Report it here and we'll help you find it.
          </p>
        </div>
      </div>
      <Heart
        size={34}
        strokeWidth={1.75}
        className="lf-safety__heart"
        aria-hidden="true"
      />
    </aside>
  );
}

function TipsCard({ items }) {
  return (
    <section className="lf-card">
      <SideHeader title="Tips" />
      <ul className="lf-tips">
        {items.map((tip) => (
          <li key={tip} className="lf-tip">
            <CheckCircle2 size={11} className="lf-tip__icon" />
            <span>{tip}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function TogetherCard() {
  return (
    <aside className="lf-together">
      <p className="lf-together__text">
        Together
        <br />
        we keep our campus
        <br />
        safe!
      </p>
      <Heart size={11} className="lf-together__heart" aria-hidden="true" />
      <Landmark
        size={34}
        strokeWidth={1.5}
        className="lf-together__landmark"
        aria-hidden="true"
      />
    </aside>
  );
}

/* ---------- Page ---------- */
export default function LostFound() {
  const [query, setQuery] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [tab, setTab] = useState("all");
  const [sort, setSort] = useState("newest");

  const handleQueryChange = (value) => {
    setQuery(value);
    if (value === "") setAppliedQuery(""); // clearing the box resets the results
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setAppliedQuery(query.trim());
  };

  const prepare = (list) => {
    const q = appliedQuery.toLowerCase();
    return list
      .filter(
        (i) =>
          !q ||
          i.title.toLowerCase().includes(q) ||
          i.location.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q),
      )
      .sort((a, b) =>
        sort === "newest"
          ? new Date(b.date) - new Date(a.date)
          : new Date(a.date) - new Date(b.date),
      );
  };

  const lost = useMemo(() => prepare(lostItems), [appliedQuery, sort]); // eslint-disable-line react-hooks/exhaustive-deps
  const found = useMemo(() => prepare(foundItems), [appliedQuery, sort]); // eslint-disable-line react-hooks/exhaustive-deps

  const showLost = tab === "all" || tab === "lost";
  const showFound = tab === "all" || tab === "found";
  const previewLimit = tab === "all" ? PREVIEW_COUNT : undefined;

  // Replace these with your router's navigate() / real API calls.
  const handleDetails = (item) => console.log("View details:", item.id);
  const handleMenu = (item) => console.log("Item menu:", item.id);
  const handleViewAll = (type) => console.log("View all:", type);
  const handleAction = (to) => console.log("Navigate to:", to);

  return (
    <div className="lf-page" style={{ padding: "10px" }}>
      <div className="lf-main">
        <Hero />

        <SearchPanel
          query={query}
          onQueryChange={handleQueryChange}
          onSubmit={handleSearch}
          tab={tab}
          onTabChange={setTab}
          sort={sort}
          onSortChange={setSort}
        />

        <div
          className={`lf-columns${showLost && showFound ? "" : " lf-columns--single"}`}
        >
          {showLost && (
            <ItemsColumn
              title="Lost Items"
              items={lost}
              limit={previewLimit}
              onViewAll={() => handleViewAll("lost")}
              onDetails={handleDetails}
              onMenu={handleMenu}
            />
          )}
          {showFound && (
            <ItemsColumn
              title="Found Items"
              items={found}
              limit={previewLimit}
              onViewAll={() => handleViewAll("found")}
              onDetails={handleDetails}
              onMenu={handleMenu}
            />
          )}
        </div>
      </div>

      <div className="lf-side">
        <QuickActions actions={quickActions} onSelect={handleAction} />
        <SafetyCard />
        <TipsCard items={tips} />
        <TogetherCard />
      </div>
    </div>
  );
}

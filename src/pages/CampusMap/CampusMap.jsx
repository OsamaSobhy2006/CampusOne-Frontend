import { useMemo, useState } from "react";
import {
  Map as MapIcon,
  Search,
  ArrowRight,
  Navigation,
  Navigation2,
  Plus,
  Minus,
  Locate,
  MapPin,
  BookOpen,
  Coffee,
  Users,
  Landmark,
  Heart,
  Box,
  Building2,
  ShieldCheck,
  Phone,
  Sparkles,
} from "lucide-react";
import "./CampusMap.css";

/* ---------- Images ----------
   MAP_IMAGE: put an aerial/campus map image here (URL or an imported local file), e.g.
     import mapImage from "../../assets/campus-map.jpg";   const MAP_IMAGE = mapImage;
   While it is empty, a green map-style background is drawn with CSS instead. */
const MAP_IMAGE = "";
const BANNER_IMAGE =
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80";

/* ---------- Data ----------
   x / y = pin position on the map in % (left / top). `category` must match a filter tab. */
const filterTabs = ["All", "Buildings", "Services", "Facilities"];

const locations = [
  {
    id: "engineering",
    name: "Faculty of Engineering",
    category: "Buildings",
    icon: MapPin,
    color: "blue",
    x: 23,
    y: 17,
  },
  {
    id: "computers",
    name: "Faculty of Computers",
    category: "Buildings",
    icon: MapPin,
    color: "violet",
    x: 59,
    y: 21,
  },
  {
    id: "library",
    name: "Library",
    category: "Buildings",
    icon: BookOpen,
    color: "indigo",
    x: 49,
    y: 40,
    subtitle: "Books & Research",
    shortcut: true,
    tone: "yellow",
  },
  {
    id: "cafeteria",
    name: "Cafeteria",
    category: "Facilities",
    icon: Coffee,
    color: "orange",
    x: 82,
    y: 40,
    subtitle: "Food & Drinks",
    shortcut: true,
    tone: "green",
  },
  {
    id: "sports",
    name: "Sports Center",
    category: "Facilities",
    icon: Users,
    color: "green",
    x: 13,
    y: 51,
    subtitle: "Sports Activities",
    shortcut: true,
    tone: "purple",
  },
  {
    id: "student-services",
    name: "Student Services",
    category: "Services",
    icon: Landmark,
    color: "blue",
    x: 27,
    y: 68,
  },
  {
    id: "emergency",
    name: "Emergency",
    category: "Services",
    icon: Heart,
    color: "red",
    x: 87,
    y: 76,
  },
  {
    id: "main-gate",
    name: "Main Gate",
    category: "Facilities",
    icon: MapPin,
    color: "blue",
    x: 50,
    y: 84,
    subtitle: "Entrance to the university",
    shortcut: true,
    tone: "pink",
  },
];

const DEFAULT_SELECTED = "library";

/* Order of the four shortcut cards under the map */
const shortcutOrder = ["main-gate", "library", "cafeteria", "sports"];

const quickActions = [
  { id: "sos", label: "Emergency SOS", icon: ShieldCheck, to: "/emergency" },
  { id: "lost", label: "Lost & Found", icon: Search, to: "/lost-found" },
  {
    id: "services",
    label: "University Services",
    icon: Landmark,
    to: "/university-services",
  },
  {
    id: "contact",
    label: "Contact Us",
    icon: Phone,
    to: "/university-services",
  },
];

const nearbyPlaces = [
  {
    id: "computers",
    name: "Faculty of Computers",
    distance: "270 m away",
    icon: Building2,
    tone: "green",
    image: "",
  },
  {
    id: "library",
    name: "Library",
    distance: "320 m away",
    icon: BookOpen,
    tone: "brown",
    image: "",
  },
  {
    id: "cafeteria",
    name: "Cafeteria",
    distance: "470 m away",
    icon: Coffee,
    tone: "dark",
    image: "",
  },
  {
    id: "sports",
    name: "Sports Center",
    distance: "680 m away",
    icon: Users,
    tone: "red",
    image: "",
  },
];

/* Static placeholder — connect to a weather API when you have one. */
const weather = {
  place: "Zagazig University",
  condition: "Warm & Clear",
  temp: 27,
  stats: [
    { label: "Humidity", value: "52%" },
    { label: "Wind", value: "12 km/h" },
    { label: "UV Index", value: "5" },
  ],
};

const MIN_ZOOM = 1;
const MAX_ZOOM = 1.8;
const ZOOM_STEP = 0.2;

/* ---------- Header ---------- */
function PageHeader() {
  return (
    <header className="cm-header">
      <div className="cm-header__row">
        <MapIcon size={27} className="cm-header__icon" />
        <h1 className="cm-header__title">Campus Map</h1>
      </div>
      <p className="cm-header__sub">
        Explore the university map, find buildings, services and get directions
        easily.
      </p>
    </header>
  );
}

/* ---------- Search + filter tabs ---------- */
function MapToolbar({ query, onQueryChange, tab, onTabChange }) {
  return (
    <div className="cm-toolbar">
      <label className="cm-search">
        <Search size={21} className="cm-search__icon" aria-hidden="true" />
        <input
          type="text"
          className="cm-search__input"
          placeholder="Search for a building, service or location..."
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          aria-label="Search the campus map"
        />
      </label>

      <div className="cm-tabs" role="group" aria-label="Filter locations">
        {filterTabs.map((t) => (
          <button
            key={t}
            type="button"
            className={`cm-tab${t === tab ? " cm-tab--active" : ""}`}
            aria-pressed={t === tab}
            onClick={() => onTabChange(t)}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- Map ---------- */
function MapView({
  pins,
  selected,
  zoom,
  onSelect,
  onZoomIn,
  onZoomOut,
  onReset,
  onLocate,
}) {
  const bgStyle = {
    transform: `scale(${zoom})`,
    ...(MAP_IMAGE ? { backgroundImage: `url(${MAP_IMAGE})` } : {}),
  };

  return (
    <section className="cm-map" aria-label="Campus map">
      <div
        className={`cm-map__bg${MAP_IMAGE ? " cm-map__bg--image" : ""}`}
        style={bgStyle}
      />

      {/* Compass / reset view */}
      <button
        type="button"
        className="cm-map__compass"
        onClick={onReset}
        aria-label="Reset map view"
      >
        <Navigation2 size={21} />
      </button>

      {/* Pins: positioned with physical left/top on purpose — a map does not mirror in RTL */}
      {pins.map((pin) => {
        const Icon = pin.icon;
        return (
          <button
            key={pin.id}
            type="button"
            className={`cm-pin${selected?.id === pin.id ? " cm-pin--active" : ""}`}
            style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
            onClick={() => onSelect(pin.id)}
            aria-label={pin.name}
          >
            <span className={`cm-pin__dot cm-pin__dot--${pin.color}`}>
              <Icon size={15} />
            </span>
            <span className="cm-pin__label">{pin.name}</span>
          </button>
        );
      })}

      {pins.length === 0 && (
        <p className="cm-map__empty">No locations match your search.</p>
      )}

      {/* Zoom controls */}
      <div className="cm-zoom">
        <button
          type="button"
          onClick={onZoomIn}
          disabled={zoom >= MAX_ZOOM}
          aria-label="Zoom in"
        >
          <Plus size={20} />
        </button>
        <button
          type="button"
          onClick={onZoomOut}
          disabled={zoom <= MIN_ZOOM}
          aria-label="Zoom out"
        >
          <Minus size={20} />
        </button>
        <button type="button" onClick={onLocate} aria-label="Show my location">
          <Locate size={20} />
        </button>
      </div>

      {/* Selected location chip */}
      {selected && (
        <div className="cm-selected">
          <MapPin size={21} className="cm-selected__icon" />
          <div>
            <span className="cm-selected__label">Selected location</span>
            <span className="cm-selected__name">{selected.name}</span>
          </div>
        </div>
      )}
    </section>
  );
}

/* ---------- Shortcut cards under the map ---------- */
function PlaceShortcuts({ items, selectedId, onSelect }) {
  return (
    <div className="cm-shortcuts">
      {items.map((place) => {
        const Icon = place.icon;
        return (
          <button
            key={place.id}
            type="button"
            className={`cm-shortcut${place.id === selectedId ? " cm-shortcut--active" : ""}`}
            onClick={() => onSelect(place.id)}
          >
            <span
              className={`cm-shortcut__icon cm-shortcut__icon--${place.tone}`}
            >
              <Icon size={21} />
            </span>
            <span className="cm-shortcut__text">
              <span className="cm-shortcut__name">{place.name}</span>
              <span className="cm-shortcut__sub">{place.subtitle}</span>
            </span>
            <ArrowRight size={18} className="cm-flip" />
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Directions bar ---------- */
function DirectionsBar({ place, onStart }) {
  return (
    <section className="cm-directions">
      <MapPin size={23} className="cm-directions__icon" />
      <div className="cm-directions__text">
        <h2 className="cm-directions__title">
          Directions to {place ? place.name : "your destination"}
        </h2>
        <p className="cm-directions__sub">
          {place
            ? "Your route is ready. Start navigation for step-by-step map directions."
            : "Pick a location on the map to get directions."}
        </p>
      </div>
      <button
        type="button"
        className="cm-directions__btn"
        onClick={onStart}
        disabled={!place}
      >
        <Navigation size={17} /> Start Navigation
      </button>
    </section>
  );
}

/* ---------- Side column ---------- */
function CardHeader({ title, onViewAll }) {
  return (
    <div className="cm-card__header">
      <h2 className="cm-card__title">{title}</h2>
      {onViewAll ? (
        <button type="button" className="cm-link" onClick={onViewAll}>
          View All <ArrowRight size={15} className="cm-flip" />
        </button>
      ) : (
        <ArrowRight size={18} className="cm-card__arrow cm-flip" />
      )}
    </div>
  );
}

function QuickActions({ items, onSelect }) {
  return (
    <section className="cm-card">
      <CardHeader title="Quick Actions" />
      <div className="cm-actions">
        {items.map(({ id, label, icon: Icon, to }) => (
          <button
            key={id}
            type="button"
            className="cm-action"
            onClick={() => onSelect(to)}
          >
            <span className="cm-action__icon">
              <Icon size={20} />
            </span>
            <span className="cm-action__row">
              <span className="cm-action__label">{label}</span>
              <ArrowRight size={15} className="cm-flip" />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

function NearbyPlaces({ items, onSelect, onViewAll }) {
  return (
    <section className="cm-card">
      <CardHeader title="Nearby Places" onViewAll={onViewAll} />
      <ul className="cm-nearby">
        {items.map((place) => {
          const Icon = place.icon;
          return (
            <li key={place.id}>
              <button
                type="button"
                className="cm-place"
                onClick={() => onSelect(place.id)}
              >
                <span
                  className={`cm-place__thumb cm-place__thumb--${place.tone}`}
                >
                  {place.image ? (
                    <img src={place.image} alt={place.name} loading="lazy" />
                  ) : (
                    <Icon size={20} aria-hidden="true" />
                  )}
                </span>
                <span className="cm-place__text">
                  <span className="cm-place__name">{place.name}</span>
                  <span className="cm-place__meta">
                    <MapPin size={12} /> {place.distance}
                  </span>
                </span>
                <ArrowRight size={15} className="cm-flip" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function WeatherCard({ data }) {
  return (
    <section className="cm-card cm-weather">
      <div className="cm-weather__top">
        <Sparkles size={26} className="cm-weather__icon" />
        <div className="cm-weather__info">
          <span className="cm-weather__place">{data.place}</span>
          <span className="cm-weather__cond">{data.condition}</span>
        </div>
        <span className="cm-weather__temp">{data.temp}°C</span>
      </div>
      <dl className="cm-weather__stats">
        {data.stats.map((s) => (
          <div key={s.label} className="cm-weather__stat">
            <dt>{s.label}</dt>
            <dd>{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function CampusBanner() {
  return (
    <aside
      className="cm-banner"
      style={{ backgroundImage: `url(${BANNER_IMAGE})` }}
    >
      <div className="cm-banner__overlay" />
      <p className="cm-banner__text">
        Your Campus
        <br />
        Your Community
      </p>
    </aside>
  );
}

/* ---------- Page ---------- */
export default function CampusMap() {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState(filterTabs[0]);
  const [selectedId, setSelectedId] = useState(DEFAULT_SELECTED);
  const [zoom, setZoom] = useState(MIN_ZOOM);

  const pins = useMemo(() => {
    const q = query.trim().toLowerCase();
    return locations.filter(
      (l) =>
        (tab === "All" || l.category === tab) &&
        (!q || l.name.toLowerCase().includes(q)),
    );
  }, [query, tab]);

  const selected = locations.find((l) => l.id === selectedId) || null;
  const shortcuts = shortcutOrder.map((id) =>
    locations.find((l) => l.id === id),
  );

  const clampZoom = (z) =>
    Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(z * 10) / 10));

  // Replace these with your router's navigate() / real map or navigation logic.
  const handleStartNavigation = () =>
    console.log("Start navigation to:", selected?.name);
  const handleLocate = () => console.log("Locate me");
  const handleAction = (to) => console.log("Navigate to:", to);
  const handleViewAll = () => console.log("View all nearby places");

  return (
    <div className="cm-page">
      <div className="cm-main">
        <PageHeader />

        <MapToolbar
          query={query}
          onQueryChange={setQuery}
          tab={tab}
          onTabChange={setTab}
        />

        <MapView
          pins={pins}
          selected={selected}
          zoom={zoom}
          onSelect={setSelectedId}
          onZoomIn={() => setZoom((z) => clampZoom(z + ZOOM_STEP))}
          onZoomOut={() => setZoom((z) => clampZoom(z - ZOOM_STEP))}
          onReset={() => setZoom(MIN_ZOOM)}
          onLocate={handleLocate}
        />

        <PlaceShortcuts
          items={shortcuts}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />

        <DirectionsBar place={selected} onStart={handleStartNavigation} />
      </div>

      <div className="cm-side">
        <QuickActions items={quickActions} onSelect={handleAction} />
        <NearbyPlaces
          items={nearbyPlaces}
          onSelect={setSelectedId}
          onViewAll={handleViewAll}
        />
        <WeatherCard data={weather} />
        <CampusBanner />
      </div>
    </div>
  );
}

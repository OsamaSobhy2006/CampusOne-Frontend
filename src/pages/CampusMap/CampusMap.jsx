import { useEffect, useId, useMemo, useRef, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import L from "leaflet";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  CircleMarker,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import {
  Map as MapIcon,
  Search,
  ArrowRight,
  ArrowLeftRight,
  Navigation,
  Navigation2,
  Plus,
  Minus,
  Locate,
  MapPin,
  Route,
  Landmark,
  ShieldCheck,
  Phone,
  Sparkles,
  X,
  Loader2,
} from "lucide-react";
import "./CampusMap.css";

const BANNER_IMAGE =
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80";

const CAMPUS_CENTER = [30.5894, 31.4823];
const DEFAULT_ZOOM = 16;
const FOCUS_ZOOM = 17;
const MIN_ZOOM = 12;
const MAX_ZOOM = 19;

const TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const ROUTE_API = "https://routing.openstreetmap.de/routed-foot/route/v1/foot";
const SEARCH_API = "https://photon.komoot.io/api/";

const MIN_CHARS = 2;
const DEBOUNCE_MS = 300;
const NOTICE_MS = 5000;
const ARABIC_LETTERS = /[\u0600-\u06FF]/;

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

const formatDistance = (meters) =>
  meters < 1000
    ? `${Math.max(10, Math.round(meters / 10) * 10)} m`
    : `${(meters / 1000).toFixed(1)} km`;

const getPosition = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("unsupported"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => resolve([p.coords.latitude, p.coords.longitude]),
      reject,
      { enableHighAccuracy: true, timeout: 10000 },
    );
  });

const fetchRoute = async (from, to) => {
  const url = `${ROUTE_API}/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("route");
  const data = await response.json();
  const best = data.routes && data.routes[0];
  if (!best) throw new Error("route");
  return {
    path: best.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
    distance: best.distance,
    duration: best.duration,
  };
};

const describeError = (err, fallback) => {
  if (err && err.code === 1)
    return "Allow location access to use this feature.";
  if (err && err.message === "unsupported")
    return "Location is not available on this device.";
  return fallback;
};

const toSuggestion = (feature) => {
  const p = feature.properties || {};
  const coords = feature.geometry && feature.geometry.coordinates;
  if (!coords) return null;
  const street = p.street
    ? [p.street, p.housenumber].filter(Boolean).join(" ")
    : "";
  const title = p.name || street || p.city || p.state || p.country;
  if (!title) return null;
  const subtitle = [street, p.district, p.city, p.state, p.country]
    .filter((part, i, all) => part && part !== title && all.indexOf(part) === i)
    .join(ARABIC_LETTERS.test(title) ? "، " : ", ");
  const bounds = p.extent
    ? [
        [p.extent[3], p.extent[0]],
        [p.extent[1], p.extent[2]],
      ]
    : null;
  return {
    id: `${p.osm_type || ""}${p.osm_id || title}`,
    title,
    subtitle,
    position: [coords[1], coords[0]],
    bounds,
  };
};

const fetchSuggestions = async (text, signal) => {
  const params = new URLSearchParams({
    q: text,
    limit: "6",
    lat: String(CAMPUS_CENTER[0]),
    lon: String(CAMPUS_CENTER[1]),
  });
  if (!ARABIC_LETTERS.test(text)) params.set("lang", "en");
  const response = await fetch(`${SEARCH_API}?${params}`, { signal });
  if (!response.ok) throw new Error("search");
  const data = await response.json();
  const seen = new Set();
  return (data.features || []).map(toSuggestion).filter((s) => {
    if (!s) return false;
    const key = `${s.title}|${s.subtitle}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const buildPlaceIcon = (title, kind) =>
  L.divIcon({
    className: "cm-marker",
    iconSize: [0, 0],
    html: renderToStaticMarkup(
      <span className={`cm-pin cm-pin--${kind}`}>
        <span className="cm-pin__dot">
          <MapPin size={13} />
        </span>
        <span className="cm-pin__label">{title}</span>
      </span>,
    ),
  });

const myLocationPlace = (position) => ({
  id: "my-location",
  title: "My location",
  subtitle: "",
  position,
  bounds: null,
  mine: true,
});

function Highlight({ text, query }) {
  const q = query.trim();
  const index = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (index < 0) return text;
  return (
    <>
      {text.slice(0, index)}
      <mark className="cm-suggest__mark">
        {text.slice(index, index + q.length)}
      </mark>
      {text.slice(index + q.length)}
    </>
  );
}

function usePlaceSearch(value, onSelect) {
  const [text, setText] = useState(value ? value.title : "");
  const [open, setOpen] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState(false);
  const [searchedText, setSearchedText] = useState("");
  const trimmed = text.trim();

  useEffect(() => {
    setText(value ? value.title : "");
  }, [value]);

  useEffect(() => {
    if (!open || trimmed.length < MIN_CHARS) {
      setSuggestions([]);
      setSearching(false);
      return undefined;
    }
    const controller = new AbortController();
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const results = await fetchSuggestions(trimmed, controller.signal);
        setSuggestions(results);
        setError(false);
        setSearchedText(trimmed);
        setActiveIndex(-1);
      } catch (err) {
        if (err.name !== "AbortError") {
          setSuggestions([]);
          setError(true);
        }
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed, open]);

  const pick = (s) => {
    setText(s.title);
    setOpen(false);
    setSuggestions([]);
    setActiveIndex(-1);
    onSelect(s);
  };

  const change = (next) => {
    setText(next);
    setOpen(true);
    setActiveIndex(-1);
    if (!next.trim()) setSuggestions([]);
  };

  const clear = () => {
    setText("");
    setSuggestions([]);
    setActiveIndex(-1);
    setOpen(false);
    onSelect(null);
  };

  const keyDown = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!suggestions.length) return;
      e.preventDefault();
      setOpen(true);
      const count = suggestions.length;
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((i) =>
        i === -1 && step === -1 ? count - 1 : (i + step + count) % count,
      );
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (trimmed.length < MIN_CHARS) return;
    if (searchedText === trimmed && suggestions.length) {
      pick(suggestions[activeIndex >= 0 ? activeIndex : 0]);
      return;
    }
    setSearching(true);
    try {
      const results = await fetchSuggestions(trimmed);
      if (results[0]) {
        pick(results[0]);
      } else {
        setSuggestions([]);
        setSearchedText(trimmed);
        setError(false);
        setOpen(true);
      }
    } catch {
      setError(true);
      setOpen(true);
    } finally {
      setSearching(false);
    }
  };

  return {
    text,
    trimmed,
    open,
    suggestions,
    activeIndex,
    searching,
    error,
    showEmpty: searchedText === trimmed && suggestions.length === 0 && !error,
    setOpen,
    setActiveIndex,
    pick,
    change,
    clear,
    keyDown,
    submit,
  };
}

function PlaceSearch({
  value,
  onSelect,
  placeholder,
  label,
  variant = "main",
  placement = "bottom",
  leading,
  trailing,
}) {
  const uid = useId();
  const wrapRef = useRef(null);
  const s = usePlaceSearch(value, onSelect);
  const { setOpen, activeIndex } = s;

  useEffect(() => {
    const handleDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target))
        setOpen(false);
    };
    document.addEventListener("mousedown", handleDown);
    return () => document.removeEventListener("mousedown", handleDown);
  }, [setOpen]);

  useEffect(() => {
    if (activeIndex < 0) return;
    const el = document.getElementById(`${uid}-option-${activeIndex}`);
    if (el) el.scrollIntoView({ block: "nearest" });
  }, [activeIndex, uid]);

  const ready = s.trimmed.length >= MIN_CHARS;
  const showList =
    s.open &&
    ready &&
    (s.suggestions.length > 0 || s.searching || s.error || s.showEmpty);
  const listId = `${uid}-list`;

  return (
    <div className={`cm-search-wrap cm-search-wrap--${variant}`} ref={wrapRef}>
      <form
        className={`cm-search cm-search--${variant}`}
        onSubmit={s.submit}
        role="search"
      >
        {leading || (
          <Search size={18} className="cm-search__icon" aria-hidden="true" />
        )}
        <input
          type="text"
          className="cm-search__input"
          placeholder={placeholder}
          value={s.text}
          onChange={(e) => s.change(e.target.value)}
          onKeyDown={s.keyDown}
          onFocus={() => s.setOpen(true)}
          role="combobox"
          aria-label={label}
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            s.activeIndex >= 0 ? `${uid}-option-${s.activeIndex}` : undefined
          }
          autoComplete="off"
          dir="auto"
        />
        {s.searching && (
          <Loader2
            size={16}
            className="cm-spin cm-search__spinner"
            aria-hidden="true"
          />
        )}
        {s.text && (
          <button
            type="button"
            className="cm-search__clear"
            onClick={s.clear}
            aria-label="Clear"
          >
            <X size={14} />
          </button>
        )}
        {trailing}
      </form>

      {showList && (
        <ul
          className={`cm-suggest cm-suggest--${placement}`}
          id={listId}
          role="listbox"
        >
          {s.suggestions.map((item, i) => (
            <li
              key={item.id}
              id={`${uid}-option-${i}`}
              role="option"
              dir="auto"
              aria-selected={i === s.activeIndex}
              className={`cm-suggest__item${i === s.activeIndex ? " cm-suggest__item--active" : ""}`}
              onMouseDown={(e) => {
                e.preventDefault();
                s.pick(item);
              }}
              onMouseEnter={() => s.setActiveIndex(i)}
            >
              <span className="cm-suggest__icon">
                <MapPin size={15} />
              </span>
              <span className="cm-suggest__text">
                <span className="cm-suggest__title">
                  <Highlight text={item.title} query={s.text} />
                </span>
                {item.subtitle && (
                  <span className="cm-suggest__sub">{item.subtitle}</span>
                )}
              </span>
            </li>
          ))}

          {s.suggestions.length === 0 && s.searching && (
            <li className="cm-suggest__status">Searching...</li>
          )}
          {s.suggestions.length === 0 && !s.searching && s.error && (
            <li className="cm-suggest__status">
              Couldn't load suggestions. Check your connection.
            </li>
          )}
          {s.suggestions.length === 0 &&
            !s.searching &&
            !s.error &&
            s.showEmpty && (
              <li className="cm-suggest__status">No places found.</li>
            )}
        </ul>
      )}
    </div>
  );
}

function PageHeader() {
  return (
    <header className="cm-header">
      <div className="cm-header__row">
        <MapIcon size={23} className="cm-header__icon" />
        <h1 className="cm-header__title">Campus Map</h1>
      </div>
      <p className="cm-header__sub">
        Explore the university map, find buildings, services and get directions
        easily.
      </p>
    </header>
  );
}

function ZoomTracker({ onZoom }) {
  const map = useMapEvents({ zoomend: () => onZoom(map.getZoom()) });
  return null;
}

function MapView({
  origin,
  destination,
  originIcon,
  destinationIcon,
  userPos,
  route,
  zoom,
  notice,
  onReady,
  onZoomChange,
  onZoomIn,
  onZoomOut,
  onReset,
  onLocate,
}) {
  return (
    <section className="cm-map" aria-label="Campus map">
      <MapContainer
        ref={onReady}
        className="cm-map__leaflet"
        center={CAMPUS_CENTER}
        zoom={DEFAULT_ZOOM}
        minZoom={MIN_ZOOM}
        maxZoom={MAX_ZOOM}
        zoomControl={false}
        scrollWheelZoom
      >
        <TileLayer
          url={TILE_URL}
          attribution={TILE_ATTRIBUTION}
          maxZoom={MAX_ZOOM}
        />
        <ZoomTracker onZoom={onZoomChange} />

        {route && (
          <Polyline
            positions={route.path}
            pathOptions={{ color: "#4a5be0", weight: 6, opacity: 0.85 }}
          />
        )}

        {userPos && (
          <CircleMarker
            center={userPos}
            radius={9}
            pathOptions={{
              color: "#ffffff",
              weight: 3,
              fillColor: "#2f6df0",
              fillOpacity: 1,
            }}
          />
        )}

        {origin && !origin.mine && originIcon && (
          <Marker
            position={origin.position}
            icon={originIcon}
            title={origin.title}
          />
        )}
        {destination && destinationIcon && (
          <Marker
            position={destination.position}
            icon={destinationIcon}
            title={destination.title}
          />
        )}
      </MapContainer>

      <button
        type="button"
        className="cm-map__compass"
        onClick={onReset}
        aria-label="Reset map view"
      >
        <Navigation2 size={18} />
      </button>

      {notice && (
        <p className="cm-map__toast" role="status">
          {notice}
        </p>
      )}

      <div className="cm-zoom">
        <button
          type="button"
          onClick={onZoomIn}
          disabled={zoom >= MAX_ZOOM}
          aria-label="Zoom in"
        >
          <Plus size={17} />
        </button>
        <button
          type="button"
          onClick={onZoomOut}
          disabled={zoom <= MIN_ZOOM}
          aria-label="Zoom out"
        >
          <Minus size={17} />
        </button>
        <button type="button" onClick={onLocate} aria-label="Show my location">
          <Locate size={17} />
        </button>
      </div>

      {destination && (
        <div className="cm-selected">
          <MapPin size={18} className="cm-selected__icon" />
          <div className="cm-selected__text">
            <span className="cm-selected__label">Selected location</span>
            <span className="cm-selected__name">{destination.title}</span>
          </div>
        </div>
      )}
    </section>
  );
}

function DirectionsPanel({
  origin,
  destination,
  route,
  loading,
  onOriginSelect,
  onDestinationSelect,
  onUseMyLocation,
  onSwap,
  onToggle,
}) {
  let message = "Choose where you are going, then start navigation.";
  if (loading) message = "Finding the best walking route...";
  else if (route)
    message = `Your route is ready · ${formatDistance(route.distance)} · ${Math.max(1, Math.round(route.duration / 60))} min walk`;
  else if (destination)
    message = "Start navigation to see the walking route on the map.";

  return (
    <section className="cm-directions">
      <div className="cm-directions__head">
        <Route size={20} className="cm-directions__icon" />
        <div className="cm-directions__text">
          <h2 className="cm-directions__title">
            {destination ? `Directions to ${destination.title}` : "Directions"}
          </h2>
          <p className="cm-directions__sub">{message}</p>
        </div>
      </div>

      <div className="cm-directions__row">
        <PlaceSearch
          variant="field"
          placement="top"
          value={origin}
          onSelect={onOriginSelect}
          placeholder="From: my location"
          label="Starting point"
          leading={<span className="cm-badge cm-badge--from">A</span>}
          trailing={
            <button
              type="button"
              className="cm-search__action"
              onClick={onUseMyLocation}
              aria-label="Use my location as the starting point"
            >
              <Locate size={15} />
            </button>
          }
        />

        <button
          type="button"
          className="cm-directions__swap"
          onClick={onSwap}
          aria-label="Swap start and destination"
        >
          <ArrowLeftRight size={16} />
        </button>

        <PlaceSearch
          variant="field"
          placement="top"
          value={destination}
          onSelect={onDestinationSelect}
          placeholder="To: destination"
          label="Destination"
          leading={<span className="cm-badge cm-badge--to">B</span>}
        />

        <button
          type="button"
          className={`cm-directions__btn${route ? " cm-directions__btn--stop" : ""}`}
          onClick={onToggle}
          disabled={loading || (!route && !destination)}
        >
          {route ? <X size={14} /> : <Navigation size={14} />}
          {loading
            ? "Finding route..."
            : route
              ? "End Navigation"
              : "Start Navigation"}
        </button>
      </div>
    </section>
  );
}

function QuickActions({ items, onSelect }) {
  return (
    <section className="cm-card">
      <div className="cm-card__header">
        <h2 className="cm-card__title">Quick Actions</h2>
        <ArrowRight size={15} className="cm-card__arrow cm-flip" />
      </div>
      <div className="cm-actions">
        {items.map(({ id, label, icon: Icon, to }) => (
          <button
            key={id}
            type="button"
            className="cm-action"
            onClick={() => onSelect(to)}
          >
            <span className="cm-action__icon">
              <Icon size={17} />
            </span>
            <span className="cm-action__row">
              <span className="cm-action__label">{label}</span>
              <ArrowRight size={13} className="cm-flip" />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

function WeatherCard({ data }) {
  return (
    <section className="cm-card cm-weather">
      <div className="cm-weather__top">
        <Sparkles size={22} className="cm-weather__icon" />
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

export default function CampusMap() {
  const [map, setMap] = useState(null);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [origin, setOrigin] = useState(null);
  const [destination, setDestination] = useState(null);
  const [userPos, setUserPos] = useState(null);
  const [route, setRoute] = useState(null);
  const [navLoading, setNavLoading] = useState(false);
  const [notice, setNotice] = useState("");

  const originIcon = useMemo(
    () => (origin ? buildPlaceIcon(origin.title, "from") : null),
    [origin],
  );
  const destinationIcon = useMemo(
    () => (destination ? buildPlaceIcon(destination.title, "to") : null),
    [destination],
  );

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(""), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  const clearRoute = () => setRoute(null);

  const showPlace = (place) => {
    if (!map || !place) return;
    if (place.bounds)
      map.fitBounds(place.bounds, { maxZoom: 18, padding: [40, 40] });
    else map.flyTo(place.position, FOCUS_ZOOM, { duration: 0.8 });
  };

  const handleDestinationSelect = (place) => {
    setDestination(place);
    clearRoute();
    showPlace(place);
  };

  const handleOriginSelect = (place) => {
    setOrigin(place);
    clearRoute();
    showPlace(place);
  };

  const handleReset = () => {
    if (map) map.flyTo(CAMPUS_CENTER, DEFAULT_ZOOM, { duration: 0.8 });
  };

  const locateUser = async () => {
    const pos = await getPosition();
    setUserPos(pos);
    return pos;
  };

  const handleLocate = async () => {
    setNotice("");
    try {
      const pos = await locateUser();
      if (map)
        map.flyTo(pos, Math.max(map.getZoom(), FOCUS_ZOOM), { duration: 0.8 });
    } catch (err) {
      setNotice(
        describeError(err, "Couldn't get your location. Please try again."),
      );
    }
  };

  const handleUseMyLocation = async () => {
    setNotice("");
    try {
      const pos = await locateUser();
      setOrigin(myLocationPlace(pos));
      clearRoute();
      if (map)
        map.flyTo(pos, Math.max(map.getZoom(), FOCUS_ZOOM), { duration: 0.8 });
    } catch (err) {
      setNotice(
        describeError(err, "Couldn't get your location. Please try again."),
      );
    }
  };

  const handleSwap = () => {
    if (!destination || !origin) {
      setNotice("Choose both a start and a destination to swap them.");
      return;
    }
    setOrigin(destination);
    setDestination(origin);
    clearRoute();
  };

  const handleNavigation = async () => {
    if (route) {
      clearRoute();
      return;
    }
    if (!destination || !map) return;
    setNavLoading(true);
    setNotice("");
    try {
      let from = origin ? origin.position : null;
      if (!from) {
        from = await locateUser();
        setOrigin(myLocationPlace(from));
      }
      const result = await fetchRoute(from, destination.position);
      setRoute(result);
      map.fitBounds(result.path, { padding: [60, 60] });
    } catch (err) {
      setNotice(
        describeError(
          err,
          "Couldn't find a route right now. Please try again.",
        ),
      );
    } finally {
      setNavLoading(false);
    }
  };

  const handleAction = (to) => console.log("Navigate to:", to);

  return (
    <div className="cm-root">
      <div className="cm-page">
        <div className="cm-main">
          <PageHeader />

          <PlaceSearch
            value={destination}
            onSelect={handleDestinationSelect}
            placeholder="Search for a building, service or location..."
            label="Search the campus map"
          />

          <MapView
            origin={origin}
            destination={destination}
            originIcon={originIcon}
            destinationIcon={destinationIcon}
            userPos={userPos}
            route={route}
            zoom={zoom}
            notice={notice}
            onReady={setMap}
            onZoomChange={setZoom}
            onZoomIn={() => map && map.zoomIn()}
            onZoomOut={() => map && map.zoomOut()}
            onReset={handleReset}
            onLocate={handleLocate}
          />

          <DirectionsPanel
            origin={origin}
            destination={destination}
            route={route}
            loading={navLoading}
            onOriginSelect={handleOriginSelect}
            onDestinationSelect={handleDestinationSelect}
            onUseMyLocation={handleUseMyLocation}
            onSwap={handleSwap}
            onToggle={handleNavigation}
          />
        </div>

        <div className="cm-side">
          <QuickActions items={quickActions} onSelect={handleAction} />
          <WeatherCard data={weather} />
          <CampusBanner />
        </div>
      </div>
    </div>
  );
}

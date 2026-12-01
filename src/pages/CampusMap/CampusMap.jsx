import { useEffect, useId, useMemo, useRef, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useNavigate } from "react-router";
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
  Sun,
  CloudSun,
  Cloud,
  CloudRain,
  CloudLightning,
  X,
  Loader2,
  Compass,
  Clock,
} from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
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
const WEATHER_API = "https://api.open-meteo.com/v1/forecast";

const MIN_CHARS = 2;
const DEBOUNCE_MS = 300;
const NOTICE_MS = 5000;
const ARABIC_LETTERS = /[\u0600-\u06FF]/;

const CAMPUS_PLACES = [
  {
    id: "zag-main-gate",
    category: "gates",
    position: [30.5878, 31.4839],
    title: { en: "Main Gate (Zagazig Univ.)", ar: "البوابة الرئيسية لجامعة الزقازيق" },
    subtitle: { en: "Primary campus entrance, Zagazig", ar: "المدخل الرئيسي للحرم الجامعي، الزقازيق" },
    hours: { en: "Open 24/7", ar: "مفتوح ٢٤ ساعة" },
  },
  {
    id: "zag-computers",
    category: "faculties",
    position: [30.5906, 31.4834],
    title: { en: "Faculty of Computers & Information", ar: "كلية الحاسبات والمعلومات" },
    subtitle: { en: "Lecture halls, labs & CS departments", ar: "مدرجات ومعامل وأقسام علوم الحاسب" },
    hours: { en: "Sun–Thu · 8:00 AM – 4:00 PM", ar: "الأحد–الخميس · ٨:٠٠ ص – ٤:٠٠ م" },
  },
  {
    id: "zag-engineering",
    category: "faculties",
    position: [30.5919, 31.4808],
    title: { en: "Faculty of Engineering", ar: "كلية الهندسة" },
    subtitle: { en: "Engineering complex & workshops", ar: "مجمع كليات الهندسة والورش" },
    hours: { en: "Sun–Thu · 8:00 AM – 4:00 PM", ar: "الأحد–الخميس · ٨:٠٠ ص – ٤:٠٠ م" },
  },
  {
    id: "zag-science",
    category: "faculties",
    position: [30.5897, 31.4802],
    title: { en: "Faculty of Science", ar: "كلية العلوم" },
    subtitle: { en: "Science buildings & laboratories", ar: "مباني الكلية والمعامل العلمية" },
    hours: { en: "Sun–Thu · 8:00 AM – 4:00 PM", ar: "الأحد–الخميس · ٨:٠٠ ص – ٤:٠٠ م" },
  },
  {
    id: "zag-library",
    category: "services",
    position: [30.5892, 31.4825],
    title: { en: "Central University Library", ar: "المكتبة المركزية للجامعة" },
    subtitle: { en: "Study halls, references & digital archives", ar: "قاعات الاطلاع والمراجع والأرشيف الرقمي" },
    hours: { en: "Sat–Thu · 8:30 AM – 6:00 PM", ar: "السبت–الخميس · ٨:٣٠ ص – ٦:٠٠ م" },
  },
  {
    id: "zag-student-affairs",
    category: "services",
    position: [30.5884, 31.4818],
    title: { en: "Student Affairs & Administration", ar: "شؤون الطلاب والإدارة المركزية" },
    subtitle: { en: "Registration, certificates & student services", ar: "التسجيل والشهادات والخدمات الطلابية" },
    hours: { en: "Sun–Thu · 8:30 AM – 2:30 PM", ar: "الأحد–الخميس · ٨:٣٠ ص – ٢:٣٠ م" },
  },
  {
    id: "zag-hospitals",
    category: "medical",
    position: [30.5861, 31.4796],
    title: { en: "Zagazig University Hospitals", ar: "مستشفيات جامعة الزقازيق" },
    subtitle: { en: "Medical center & urgent care access", ar: "المركز الطبي والطوارئ الجامعية" },
    hours: { en: "Open 24/7", ar: "مفتوح ٢٤ ساعة" },
  },
  {
    id: "zag-stadium",
    category: "sports",
    position: [30.5927, 31.4847],
    title: { en: "University Stadium & Sports Complex", ar: "الاستاد الرياضي والمجمع الأولمبي" },
    subtitle: { en: "Football pitch, athletics & student clubs", ar: "الملعب الرئيسي وأنشطة الأندية الرياضية" },
    hours: { en: "Daily · 9:00 AM – 8:00 PM", ar: "يومياً · ٩:٠٠ ص – ٨:٠٠ م" },
  },
];

const WMO_CONDITIONS = {
  0: { en: "Clear Sky", ar: "سماء صافية", icon: "sun" },
  1: { en: "Mainly Clear", ar: "صافٍ غالباً", icon: "cloud-sun" },
  2: { en: "Partly Cloudy", ar: "غائم جزئياً", icon: "cloud-sun" },
  3: { en: "Overcast", ar: "غائم كلياً", icon: "cloud" },
  45: { en: "Foggy", ar: "ضباب", icon: "cloud" },
  48: { en: "Rime Fog", ar: "ضباب متجمد", icon: "cloud" },
  51: { en: "Light Drizzle", ar: "رذاذ خفيف", icon: "rain" },
  53: { en: "Moderate Drizzle", ar: "رذاذ متوسط", icon: "rain" },
  55: { en: "Dense Drizzle", ar: "رذاذ كثيف", icon: "rain" },
  61: { en: "Light Rain", ar: "أمطار خفيفة", icon: "rain" },
  63: { en: "Moderate Rain", ar: "أمطار متوسطة", icon: "rain" },
  65: { en: "Heavy Rain", ar: "أمطار غزيرة", icon: "rain" },
  80: { en: "Rain Showers", ar: "زخات مطر", icon: "rain" },
  81: { en: "Moderate Showers", ar: "زخات متوسطة", icon: "rain" },
  82: { en: "Heavy Showers", ar: "زخات غزيرة", icon: "rain" },
  95: { en: "Thunderstorm", ar: "عاصفة رعدية", icon: "storm" },
};

const TRANSLATIONS = {
  en: {
    pageTitle: "Campus Map",
    pageSub: "Explore Zagazig University map, find buildings, services and get walking directions easily.",
    searchPlaceholder: "Search for a building, faculty, service or location...",
    searchLabel: "Search the campus map",
    fromPlaceholder: "From: my location",
    fromLabel: "Starting point",
    toPlaceholder: "To: destination",
    toLabel: "Destination",
    useMyLocTitle: "Use my location as starting point",
    swapTitle: "Swap start and destination",
    clearLabel: "Clear",
    searching: "Searching...",
    searchError: "Couldn't load suggestions. Check your connection.",
    noPlaces: "No places found.",
    myLocation: "My location",
    campusBadge: "Campus",
    categories: {
      all: "All Spots",
      faculties: "Faculties",
      services: "Library & Services",
      gates: "Gates",
      medical: "Medical",
      sports: "Sports",
    },
    selectedLabel: "Selected location",
    setFromBtn: "Set as From",
    goToBtn: "Go Here",
    directionsTitle: "Directions",
    directionsTo: (name) => `Directions to ${name}`,
    dirIdle: "Choose where you are going, then start navigation.",
    dirLoading: "Finding the best walking route...",
    dirSelected: "Start navigation to see the walking route on the map.",
    dirReady: (dist, mins) => `Route ready · ${dist} · ${mins} min walk`,
    startNav: "Start Navigation",
    findingRoute: "Finding route...",
    endNav: "End Navigation",
    quickActionsTitle: "Quick Actions",
    quickActions: [
      { id: "sos", label: "Emergency SOS", icon: ShieldCheck, to: "/emergency" },
      { id: "lost", label: "Lost & Found", icon: Search, to: "/lost-found" },
      { id: "services", label: "University Services", icon: Landmark, to: "/university-services" },
      { id: "contact", label: "Contact Us", icon: Phone, to: "/university-services" },
    ],
    weather: {
      place: "Zagazig University",
      fallbackCondition: "Clear Sky",
      loadingText: "Updating weather...",
      unavailableText: "Live weather unavailable",
      humidityLabel: "Humidity",
      windLabel: "Wind",
      uvLabel: "UV Index",
      windUnit: "km/h",
    },
    bannerLines: ["Your Campus", "Your Community"],
    errors: {
      permission: "Allow location access to use this feature.",
      unsupported: "Location is not available on this device.",
      locationFailed: "Couldn't get your location. Please try again.",
      routeFailed: "Couldn't find a route right now. Please try again.",
      swapMissing: "Choose both a start and a destination to swap them.",
    },
    mapAria: "Zagazig University campus map",
    resetAria: "Reset map view",
    zoomInAria: "Zoom in",
    zoomOutAria: "Zoom out",
    locateAria: "Show my location",
  },
  ar: {
    pageTitle: "خريطة الحرم الجامعي",
    pageSub: "استكشف خريطة جامعة الزقازيق واعثر على الكليات والخدمات واحصل على مسارات المشي بسهولة.",
    searchPlaceholder: "ابحث عن كلية، مبنى، خدمة أو مكان...",
    searchLabel: "البحث في خريطة الحرم الجامعي",
    fromPlaceholder: "من: موقعي الحالي",
    fromLabel: "نقطة البداية",
    toPlaceholder: "إلى: الوجهة المطلوبة",
    toLabel: "الوجهة",
    useMyLocTitle: "استخدام موقعي الحالي كنقطة بداية",
    swapTitle: "تبديل نقطة البداية والوجهة",
    clearLabel: "مسح",
    searching: "جاري البحث...",
    searchError: "تعذر تحميل الاقتراحات. تحقق من اتصالك بالإنترنت.",
    noPlaces: "لم يتم العثور على أماكن مطابقة.",
    myLocation: "موقعي الحالي",
    campusBadge: "الحرم الجامعي",
    categories: {
      all: "كل الأماكن",
      faculties: "الكليات",
      services: "المكتبة والخدمات",
      gates: "البوابات",
      medical: "الخدمات الطبية",
      sports: "الرياضة",
    },
    selectedLabel: "الموقع المحدد",
    setFromBtn: "اجعله البداية",
    goToBtn: "اذهب هنا",
    directionsTitle: "الاتجاهات",
    directionsTo: (name) => `الاتجاهات إلى ${name}`,
    dirIdle: "اختر وجهتك أولاً ثم ابدأ الملاحة.",
    dirLoading: "جاري حساب أفضل مسار للمشي...",
    dirSelected: "ابدأ الملاحة لعرض مسار المشي على الخريطة.",
    dirReady: (dist, mins) => `المسار جاهز · ${dist} · ${mins} د مشي`,
    startNav: "بدء الملاحة",
    findingRoute: "جاري البحث عن مسار...",
    endNav: "إنهاء الملاحة",
    quickActionsTitle: "إجراءات سريعة",
    quickActions: [
      { id: "sos", label: "طوارئ SOS", icon: ShieldCheck, to: "/emergency" },
      { id: "lost", label: "المفقودات", icon: Search, to: "/lost-found" },
      { id: "services", label: "خدمات الجامعة", icon: Landmark, to: "/university-services" },
      { id: "contact", label: "تواصل معنا", icon: Phone, to: "/university-services" },
    ],
    weather: {
      place: "جامعة الزقازيق",
      fallbackCondition: "سماء صافية",
      loadingText: "جاري تحديث الطقس...",
      unavailableText: "الطقس المباشر غير متاح",
      humidityLabel: "الرطوبة",
      windLabel: "الرياح",
      uvLabel: "الأشعة",
      windUnit: "كم/س",
    },
    bannerLines: ["حرمك الجامعي", "مجتمعك المتكامل"],
    errors: {
      permission: "يرجى السماح بالوصول إلى الموقع لاستخدام هذه الميزة.",
      unsupported: "خدمة تحديد الموقع غير مدعومة على هذا الجهاز.",
      locationFailed: "تعذر تحديد موقعك. حاول مرة أخرى.",
      routeFailed: "تعذر إيجاد مسار حالياً. حاول مرة أخرى.",
      swapMissing: "اختر نقطة البداية والوجهة معاً للتبديل بينهما.",
    },
    mapAria: "خريطة حرم جامعة الزقازيق",
    resetAria: "إعادة ضبط الخريطة",
    zoomInAria: "تكبير",
    zoomOutAria: "تصغير",
    locateAria: "إظهار موقعي",
  },
};

const formatDistance = (meters, isAr) => {
  if (meters < 1000) {
    const val = Math.max(10, Math.round(meters / 10) * 10);
    return isAr ? `${val} م` : `${val} m`;
  }
  const km = (meters / 1000).toFixed(1);
  return isAr ? `${km} كم` : `${km} km`;
};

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

const fetchLiveWeather = async ([lat, lon], signal) => {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m",
    daily: "uv_index_max",
    timezone: "Africa/Cairo",
    forecast_days: "1",
  });
  const response = await fetch(`${WEATHER_API}?${params}`, { signal });
  if (!response.ok) throw new Error("weather");
  const data = await response.json();
  const cur = data.current;
  if (!cur) throw new Error("weather");

  const uvRaw = data.daily?.uv_index_max?.[0];
  return {
    temp: Math.round(cur.temperature_2m),
    humidity: Math.round(cur.relative_humidity_2m),
    windSpeed: Math.round(cur.wind_speed_10m),
    weatherCode: cur.weather_code,
    uvIndex: typeof uvRaw === "number" ? Math.round(uvRaw) : null,
  };
};

const describeError = (err, fallback, errors) => {
  if (err && err.code === 1) return errors.permission;
  if (err && err.message === "unsupported") return errors.unsupported;
  return fallback;
};

const toCampusSuggestion = (place, lang) => ({
  id: place.id,
  title: place.title[lang] || place.title.en,
  subtitle: place.subtitle[lang] || place.subtitle.en,
  hours: place.hours?.[lang] || place.hours?.en || "",
  category: place.category,
  position: place.position,
  bounds: null,
  isCampus: true,
});

const toExternalSuggestion = (feature) => {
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
    isCampus: false,
  };
};

const searchPlaces = async (text, lang, signal) => {
  const qLower = text.toLowerCase();
  const localMatches = CAMPUS_PLACES.filter((p) => {
    const en = `${p.title.en} ${p.subtitle.en}`.toLowerCase();
    const ar = `${p.title.ar} ${p.subtitle.ar}`.toLowerCase();
    return en.includes(qLower) || ar.includes(qLower) || text.includes(p.title.ar);
  }).map((p) => toCampusSuggestion(p, lang));

  const params = new URLSearchParams({
    q: text,
    limit: "5",
    lat: String(CAMPUS_CENTER[0]),
    lon: String(CAMPUS_CENTER[1]),
  });
  if (lang === "en" && !ARABIC_LETTERS.test(text)) {
    params.set("lang", "en");
  }

  const response = await fetch(`${SEARCH_API}?${params}`, { signal });
  if (!response.ok) {
    if (localMatches.length) return localMatches;
    throw new Error("search");
  }

  const data = await response.json();
  const seen = new Set(localMatches.map((m) => m.title.toLowerCase()));
  const externalMatches = (data.features || [])
    .map(toExternalSuggestion)
    .filter((s) => {
      if (!s) return false;
      const key = s.title.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

  return [...localMatches, ...externalMatches].slice(0, 7);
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

const myLocationPlace = (position, label) => ({
  id: "my-location",
  title: label,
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

function usePlaceSearch(value, onSelect, lang) {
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
        const results = await searchPlaces(trimmed, lang, controller.signal);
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
  }, [trimmed, open, lang]);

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
      const results = await searchPlaces(trimmed, lang);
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
  t,
  lang,
  variant = "main",
  placement = "bottom",
  leading,
  trailing,
}) {
  const uid = useId();
  const wrapRef = useRef(null);
  const s = usePlaceSearch(value, onSelect, lang);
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
            aria-label={t.clearLabel}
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
                  {item.isCampus && (
                    <span className="cm-suggest__tag">{t.campusBadge}</span>
                  )}
                </span>
                {item.subtitle && (
                  <span className="cm-suggest__sub">{item.subtitle}</span>
                )}
              </span>
            </li>
          ))}

          {s.suggestions.length === 0 && s.searching && (
            <li className="cm-suggest__status">{t.searching}</li>
          )}
          {s.suggestions.length === 0 && !s.searching && s.error && (
            <li className="cm-suggest__status">{t.searchError}</li>
          )}
          {s.suggestions.length === 0 &&
            !s.searching &&
            !s.error &&
            s.showEmpty && (
              <li className="cm-suggest__status">{t.noPlaces}</li>
            )}
        </ul>
      )}
    </div>
  );
}

function PageHeader({ t }) {
  return (
    <header className="cm-header">
      <div className="cm-header__row">
        <MapIcon size={23} className="cm-header__icon" />
        <h1 className="cm-header__title">{t.pageTitle}</h1>
      </div>
      <p className="cm-header__sub">{t.pageSub}</p>
    </header>
  );
}

function CategoryBar({ activeCategory, onSelectCategory, t }) {
  const keys = Object.keys(t.categories);
  return (
    <div className="cm-cats" role="tablist" aria-label={t.categories.all}>
      {keys.map((key) => (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={activeCategory === key}
          className={`cm-cat${activeCategory === key ? " cm-cat--active" : ""}`}
          onClick={() => onSelectCategory(key)}
        >
          {t.categories[key]}
        </button>
      ))}
    </div>
  );
}

function ZoomTracker({ onZoom }) {
  const map = useMapEvents({ zoomend: () => onZoom(map.getZoom()) });
  return null;
}

function MapView({
  t,
  lang,
  campusPins,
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
  onSelectDestination,
  onSetOrigin,
  onStartRouteTo,
}) {
  const campusIcon = useMemo(
    () =>
      L.divIcon({
        className: "cm-marker",
        iconSize: [0, 0],
        html: renderToStaticMarkup(
          <span className="cm-pin cm-pin--campus">
            <span className="cm-pin__dot">
              <Compass size={12} />
            </span>
          </span>,
        ),
      }),
    [],
  );

  return (
    <section className="cm-map" aria-label={t.mapAria}>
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

        {campusPins.map((spot) => {
          const title = spot.title[lang] || spot.title.en;
          const subtitle = spot.subtitle[lang] || spot.subtitle.en;
          const hours = spot.hours?.[lang] || spot.hours?.en || "";
          const placeObj = {
            id: spot.id,
            title,
            subtitle,
            hours,
            position: spot.position,
            bounds: null,
            isCampus: true,
          };
          return (
            <Marker
              key={spot.id}
              position={spot.position}
              icon={campusIcon}
              title={title}
              eventHandlers={{
                click: () => onSelectDestination(placeObj),
              }}
            />
          );
        })}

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
        aria-label={t.resetAria}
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
          aria-label={t.zoomInAria}
        >
          <Plus size={17} />
        </button>
        <button
          type="button"
          onClick={onZoomOut}
          disabled={zoom <= MIN_ZOOM}
          aria-label={t.zoomOutAria}
        >
          <Minus size={17} />
        </button>
        <button type="button" onClick={onLocate} aria-label={t.locateAria}>
          <Locate size={17} />
        </button>
      </div>

      {destination && (
        <div className="cm-selected">
          <MapPin size={18} className="cm-selected__icon" />
          <div className="cm-selected__text">
            <span className="cm-selected__label">{t.selectedLabel}</span>
            <span className="cm-selected__name">{destination.title}</span>
            {destination.hours && (
              <span className="cm-selected__meta">
                <Clock size={11} />
                {destination.hours}
              </span>
            )}
          </div>
          <div className="cm-selected__actions">
            <button
              type="button"
              className="cm-selected__chip"
              onClick={() => onSetOrigin(destination)}
            >
              {t.setFromBtn}
            </button>
            <button
              type="button"
              className="cm-selected__chip cm-selected__chip--primary"
              onClick={() => onStartRouteTo(destination)}
            >
              {t.goToBtn}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function DirectionsPanel({
  t,
  lang,
  isAr,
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
  let message = t.dirIdle;
  if (loading) message = t.dirLoading;
  else if (route) {
    const dist = formatDistance(route.distance, isAr);
    const mins = Math.max(1, Math.round(route.duration / 60));
    message = t.dirReady(dist, mins);
  } else if (destination) message = t.dirSelected;

  return (
    <section className="cm-directions">
      <div className="cm-directions__head">
        <Route size={20} className="cm-directions__icon" />
        <div className="cm-directions__text">
          <h2 className="cm-directions__title">
            {destination ? t.directionsTo(destination.title) : t.directionsTitle}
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
          placeholder={t.fromPlaceholder}
          label={t.fromLabel}
          t={t}
          lang={lang}
          leading={<span className="cm-badge cm-badge--from">A</span>}
          trailing={
            <button
              type="button"
              className="cm-search__action"
              onClick={onUseMyLocation}
              aria-label={t.useMyLocTitle}
            >
              <Locate size={15} />
            </button>
          }
        />

        <button
          type="button"
          className="cm-directions__swap"
          onClick={onSwap}
          aria-label={t.swapTitle}
        >
          <ArrowLeftRight size={16} />
        </button>

        <PlaceSearch
          variant="field"
          placement="top"
          value={destination}
          onSelect={onDestinationSelect}
          placeholder={t.toPlaceholder}
          label={t.toLabel}
          t={t}
          lang={lang}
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
            ? t.findingRoute
            : route
              ? t.endNav
              : t.startNav}
        </button>
      </div>
    </section>
  );
}

function QuickActions({ title, items, onSelect }) {
  return (
    <section className="cm-card">
      <div className="cm-card__header">
        <h2 className="cm-card__title">{title}</h2>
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

function WeatherIcon({ kind }) {
  switch (kind) {
    case "sun":
      return <Sun size={24} className="cm-weather__icon cm-weather__icon--sun" />;
    case "cloud":
      return <Cloud size={24} className="cm-weather__icon" />;
    case "rain":
      return <CloudRain size={24} className="cm-weather__icon" />;
    case "storm":
      return <CloudLightning size={24} className="cm-weather__icon" />;
    default:
      return <CloudSun size={24} className="cm-weather__icon" />;
  }
}

function WeatherCard({ labels, lang }) {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setFailed(false);

    fetchLiveWeather(CAMPUS_CENTER, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setWeather(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (err.name !== "AbortError" && !controller.signal.aborted) {
          setFailed(true);
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  const wmo = weather ? WMO_CONDITIONS[weather.weatherCode] : null;
  const conditionText = loading
    ? labels.loadingText
    : failed || !weather
      ? labels.unavailableText
      : wmo?.[lang] || wmo?.en || labels.fallbackCondition;

  const stats = [
    {
      label: labels.humidityLabel,
      value: weather ? `${weather.humidity}%` : "--",
    },
    {
      label: labels.windLabel,
      value: weather ? `${weather.windSpeed} ${labels.windUnit}` : "--",
    },
    {
      label: labels.uvLabel,
      value: weather && weather.uvIndex !== null ? String(weather.uvIndex) : "--",
    },
  ];

  return (
    <section className="cm-card cm-weather">
      <div className="cm-weather__top">
        <WeatherIcon kind={wmo?.icon} />
        <div className="cm-weather__info">
          <span className="cm-weather__place">{labels.place}</span>
          <span className="cm-weather__cond">{conditionText}</span>
        </div>
        <span className="cm-weather__temp">
          {weather ? `${weather.temp}°C` : "--°C"}
        </span>
      </div>
      <dl className="cm-weather__stats">
        {stats.map((s) => (
          <div key={s.label} className="cm-weather__stat">
            <dt>{s.label}</dt>
            <dd>{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function CampusBanner({ lines }) {
  return (
    <aside
      className="cm-banner"
      style={{ backgroundImage: `url(${BANNER_IMAGE})` }}
    >
      <div className="cm-banner__overlay" />
      <p className="cm-banner__text">
        {lines[0]}
        <br />
        {lines[1]}
      </p>
    </aside>
  );
}

export default function CampusMap() {
  const { language } = useLanguage();
  const lang = language === "ar" ? "ar" : "en";
  const isAr = lang === "ar";
  const t = TRANSLATIONS[lang];
  const navigate = useNavigate();

  const [map, setMap] = useState(null);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [activeCategory, setActiveCategory] = useState("all");
  const [origin, setOrigin] = useState(null);
  const [destination, setDestination] = useState(null);
  const [userPos, setUserPos] = useState(null);
  const [route, setRoute] = useState(null);
  const [navLoading, setNavLoading] = useState(false);
  const [notice, setNotice] = useState("");

  const campusPins = useMemo(
    () =>
      activeCategory === "all"
        ? CAMPUS_PLACES
        : CAMPUS_PLACES.filter((p) => p.category === activeCategory),
    [activeCategory],
  );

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
      setNotice(describeError(err, t.errors.locationFailed, t.errors));
    }
  };

  const handleUseMyLocation = async () => {
    setNotice("");
    try {
      const pos = await locateUser();
      setOrigin(myLocationPlace(pos, t.myLocation));
      clearRoute();
      if (map)
        map.flyTo(pos, Math.max(map.getZoom(), FOCUS_ZOOM), { duration: 0.8 });
    } catch (err) {
      setNotice(describeError(err, t.errors.locationFailed, t.errors));
    }
  };

  const handleSwap = () => {
    if (!destination || !origin) {
      setNotice(t.errors.swapMissing);
      return;
    }
    setOrigin(destination);
    setDestination(origin);
    clearRoute();
  };

  const runNavigationTo = async (targetPlace) => {
    if (!targetPlace || !map) return;
    setNavLoading(true);
    setNotice("");
    try {
      let from = origin ? origin.position : null;
      if (!from) {
        from = await locateUser();
        setOrigin(myLocationPlace(from, t.myLocation));
      }
      const result = await fetchRoute(from, targetPlace.position);
      setRoute(result);
      map.fitBounds(result.path, { padding: [60, 60] });
    } catch (err) {
      setNotice(describeError(err, t.errors.routeFailed, t.errors));
    } finally {
      setNavLoading(false);
    }
  };

  const handleNavigation = async () => {
    if (route) {
      clearRoute();
      return;
    }
    await runNavigationTo(destination);
  };

  const handleStartRouteTo = async (place) => {
    setDestination(place);
    await runNavigationTo(place);
  };

  const handleAction = (to) => navigate(to);

  return (
    <div className="cm-root" dir={isAr ? "rtl" : "ltr"}>
      <div className="cm-page">
        <div className="cm-main">
          <PageHeader t={t} />

          <PlaceSearch
            value={destination}
            onSelect={handleDestinationSelect}
            placeholder={t.searchPlaceholder}
            label={t.searchLabel}
            t={t}
            lang={lang}
          />

          <CategoryBar
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            t={t}
          />

          <MapView
            t={t}
            lang={lang}
            campusPins={campusPins}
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
            onSelectDestination={handleDestinationSelect}
            onSetOrigin={handleOriginSelect}
            onStartRouteTo={handleStartRouteTo}
          />

          <DirectionsPanel
            t={t}
            lang={lang}
            isAr={isAr}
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
          <QuickActions
            title={t.quickActionsTitle}
            items={t.quickActions}
            onSelect={handleAction}
          />
          <WeatherCard labels={t.weather} lang={lang} />
          <CampusBanner lines={t.bannerLines} />
        </div>
      </div>
    </div>
  );
}
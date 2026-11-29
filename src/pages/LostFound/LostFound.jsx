import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Box,
  ArrowRight,
  MapPin,
  Calendar,
  Trash2,
  Landmark,
  ShieldCheck,
  Heart,
  CheckCircle2,
  Sparkles,
  Upload,
  X,
  CheckCheck,
} from "lucide-react";
import {
  createLostAndFoundReport,
  deleteLostAndFoundReport,
  fetchLostAndFoundReports,
  fetchMatchesForItem,
  resolveLostAndFoundItem,
  submitLostAndFoundClaim,
} from "../../services/lostAndFoundService";
import "./LostFound.css";

const RAW_BASE = import.meta.env.VITE_API_BASE_URL;
const API_BASE_URL = RAW_BASE.replace(/\/+$/, "");
const PREVIEW_COUNT = 3;

const COPY = {
  en: {
    heroTitle: "Lost & Found",
    heroLead: "Find what you lost, or help someone get their missing item back.",
    heroSub:
      "Computer vision compares uploaded photos to suggest matches and guide verification.",
    sloganTop: "Small items...",
    sloganBottom: "Big stories!",
    searchPlaceholder: "Search for items (e.g. phone, backpack, keys, wallet...)",
    searchAria: "Search lost and found items",
    searchBtn: "Search",
    filterAria: "Filter items",
    tabAll: "Active",
    tabLost: "Lost",
    tabFound: "Found",
    tabResolved: "Resolved",
    sortBy: "Sort by:",
    sortNewest: "Newest",
    sortOldest: "Oldest",
    lostColumnTitle: "Lost Items",
    foundColumnTitle: "Found Items",
    resolvedColumnTitle: "Resolved Items",
    viewAll: "View All",
    viewDetails: "View Details",
    deleteReport: "Delete report",
    confirmDelete: "Delete this report permanently?",
    noItemsMatch: "No items match your search.",
    loadingReports: "Loading items from server...",
    campusArea: "Campus Area",
    tagLost: "Lost",
    tagFound: "Found",
    statusLabels: {
      Open: "Open",
      MatchFound: "Match Found",
      ClaimPending: "Claim Pending",
      Resolved: "Resolved",
    },
    quickActionsTitle: "Quick Actions",
    reportLostTitle: "Report Lost Item",
    reportLostSub: "Let us know what you lost",
    reportFoundTitle: "Report Found Item",
    reportFoundSub: "Help someone get it back",
    safetyTitle: "Campus Safety",
    safetyText:
      "Lost something important? Report it with a photo and we'll check for visual matches.",
    tipsTitle: "Tips",
    tips: [
      "Be as specific as possible in your description.",
      "Upload a clear photo for computer vision matching.",
      "Review suggested matches and submit a verification claim.",
      "Confirm handover once the item is returned to close the report.",
    ],
    togetherLines: ["Together", "we keep our campus", "safe!"],
    matchesTitle: "Computer Vision Matches",
    dismiss: "Dismiss",
    similarity: "Similarity",
    submitClaim: "Submit Claim",
    submitting: "Submitting...",
    confirmHandover: "Confirm Handover & Resolve",
    resolving: "Resolving...",
    resolvedSuccess: "Item marked as Resolved and closed.",
    deletedSuccess: "Report deleted successfully.",
    modalReportLost: "Report Lost Item",
    modalReportFound: "Report Found Item",
    close: "Close",
    titlePlaceholder: "Item title (e.g. Black Backpack, iPhone 13)",
    categoryPlaceholder: "Category (optional, e.g. Bag, Electronics, Keys)",
    locationPlaceholder: "Location on campus (e.g. Main Library, Gate 2)",
    descPlaceholder: "Describe color, marks, or details to help verification...",
    uploadPhoto: "Upload item photo for matching *",
    submittingReport: "Analyzing & Matching...",
    submitAndCompare: "Submit & Compare Images",
    possibleMatchesHeading: "Possible Visual Matches",
    comparingImages: "Comparing item images...",
    noMatchesYet: "No visual matches above threshold yet.",
    verificationNotePlaceholder:
      "Verification note (optional proof of ownership)...",
    errSelectImage: "Please upload an image for computer vision comparison.",
    errLoadReports: "Failed to load items from server.",
    errCreateReport: "Failed to create report.",
    errLoadMatches: "Could not load visual matches.",
    errSubmitClaim: "Failed to submit claim.",
    errResolve: "Could not resolve this report.",
    errDelete: "Could not delete this report.",
    reportCreated: "Report created successfully.",
    claimSubmittedPrefix: "Claim submitted for",
    claimSubmittedSuffix:
      "Complete verification and coordinate pickup/handover at",
    campusDesk: "the campus lost-and-found desk",
  },
  ar: {
    heroTitle: "المفقودات والمعثورات",
    heroLead: "اعثر على ما فقدته، أو ساعد غيرك في استعادة حاجته المفقودة.",
    heroSub:
      "تقارن الرؤية الحاسوبية الصور المرفوعة لاقتراح التطابقات وتوجيه خطوات التحقق.",
    sloganTop: "أشياء صغيرة...",
    sloganBottom: "قصص كبيرة!",
    searchPlaceholder: "ابحث عن عنصر (مثل: هاتف، حقيبة، مفاتيح، محفظة...)",
    searchAria: "البحث في المفقودات والمعثورات",
    searchBtn: "بحث",
    filterAria: "تصفية العناصر",
    tabAll: "النشطة",
    tabLost: "مفقود",
    tabFound: "موجود",
    tabResolved: "تم التسليم",
    sortBy: "ترتيب حسب:",
    sortNewest: "الأحدث",
    sortOldest: "الأقدم",
    lostColumnTitle: "العناصر المفقودة",
    foundColumnTitle: "العناصر الموجودة",
    resolvedColumnTitle: "العناصر المستلمة",
    viewAll: "عرض الكل",
    viewDetails: "عرض التفاصيل",
    deleteReport: "حذف البلاغ",
    confirmDelete: "هل تريد حذف هذا البلاغ نهائياً؟",
    noItemsMatch: "لا توجد عناصر مطابقة لبحثك.",
    loadingReports: "جاري تحميل العناصر من الخادم...",
    campusArea: "الحرم الجامعي",
    tagLost: "مفقود",
    tagFound: "موجود",
    statusLabels: {
      Open: "مفتوح",
      MatchFound: "يوجد تطابق",
      ClaimPending: "قيد التحقق",
      Resolved: "تم التسليم",
    },
    quickActionsTitle: "إجراءات سريعة",
    reportLostTitle: "الإبلاغ عن مفقود",
    reportLostSub: "أخبرنا بما فقدته",
    reportFoundTitle: "الإبلاغ عن موجود",
    reportFoundSub: "ساعد شخصاً في استعادة حاجته",
    safetyTitle: "أمان الحرم الجامعي",
    safetyText:
      "فقدت شيئاً مهماً؟ أبلغ عنه بصورة وسنبحث عن التطابقات البصرية.",
    tipsTitle: "نصائح",
    tips: [
      "كن دقيقاً قدر الإمكان في وصف العنصر.",
      "ارفع صورة واضحة لمقارنة الصور بدقة.",
      "راجع التطابقات المقترحة وقدّم طلب تحقق.",
      "أكّد التسليم بعد استلام الحاجة لإغلاق البلاغ.",
    ],
    togetherLines: ["معاً", "نحافظ على أمان", "حرمنا الجامعي!"],
    matchesTitle: "تطابقات الرؤية الحاسوبية",
    dismiss: "إخفاء",
    similarity: "نسبة التطابق",
    submitClaim: "تقديم طلب تحقق",
    submitting: "جاري الإرسال...",
    confirmHandover: "تأكيد التسليم وإغلاق البلاغ",
    resolving: "جاري الإغلاق...",
    resolvedSuccess: "تم تأكيد التسليم وإغلاق البلاغ بنجاح.",
    deletedSuccess: "تم حذف البلاغ بنجاح.",
    modalReportLost: "الإبلاغ عن عنصر مفقود",
    modalReportFound: "الإبلاغ عن عنصر موجود",
    close: "إغلاق",
    titlePlaceholder: "اسم العنصر (مثل: حقيبة سوداء، آيفون 13)",
    categoryPlaceholder: "التصنيف (اختياري، مثل: حقيبة، إلكترونيات، مفاتيح)",
    locationPlaceholder: "المكان داخل الحرم (مثل: المكتبة الرئيسية، بوابة 2)",
    descPlaceholder: "اكتب اللون أو العلامات المميزة للمساعدة في التحقق...",
    uploadPhoto: "ارفع صورة للعنصر للمقارنة *",
    submittingReport: "جاري التحليل والمقارنة...",
    submitAndCompare: "إرسال ومقارنة الصور",
    possibleMatchesHeading: "التطابقات البصرية المحتملة",
    comparingImages: "جاري مقارنة صور العناصر...",
    noMatchesYet: "لا توجد تطابقات بصرية فوق الحد المطلوب حتى الآن.",
    verificationNotePlaceholder:
      "ملاحظة للتحقق (إثبات ملكية اختياري)...",
    errSelectImage: "يرجى رفع صورة لمقارنة الصور.",
    errLoadReports: "تعذر تحميل العناصر من الخادم.",
    errCreateReport: "تعذر إنشاء البلاغ.",
    errLoadMatches: "تعذر تحميل التطابقات البصرية.",
    errSubmitClaim: "تعذر إرسال طلب التحقق.",
    errResolve: "تعذر إغلاق البلاغ.",
    errDelete: "تعذر حذف البلاغ.",
    reportCreated: "تم إنشاء البلاغ بنجاح.",
    claimSubmittedPrefix: "تم إرسال طلب التحقق لـ",
    claimSubmittedSuffix:
      "أكمل التحقق ونسّق الاستلام أو التسليم في",
    campusDesk: "مكتب المفقودات بالجامعة",
  },
};

const STATUS_MAP = {
  1: "Open",
  2: "MatchFound",
  3: "ClaimPending",
  4: "Resolved",
};

const detectLanguage = () => {
  const htmlLang = (document.documentElement.lang || "").toLowerCase();
  const bodyLang = (document.body?.lang || "").toLowerCase();
  const htmlDir = (document.documentElement.dir || "").toLowerCase();
  const bodyDir = (document.body?.dir || "").toLowerCase();

  if (htmlLang.startsWith("ar") || bodyLang.startsWith("ar")) return "ar";
  if (htmlLang.startsWith("en") || bodyLang.startsWith("en")) return "en";
  if (htmlDir === "rtl" || bodyDir === "rtl") return "ar";
  if (htmlDir === "ltr" || bodyDir === "ltr") return "en";

  const stored = (
    localStorage.getItem("lang") ||
    localStorage.getItem("language") ||
    localStorage.getItem("i18nextLng") ||
    localStorage.getItem("app_lang") ||
    ""
  ).toLowerCase();

  return stored.startsWith("ar") ? "ar" : "en";
};

const getCurrentAuthInfo = () => {
  try {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken") ||
      localStorage.getItem("authToken") ||
      "";
    if (!token || !token.includes("."))
      return { userId: "", isModerator: false };
    const payload = JSON.parse(atob(token.split(".")[1]));
    const userId =
      payload[
        "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"
      ] ||
      payload.sub ||
      payload.nameid ||
      "";
    const rawRoles =
      payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ??
      payload.role ??
      payload.roles ??
      [];
    const rolesList = Array.isArray(rawRoles) ? rawRoles : [rawRoles];
    const isModerator = rolesList.some((r) => {
      const normalized = String(r).toLowerCase();
      return normalized === "admin" || normalized === "staff";
    });
    return { userId, isModerator };
  } catch {
    return { userId: "", isModerator: false };
  }
};

const resolveImageUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
};

const normalizeStatus = (rawStatus) => {
  if (typeof rawStatus === "number") return STATUS_MAP[rawStatus] || "Open";
  const str = String(rawStatus || "Open");
  return STATUS_MAP[Number(str)] || str;
};

const normalizeReport = (raw, lang) => {
  const rawType = String(raw.type ?? "").toLowerCase();
  const isLost = rawType === "lost" || Number(raw.type) === 1;
  return {
    id: raw.id,
    reporterUserId: raw.reporterUserId || "",
    type: isLost ? "lost" : "found",
    title: raw.title || "",
    category: raw.category || "",
    location: raw.location || COPY[lang].campusArea,
    date: raw.incidentDate || raw.createdAt || new Date().toISOString(),
    description: raw.description || "",
    image: raw.imageUrl || raw.image || "",
    status: normalizeStatus(raw.status),
    tone: isLost ? "orange" : "teal",
  };
};

const formatDate = (iso, lang) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const locale = lang === "ar" ? "ar-EG" : "en-US";
  const day = d.toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const time = d.toLocaleTimeString(locale, {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${day} · ${time}`;
};

function Hero({ t }) {
  return (
    <section className="lf-hero">
      <span className="lf-hero__badge">
        <Search size={33} strokeWidth={2.25} />
      </span>
      <div className="lf-hero__text">
        <h1 className="lf-hero__title">{t.heroTitle}</h1>
        <p className="lf-hero__lead">{t.heroLead}</p>
        <p className="lf-hero__sub">{t.heroSub}</p>
      </div>
      <div className="lf-hero__art" aria-hidden="true">
        <p className="lf-hero__slogan">
          {t.sloganTop}
          <strong>{t.sloganBottom}</strong>
        </p>
        <Landmark size={56} strokeWidth={1.5} className="lf-hero__landmark" />
      </div>
    </section>
  );
}

function SearchPanel({
  t,
  query,
  onQueryChange,
  onSubmit,
  tab,
  onTabChange,
  sort,
  onSortChange,
}) {
  const tabs = [
    { id: "all", label: t.tabAll, icon: null },
    { id: "lost", label: t.tabLost, icon: Search },
    { id: "found", label: t.tabFound, icon: Box },
    { id: "resolved", label: t.tabResolved, icon: CheckCheck },
  ];

  const sortOptions = [
    { id: "newest", label: t.sortNewest },
    { id: "oldest", label: t.sortOldest },
  ];

  return (
    <section className="lf-panel">
      <form className="lf-search" onSubmit={onSubmit} role="search">
        <Search size={18} className="lf-search__icon" aria-hidden="true" />
        <input
          type="text"
          className="lf-search__input"
          placeholder={t.searchPlaceholder}
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          aria-label={t.searchAria}
        />
        <button type="submit" className="lf-search__btn">
          {t.searchBtn}
        </button>
      </form>

      <div className="lf-filters">
        <div className="lf-tabs" role="group" aria-label={t.filterAria}>
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`lf-tab${tab === id ? " lf-tab--active" : ""}`}
              aria-pressed={tab === id}
              onClick={() => onTabChange(id)}
            >
              {Icon && <Icon size={14} />}
              {label}
            </button>
          ))}
        </div>

        <label className="lf-sort">
          <span className="lf-sort__label">{t.sortBy}</span>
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

function ItemCard({
  item,
  t,
  lang,
  currentUserId,
  isModerator,
  onDetails,
  onDelete,
}) {
  const imgSrc = item.image ? resolveImageUrl(item.image) : "";
  const canDelete =
    isModerator || Boolean(currentUserId && item.reporterUserId === currentUserId);
  const statusText = t.statusLabels[item.status] || item.status;

  return (
    <article className="lf-item">
      <div className={`lf-item__media lf-item__media--${item.tone || "slate"}`}>
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={item.title}
            className="lf-item__img"
            loading="lazy"
          />
        ) : (
          <Box
            size={33}
            strokeWidth={1.5}
            className="lf-item__fallback"
            aria-hidden="true"
          />
        )}
        <span className={`lf-item__tag lf-item__tag--${item.type}`}>
          {item.type === "lost" ? t.tagLost : t.tagFound}
        </span>
      </div>

      <div className="lf-item__body">
        <div className="lf-item__top">
          <h3 className="lf-item__title">{item.title}</h3>
          <div className="lf-item__badges">
            <span
              className={`lf-status lf-status--${item.status.toLowerCase()}`}
            >
              {statusText}
            </span>
            {canDelete && (
              <button
                type="button"
                className="lf-item__menu lf-item__menu--danger"
                title={t.deleteReport}
                aria-label={t.deleteReport}
                onClick={() => onDelete(item)}
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </div>

        <p className="lf-item__meta">
          <MapPin size={12} /> {item.location || t.campusArea}
        </p>
        <p className="lf-item__meta">
          <Calendar size={12} /> {formatDate(item.date, lang)}
        </p>
        <p className="lf-item__desc">{item.description}</p>

        <button
          type="button"
          className="lf-item__btn"
          onClick={() => onDetails(item)}
        >
          {t.viewDetails} <ArrowRight size={13} className="lf-flip" />
        </button>
      </div>
    </article>
  );
}

function ItemsColumn({
  title,
  items,
  limit,
  t,
  lang,
  currentUserId,
  isModerator,
  loading,
  onViewAll,
  onDetails,
  onDelete,
}) {
  const visibleItems = limit ? items.slice(0, limit) : items;
  return (
    <section className="lf-card lf-column">
      <div className="lf-card__header">
        <h2 className="lf-card__title">
          {title} {items.length}
        </h2>
        {onViewAll && (
          <button type="button" className="lf-link" onClick={onViewAll}>
            {t.viewAll} <ArrowRight size={13} className="lf-flip" />
          </button>
        )}
      </div>

      {loading ? (
        <p className="lf-empty">{t.loadingReports}</p>
      ) : items.length === 0 ? (
        <p className="lf-empty">{t.noItemsMatch}</p>
      ) : (
        <div className="lf-column__list">
          {visibleItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              t={t}
              lang={lang}
              currentUserId={currentUserId}
              isModerator={isModerator}
              onDetails={onDetails}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function SideHeader({ title }) {
  return (
    <div className="lf-card__header">
      <h2 className="lf-card__title">{title}</h2>
      <ArrowRight size={15} className="lf-side__arrow lf-flip" />
    </div>
  );
}

function QuickActions({ t, onSelect }) {
  const actions = [
    {
      id: "report-lost",
      title: t.reportLostTitle,
      subtitle: t.reportLostSub,
      icon: Search,
      reportType: 1,
    },
    {
      id: "report-found",
      title: t.reportFoundTitle,
      subtitle: t.reportFoundSub,
      icon: Box,
      reportType: 2,
    },
  ];

  return (
    <section className="lf-card">
      <SideHeader title={t.quickActionsTitle} />
      <div className="lf-actions">
        {actions.map(({ id, title, subtitle, icon: Icon, reportType }) => (
          <button
            key={id}
            type="button"
            className="lf-action"
            onClick={() => onSelect(reportType)}
          >
            <span className="lf-action__icon">
              <Icon size={17} />
            </span>
            <span className="lf-action__text">
              <span className="lf-action__title">{title}</span>
              <span className="lf-action__sub">{subtitle}</span>
            </span>
            <ArrowRight size={14} className="lf-flip" />
          </button>
        ))}
      </div>
    </section>
  );
}

function SafetyCard({ t }) {
  return (
    <aside className="lf-safety">
      <div className="lf-safety__head">
        <ShieldCheck size={20} className="lf-safety__icon" />
        <div>
          <h3 className="lf-safety__title">{t.safetyTitle}</h3>
          <p className="lf-safety__text">{t.safetyText}</p>
        </div>
      </div>
      <Heart
        size={43}
        strokeWidth={1.75}
        className="lf-safety__heart"
        aria-hidden="true"
      />
    </aside>
  );
}

function TipsCard({ t }) {
  return (
    <section className="lf-card">
      <SideHeader title={t.tipsTitle} />
      <ul className="lf-tips">
        {t.tips.map((tip) => (
          <li key={tip} className="lf-tip">
            <CheckCircle2 size={14} className="lf-tip__icon" />
            <span>{tip}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function TogetherCard({ t }) {
  return (
    <aside className="lf-together">
      <p className="lf-together__text">
        {t.togetherLines[0]}
        <br />
        {t.togetherLines[1]}
        <br />
        {t.togetherLines[2]}
      </p>
      <Heart size={14} className="lf-together__heart" aria-hidden="true" />
      <Landmark
        size={43}
        strokeWidth={1.5}
        className="lf-together__landmark"
        aria-hidden="true"
      />
    </aside>
  );
}

function filterAndSort(list, appliedQuery, sort) {
  const q = appliedQuery.toLowerCase();
  return list
    .filter(
      (i) =>
        !q ||
        i.title.toLowerCase().includes(q) ||
        (i.location || "").toLowerCase().includes(q) ||
        (i.description || "").toLowerCase().includes(q)
    )
    .sort((a, b) =>
      sort === "newest"
        ? new Date(b.date) - new Date(a.date)
        : new Date(a.date) - new Date(b.date)
    );
}

export default function LostFound() {
  const [lang, setLang] = useState(detectLanguage);
  const t = COPY[lang];
  const { userId: currentUserId, isModerator } = useMemo(
    () => getCurrentAuthInfo(),
    []
  );
  const matchesBannerRef = useRef(null);

  useEffect(() => {
    const syncLang = () => {
      const next = detectLanguage();
      setLang((prev) => (prev === next ? prev : next));
    };

    syncLang();

    const observer = new MutationObserver(syncLang);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang", "dir", "class"],
    });
    if (document.body) {
      observer.observe(document.body, {
        attributes: true,
        attributeFilter: ["lang", "dir", "class"],
      });
    }

    window.addEventListener("storage", syncLang);
    window.addEventListener("languagechange", syncLang);
    const interval = window.setInterval(syncLang, 250);

    return () => {
      observer.disconnect();
      window.removeEventListener("storage", syncLang);
      window.removeEventListener("languagechange", syncLang);
      window.clearInterval(interval);
    };
  }, []);

  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(true);

  const [query, setQuery] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [tab, setTab] = useState("all");
  const [sort, setSort] = useState("newest");

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportType, setReportType] = useState(1);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [incidentDate, setIncidentDate] = useState(
    new Date().toISOString().slice(0, 16)
  );
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [submittingReport, setSubmittingReport] = useState(false);

  const [latestResponse, setLatestResponse] = useState(null);

  const [selectedItem, setSelectedItem] = useState(null);
  const [itemMatches, setItemMatches] = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(false);

  const [verificationNote, setVerificationNote] = useState("");
  const [claimingMatchId, setClaimingMatchId] = useState(null);
  const [resolvingId, setResolvingId] = useState(null);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const loadReports = useCallback(async () => {
    try {
      setLoadingReports(true);
      setErrorMessage("");
      const data = await fetchLostAndFoundReports();
      const list = Array.isArray(data) ? data : [];
      setReports(list.map((item) => normalizeReport(item, lang)));
    } catch (err) {
      setErrorMessage(err.message || t.errLoadReports);
    } finally {
      setLoadingReports(false);
    }
  }, [lang, t.errLoadReports]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleQueryChange = (value) => {
    setQuery(value);
    if (value === "") setAppliedQuery("");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setAppliedQuery(query.trim());
  };

  const activeLost = useMemo(
    () =>
      filterAndSort(
        reports.filter((r) => r.type === "lost" && r.status !== "Resolved"),
        appliedQuery,
        sort
      ),
    [reports, appliedQuery, sort]
  );

  const activeFound = useMemo(
    () =>
      filterAndSort(
        reports.filter((r) => r.type === "found" && r.status !== "Resolved"),
        appliedQuery,
        sort
      ),
    [reports, appliedQuery, sort]
  );

  const resolvedItems = useMemo(
    () =>
      filterAndSort(
        reports.filter((r) => r.status === "Resolved"),
        appliedQuery,
        sort
      ),
    [reports, appliedQuery, sort]
  );

  const openReportModal = (typeVal) => {
    setReportType(typeVal);
    setErrorMessage("");
    setFeedbackMessage("");
    setReportModalOpen(true);
  };

  const handleCreateReport = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setFeedbackMessage("");

    if (!imageFile) {
      setErrorMessage(t.errSelectImage);
      return;
    }

    try {
      setSubmittingReport(true);
      const res = await createLostAndFoundReport({
        type: Number(reportType),
        title,
        category,
        description,
        location,
        incidentDate: new Date(incidentDate).toISOString(),
        imageFile,
      });

      setLatestResponse({
        ...res,
        sourceItemId: res.itemId,
        sourceType: Number(reportType) === 1 ? "lost" : "found",
        sourceLocation: location.trim(),
        sourceReporterUserId: currentUserId,
        sourceStatus: "Open",
      });

      setFeedbackMessage(res.guidanceMessage || t.reportCreated);
      setReportModalOpen(false);
      setTitle("");
      setCategory("");
      setLocation("");
      setDescription("");
      setImageFile(null);

      await loadReports();

      setTimeout(() => {
        matchesBannerRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 100);
    } catch (err) {
      setErrorMessage(err.message || t.errCreateReport);
    } finally {
      setSubmittingReport(false);
    }
  };

  const handleDetails = async (item) => {
    setSelectedItem(item);
    setItemMatches([]);
    setErrorMessage("");
    setFeedbackMessage("");

    if (item.status === "Resolved") return;

    try {
      setLoadingMatches(true);
      const matches = await fetchMatchesForItem(item.id);
      setItemMatches(Array.isArray(matches) ? matches : []);
    } catch (err) {
      setErrorMessage(err.message || t.errLoadMatches);
    } finally {
      setLoadingMatches(false);
    }
  };

  const handleSubmitClaim = async (sourceItem, candidate) => {
    const isSourceLost = sourceItem.type === "lost";
    const lostItemId = isSourceLost ? sourceItem.id : candidate.matchedItemId;
    const foundItemId = isSourceLost ? candidate.matchedItemId : sourceItem.id;

    try {
      setClaimingMatchId(candidate.matchedItemId);
      setErrorMessage("");
      await submitLostAndFoundClaim({
        lostItemId,
        foundItemId,
        verificationNote,
      });

      const targetLoc =
        candidate.location || sourceItem.location || t.campusDesk;

      setFeedbackMessage(
        `${t.claimSubmittedPrefix} "${candidate.title}". ${t.claimSubmittedSuffix} ${targetLoc}.`
      );
      setVerificationNote("");
      await loadReports();
    } catch (err) {
      setErrorMessage(err.message || t.errSubmitClaim);
    } finally {
      setClaimingMatchId(null);
    }
  };

  const handleResolveItem = async (item) => {
    try {
      setResolvingId(item.id);
      setErrorMessage("");
      await resolveLostAndFoundItem(item.id);
      setFeedbackMessage(t.resolvedSuccess);
      setSelectedItem(null);
      setLatestResponse(null);
      await loadReports();
    } catch (err) {
      setErrorMessage(err.message || t.errResolve);
    } finally {
      setResolvingId(null);
    }
  };

  const handleDeleteItem = async (item) => {
    if (!window.confirm(t.confirmDelete)) return;
    try {
      setErrorMessage("");
      await deleteLostAndFoundReport(item.id);
      setFeedbackMessage(t.deletedSuccess);
      if (selectedItem?.id === item.id) setSelectedItem(null);
      await loadReports();
    } catch (err) {
      setErrorMessage(err.message || t.errDelete);
    }
  };

  const dir = lang === "ar" ? "rtl" : "ltr";

  const canClaimOnSelected =
    Boolean(selectedItem) &&
    selectedItem.status !== "ClaimPending" &&
    selectedItem.status !== "Resolved" &&
    (!currentUserId ||
      !selectedItem.reporterUserId ||
      selectedItem.reporterUserId !== currentUserId);

  const canResolveSelected =
    Boolean(selectedItem) &&
    selectedItem.status !== "Resolved" &&
    (isModerator ||
      Boolean(currentUserId && selectedItem.reporterUserId === currentUserId));

  return (
    <div className="lf-root" dir={dir} lang={lang}>
      <div className="lf-page">
        <div className="lf-main">
          <Hero t={t} />

          <SearchPanel
            t={t}
            query={query}
            onQueryChange={handleQueryChange}
            onSubmit={handleSearch}
            tab={tab}
            onTabChange={setTab}
            sort={sort}
            onSortChange={setSort}
          />

          {errorMessage && (
            <div className="lf-alert lf-alert--error">{errorMessage}</div>
          )}

          {feedbackMessage && (
            <div className="lf-alert lf-alert--info">
              <Sparkles size={16} />
              <span>{feedbackMessage}</span>
            </div>
          )}

          {latestResponse && (
            <section
              ref={matchesBannerRef}
              className="lf-card lf-match-banner"
            >
              <div className="lf-card__header">
                <h2 className="lf-card__title">
                  {t.matchesTitle} ({latestResponse.possibleMatches?.length || 0})
                </h2>
                <button
                  type="button"
                  className="lf-link"
                  onClick={() => setLatestResponse(null)}
                >
                  {t.dismiss}
                </button>
              </div>
              <p className="lf-guidance-text">{latestResponse.guidanceMessage}</p>

              {latestResponse.possibleMatches?.length > 0 && (
                <div className="lf-matches-grid">
                  {latestResponse.possibleMatches.map((m) => (
                    <div key={m.matchedItemId} className="lf-match-card">
                      {m.imageUrl && (
                        <img
                          src={resolveImageUrl(m.imageUrl)}
                          alt={m.title}
                          className="lf-match-card__img"
                        />
                      )}
                      <div className="lf-match-card__body">
                        <strong>{m.title}</strong>
                        <span className="lf-item__meta">
                          {t.similarity}: {Math.round(m.similarityScore * 100)}%
                        </span>
                        <span className="lf-item__meta">
                          <MapPin size={12} /> {m.location || t.campusArea}
                        </span>
                        <p className="lf-item__desc">{m.guidanceMessage}</p>
                        <button
                          type="button"
                          className="lf-item__btn"
                          disabled={claimingMatchId === m.matchedItemId}
                          onClick={() =>
                            handleSubmitClaim(
                              {
                                id: latestResponse.sourceItemId,
                                type: latestResponse.sourceType,
                                location: latestResponse.sourceLocation,
                              },
                              m
                            )
                          }
                        >
                          {claimingMatchId === m.matchedItemId
                            ? t.submitting
                            : t.submitClaim}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {tab === "resolved" ? (
            <div className="lf-columns lf-columns--single">
              <ItemsColumn
                title={t.resolvedColumnTitle}
                items={resolvedItems}
                t={t}
                lang={lang}
                currentUserId={currentUserId}
                isModerator={isModerator}
                loading={loadingReports}
                onDetails={handleDetails}
                onDelete={handleDeleteItem}
              />
            </div>
          ) : (
            <div
              className={`lf-columns${tab === "all" ? "" : " lf-columns--single"}`}
            >
              {(tab === "all" || tab === "lost") && (
                <ItemsColumn
                  title={t.lostColumnTitle}
                  items={activeLost}
                  limit={tab === "all" ? PREVIEW_COUNT : undefined}
                  t={t}
                  lang={lang}
                  currentUserId={currentUserId}
                  isModerator={isModerator}
                  loading={loadingReports}
                  onViewAll={() => setTab("lost")}
                  onDetails={handleDetails}
                  onDelete={handleDeleteItem}
                />
              )}
              {(tab === "all" || tab === "found") && (
                <ItemsColumn
                  title={t.foundColumnTitle}
                  items={activeFound}
                  limit={tab === "all" ? PREVIEW_COUNT : undefined}
                  t={t}
                  lang={lang}
                  currentUserId={currentUserId}
                  isModerator={isModerator}
                  loading={loadingReports}
                  onViewAll={() => setTab("found")}
                  onDetails={handleDetails}
                  onDelete={handleDeleteItem}
                />
              )}
            </div>
          )}
        </div>

        <div className="lf-side">
          <QuickActions t={t} onSelect={openReportModal} />
          <SafetyCard t={t} />
          <TipsCard t={t} />
          <TogetherCard t={t} />
        </div>
      </div>

      {reportModalOpen && (
        <div
          className="lf-modal-backdrop"
          role="dialog"
          aria-modal="true"
          dir={dir}
        >
          <div className="lf-modal">
            <div className="lf-modal__header">
              <h2 className="lf-modal__title">
                {Number(reportType) === 1
                  ? t.modalReportLost
                  : t.modalReportFound}
              </h2>
              <button
                type="button"
                className="lf-modal__close"
                onClick={() => setReportModalOpen(false)}
                aria-label={t.close}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateReport} className="lf-form">
              <div className="lf-tabs">
                <button
                  type="button"
                  className={`lf-tab${Number(reportType) === 1 ? " lf-tab--active" : ""}`}
                  onClick={() => setReportType(1)}
                >
                  {t.tabLost}
                </button>
                <button
                  type="button"
                  className={`lf-tab${Number(reportType) === 2 ? " lf-tab--active" : ""}`}
                  onClick={() => setReportType(2)}
                >
                  {t.tabFound}
                </button>
              </div>

              <input
                type="text"
                className="lf-input"
                placeholder={t.titlePlaceholder}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <input
                type="text"
                className="lf-input"
                placeholder={t.categoryPlaceholder}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />

              <input
                type="text"
                className="lf-input"
                placeholder={t.locationPlaceholder}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />

              <input
                type="datetime-local"
                className="lf-input"
                value={incidentDate}
                onChange={(e) => setIncidentDate(e.target.value)}
              />

              <textarea
                rows={3}
                className="lf-textarea"
                placeholder={t.descPlaceholder}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />

              <label className="lf-file-box">
                <Upload size={16} />
                <span>{imageFile ? imageFile.name : t.uploadPhoto}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  required
                />
              </label>

              <button
                type="submit"
                className="lf-modal__submit"
                disabled={submittingReport}
              >
                {submittingReport ? t.submittingReport : t.submitAndCompare}
              </button>
            </form>
          </div>
        </div>
      )}

      {selectedItem && (
        <div
          className="lf-modal-backdrop"
          role="dialog"
          aria-modal="true"
          dir={dir}
        >
          <div className="lf-modal lf-modal--wide">
            <div className="lf-modal__header">
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <h2 className="lf-modal__title">{selectedItem.title}</h2>
                <span
                  className={`lf-status lf-status--${selectedItem.status.toLowerCase()}`}
                >
                  {t.statusLabels[selectedItem.status] || selectedItem.status}
                </span>
              </div>
              <button
                type="button"
                className="lf-modal__close"
                onClick={() => setSelectedItem(null)}
                aria-label={t.close}
              >
                <X size={18} />
              </button>
            </div>

            <p className="lf-item__meta">
              <MapPin size={12} /> {selectedItem.location || t.campusArea}
            </p>
            <p className="lf-item__meta">
              <Calendar size={12} /> {formatDate(selectedItem.date, lang)}
            </p>
            <p className="lf-guidance-text">{selectedItem.description}</p>

            {canResolveSelected && (
              <div style={{ marginBottom: 16 }}>
                <button
                  type="button"
                  className="lf-resolve-btn"
                  disabled={resolvingId === selectedItem.id}
                  onClick={() => handleResolveItem(selectedItem)}
                >
                  <CheckCheck size={15} />
                  {resolvingId === selectedItem.id
                    ? t.resolving
                    : t.confirmHandover}
                </button>
              </div>
            )}

            {selectedItem.status !== "Resolved" && (
              <>
                <h3 className="lf-modal__subtitle">
                  {t.possibleMatchesHeading}
                </h3>

                {loadingMatches ? (
                  <p className="lf-empty">{t.comparingImages}</p>
                ) : itemMatches.length === 0 ? (
                  <p className="lf-empty">{t.noMatchesYet}</p>
                ) : (
                  <>
                    {canClaimOnSelected && (
                      <input
                        type="text"
                        className="lf-input"
                        style={{ marginBottom: 12 }}
                        placeholder={t.verificationNotePlaceholder}
                        value={verificationNote}
                        onChange={(e) => setVerificationNote(e.target.value)}
                      />
                    )}
                    <div className="lf-matches-grid">
                      {itemMatches.map((m) => (
                        <div key={m.matchedItemId} className="lf-match-card">
                          {m.imageUrl && (
                            <img
                              src={resolveImageUrl(m.imageUrl)}
                              alt={m.title}
                              className="lf-match-card__img"
                            />
                          )}
                          <div className="lf-match-card__body">
                            <strong>{m.title}</strong>
                            <span className="lf-item__meta">
                              {t.similarity}:{" "}
                              {Math.round(m.similarityScore * 100)}%
                            </span>
                            <p className="lf-item__desc">{m.guidanceMessage}</p>
                            {canClaimOnSelected && (
                              <button
                                type="button"
                                className="lf-item__btn"
                                disabled={claimingMatchId === m.matchedItemId}
                                onClick={() =>
                                  handleSubmitClaim(selectedItem, m)
                                }
                              >
                                {claimingMatchId === m.matchedItemId
                                  ? t.submitting
                                  : t.submitClaim}
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
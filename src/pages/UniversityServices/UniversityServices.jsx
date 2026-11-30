
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  Landmark,
  ArrowRight,
  BookOpen,
  Box,
  ShoppingCart,
  Calendar,
  Pencil,
  User,
  Map,
  Heart,
  Home,
  Globe,
  MessageSquare,
  Phone,
  ClipboardList,
} from "lucide-react";

import "./UniversityServices.css";
import HERO_IMAGE from "../../assets/image-7.png";

import {
  getServiceCategories,
  getServicesByCategory,
} from "../../services/universityServicesService";

import { hasAnyRole } from "../../utils/authRoles";
import { useLanguage } from "../../context/LanguageContext";

const translations = {
  en: {
    title: "University Services",
    subtitle:
      "Access university services, manage your academic and administrative needs easily.",
    myRequests: "My Service Requests",
    manageRequests: "Manage Service Requests",
    heroTitle: "Your University Services Hub",
    allServices: "All Services",
    filterLabel: "Filter services",
    loading: "Loading university services...",
    loadError: "Failed to load university services.",
    empty: "No services available in this category.",
  },
  ar: {
    title: "خدمات الجامعة",
    subtitle:
      "استفد من الخدمات الجامعية وأدر احتياجاتك الأكاديمية والإدارية بسهولة.",
    myRequests: "طلباتي",
    manageRequests: "إدارة طلبات الخدمات",
    heroTitle: "بوابتك لجميع الخدمات الجامعية",
    allServices: "جميع الخدمات",
    filterLabel: "تصفية الخدمات",
    loading: "جاري تحميل الخدمات الجامعية...",
    loadError: "فشل تحميل الخدمات الجامعية.",
    empty: "لا توجد خدمات متاحة في هذا القسم.",
  },
};

// ترجمة أسماء الأقسام
const categoryTranslations = {
  academic: "أكاديمي",
  administrative: "إداري",
  financial: "مالي",
  "forms & requests": "النماذج والطلبات",
  "forms and requests": "النماذج والطلبات",
  support: "الدعم والمساعدة",
};

// ترجمة أسماء الخدمات
const serviceTranslations = {
  "academic services": {
    name: "الخدمات الأكاديمية",
    description: "الوصول إلى المعلومات والسجلات الأكاديمية.",
  },
  "registration & add/drop": {
    name: "التسجيل وإضافة أو حذف المقررات",
    description: "إدارة تسجيل المقررات وإضافة المواد أو حذفها.",
  },
  "registration and add/drop": {
    name: "التسجيل وإضافة أو حذف المقررات",
    description: "إدارة تسجيل المقررات وإضافة المواد أو حذفها.",
  },
  "health services": {
    name: "الخدمات الصحية",
    description: "معلومات عن الخدمات الصحية بالجامعة.",
  },
  "housing & accommodation": {
    name: "السكن والإقامة",
    description: "معلومات عن السكن الجامعي والغرف والإقامة.",
  },
  "student affairs": {
    name: "شؤون الطلاب",
    description: "خدمات شؤون الطلاب والخدمات المتعلقة بهم.",
  },
  transportation: {
    name: "المواصلات",
    description: "معلومات عن أتوبيسات الجامعة ومواعيدها ومساراتها.",
  },
  "financial services": {
    name: "الخدمات المالية",
    description: "الرسوم الدراسية وطرق الدفع والاستفسارات المالية.",
  },
  "forms & applications": {
    name: "النماذج والطلبات",
    description: "تقديم النماذج والطلبات الخاصة بالخدمات الجامعية.",
  },
  "forms and applications": {
    name: "النماذج والطلبات",
    description: "تقديم النماذج والطلبات الخاصة بالخدمات الجامعية.",
  },
  "request documents": {
    name: "طلب المستندات",
    description: "طلب المستندات الرسمية والشهادات وكشوف الدرجات.",
  },
  "contact us": {
    name: "تواصل معنا",
    description: "تواصل مع فرق الدعم بالجامعة.",
  },
  faqs: {
    name: "الأسئلة الشائعة",
    description: "إجابات عن الأسئلة الأكثر شيوعًا.",
  },
  "frequently asked questions": {
    name: "الأسئلة الشائعة",
    description: "إجابات عن الأسئلة الأكثر شيوعًا.",
  },
  "technical support": {
    name: "الدعم الفني",
    description: "المساعدة التقنية ودعم تكنولوجيا المعلومات.",
  },
};

function translateCategory(name, isArabic) {
  if (!isArabic || !name) return name;

  const key = name.trim().toLowerCase();
  return categoryTranslations[key] || name;
}

function translateService(service, isArabic) {
  if (!isArabic) {
    return {
      name: service.name,
      description: service.description,
    };
  }

  const key = (service.name || "").trim().toLowerCase();
  const translated = serviceTranslations[key];

  if (translated) return translated;

  return {
    name: service.name,
    description: service.description,
  };
}

function getServiceStyle(service) {
  const name = (service.name || "").toLowerCase();

  const iconMap = [
    { keyword: "academic", icon: BookOpen, tone: "pink" },
    { keyword: "document", icon: Box, tone: "yellow" },
    { keyword: "financial", icon: ShoppingCart, tone: "green" },
    { keyword: "registration", icon: Calendar, tone: "purple" },
    { keyword: "forms", icon: Pencil, tone: "blue" },
    { keyword: "student affairs", icon: User, tone: "pink" },
    { keyword: "transportation", icon: Map, tone: "yellow" },
    { keyword: "health", icon: Heart, tone: "green" },
    { keyword: "housing", icon: Home, tone: "purple" },
    { keyword: "technical", icon: Globe, tone: "blue" },
    { keyword: "faq", icon: MessageSquare, tone: "pink" },
    { keyword: "contact", icon: Phone, tone: "yellow" },
  ];

  return (
    iconMap.find((item) => name.includes(item.keyword)) || {
      icon: BookOpen,
      tone: "blue",
    }
  );
}

function PageHeader({
  isAdmin,
  isStudent,
  onManageRequests,
  onMyRequests,
  t,
}) {
  return (
    <header className="us-header">
      <div className="us-header__row">
        <Landmark size={23} className="us-header__icon" />

        <h1 className="us-header__title">{t.title}</h1>

        {isStudent && (
          <button
            type="button"
            className="us-admin-requests-btn"
            onClick={onMyRequests}
          >
            <ClipboardList size={17} />
            {t.myRequests}
          </button>
        )}

        {isAdmin && (
          <button
            type="button"
            className="us-admin-requests-btn"
            onClick={onManageRequests}
          >
            <ClipboardList size={17} />
            {t.manageRequests}
          </button>
        )}
      </div>

      <p className="us-header__sub">{t.subtitle}</p>
    </header>
  );
}

function Hero({ t }) {
  return (
    <section
      className="us-hero"
      style={{ backgroundImage: `url(${HERO_IMAGE})` }}
    >
      <div className="us-hero__overlay" />

      <div className="us-hero__content">
        <Landmark size={33} strokeWidth={1.75} />
        <h2 className="us-hero__title">{t.heroTitle}</h2>
      </div>
    </section>
  );
}

function FilterTabs({ items, active, onChange, isArabic, label }) {
  return (
    <div
      className="us-tabs"
      role="group"
      aria-label={label}
      dir={isArabic ? "rtl" : "ltr"}
    >
      {items.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={`us-tab${tab.id === active ? " us-tab--active" : ""}`}
          aria-pressed={tab.id === active}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

function ServiceCard({ service, onClick, isArabic }) {
  const { icon: Icon, tone } = getServiceStyle(service);
  const translated = translateService(service, isArabic);

  return (
    <button
      type="button"
      className="us-card"
      onClick={() => onClick(service)}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <span className={`us-card__icon us-card__icon--${tone}`}>
        <Icon size={20} />
      </span>

      <span className="us-card__text">
        <span className="us-card__title">{translated.name}</span>
        <span className="us-card__desc">{translated.description}</span>
      </span>

      <ArrowRight
        size={17}
        className={`us-card__arrow ${isArabic ? "" : "us-flip"}`}
      />
    </button>
  );
}

export default function UniversityServices() {
  const navigate = useNavigate();
  const { language } = useLanguage();

  const isArabic = language === "ar";
  const t = translations[isArabic ? "ar" : "en"];

  const isAdmin = hasAnyRole(["Admin"]);
  const isStudent = hasAnyRole(["Student"]);

  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadUniversityServices() {
      try {
        setLoading(true);
        setError("");

        const categoriesData = await getServiceCategories();

        const servicesData = await Promise.all(
          categoriesData.map((category) =>
            getServicesByCategory(category.id)
          )
        );

        if (cancelled) return;

        setCategories(categoriesData);
        setServices(servicesData.flat());
      } catch (err) {
        if (!cancelled) {
          setError(err.message || t.loadError);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadUniversityServices();

    return () => {
      cancelled = true;
    };
  }, [t.loadError]);

  const tabs = [
    {
      id: "all",
      label: t.allServices,
    },
    ...categories.map((category) => ({
      id: category.id,
      label: translateCategory(category.name, isArabic),
    })),
  ];

  const visibleServices =
    activeTab === "all"
      ? services
      : services.filter(
          (service) => String(service.categoryId) === String(activeTab)
        );

  const handleService = (service) => {
    navigate(`/university-services/${service.id}`);
  };

  const handleManageRequests = () => {
    navigate("/university-services/requests");
  };

  const handleMyRequests = () => {
    navigate("/university-services/my-requests");
  };

  return (
    <div className="us-root" dir={isArabic ? "rtl" : "ltr"}>
      <div className="us-page">
        <PageHeader
          isAdmin={isAdmin}
          isStudent={isStudent}
          onManageRequests={handleManageRequests}
          onMyRequests={handleMyRequests}
          t={t}
        />

        <Hero t={t} />

        <FilterTabs
          items={tabs}
          active={activeTab}
          onChange={setActiveTab}
          isArabic={isArabic}
          label={t.filterLabel}
        />

        {loading && <p>{t.loading}</p>}

        {error && <p role="alert">{error}</p>}

        {!loading && !error && (
          <div className="us-grid">
            {visibleServices.length > 0 ? (
              visibleServices.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  onClick={handleService}
                  isArabic={isArabic}
                />
              ))
            ) : (
              <p>{t.empty}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

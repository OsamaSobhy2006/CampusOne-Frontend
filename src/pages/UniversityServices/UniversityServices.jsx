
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

function getServiceStyle(service) {
  const name = service.name.toLowerCase();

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
}) {
  return (
    <header className="us-header">
      <div className="us-header__row">
        <Landmark size={23} className="us-header__icon" />
        <h1 className="us-header__title">University Services</h1>

        {isStudent && (
          <button
            type="button"
            className="us-admin-requests-btn"
            onClick={onMyRequests}
          >
            <ClipboardList size={17} />
            My Service Requests
          </button>
        )}

        {isAdmin && (
          <button
            type="button"
            className="us-admin-requests-btn"
            onClick={onManageRequests}
          >
            <ClipboardList size={17} />
            Manage Service Requests
          </button>
        )}
      </div>

      <p className="us-header__sub">
        Access university services, manage your academic and administrative
        needs easily.
      </p>
    </header>
  );
}

function Hero() {
  return (
    <section
      className="us-hero"
      style={{ backgroundImage: `url(${HERO_IMAGE})` }}
    >
      <div className="us-hero__overlay" />
      <div className="us-hero__content">
        <Landmark size={33} strokeWidth={1.75} />
        <h2 className="us-hero__title">Your University Services Hub</h2>
      </div>
    </section>
  );
}

function FilterTabs({ items, active, onChange }) {
  return (
    <div className="us-tabs" role="group" aria-label="Filter services">
      {items.map((tab) => (
        <button
          key={tab}
          type="button"
          className={`us-tab${tab === active ? " us-tab--active" : ""}`}
          aria-pressed={tab === active}
          onClick={() => onChange(tab)}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}

function ServiceCard({ service, onClick }) {
  const { icon: Icon, tone } = getServiceStyle(service);

  return (
    <button
      type="button"
      className="us-card"
      onClick={() => onClick(service)}
    >
      <span className={`us-card__icon us-card__icon--${tone}`}>
        <Icon size={20} />
      </span>

      <span className="us-card__text">
        <span className="us-card__title">{service.name}</span>
        <span className="us-card__desc">{service.description}</span>
      </span>

      <ArrowRight size={17} className="us-card__arrow us-flip" />
    </button>
  );
}

export default function UniversityServices() {
  const navigate = useNavigate();

  const isAdmin = hasAnyRole(["Admin"]);
  const isStudent = hasAnyRole(["Student"]);

  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [activeTab, setActiveTab] = useState("All Services");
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
          setError(err.message || "Failed to load university services.");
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
  }, []);

  const tabs = [
    "All Services",
    ...categories.map((category) => category.name),
  ];

  const visibleServices =
    activeTab === "All Services"
      ? services
      : services.filter((service) => service.categoryName === activeTab);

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
    <div className="us-root">
      <div className="us-page">
        <PageHeader
          isAdmin={isAdmin}
          isStudent={isStudent}
          onManageRequests={handleManageRequests}
          onMyRequests={handleMyRequests}
        />

        <Hero />

        <FilterTabs
          items={tabs}
          active={activeTab}
          onChange={setActiveTab}
        />

        {loading && <p>Loading university services...</p>}

        {error && <p role="alert">{error}</p>}

        {!loading && !error && (
          <div className="us-grid">
            {visibleServices.length > 0 ? (
              visibleServices.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  onClick={handleService}
                />
              ))
            ) : (
              <p>No services available in this category.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

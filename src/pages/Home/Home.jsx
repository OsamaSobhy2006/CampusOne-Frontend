import { useLanguage } from "../../context/LanguageContext";
import { Link } from "react-router";
import "./Home.css";

import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Megaphone,
  CalendarDays,
  Users,
  UserCheck,
  BookOpen,
  Store,
  CircleHelp,
  Building2,
  Map,
  ShieldAlert,
  Activity,
  LayoutDashboard,
  MessageCircle,
  Settings,
} from "lucide-react";

import { useEffect, useState } from "react";
import { getCurrentUser } from "../../services/authService";
import { hasAnyRole } from "../../utils/authRoles";

const translations = {
  en: {
    welcome: "Welcome",
    greeting: (name) => `Good Morning, ${name}`,
    subGreeting: "May your day be productive and full of success!",
    aiPlaceholder: "Ask CampusOne AI...",
    mainRoutes: "Explore CampusOne",
    routes: {
      announcements: "Announcements",
      events: "Events",
      clubs: "Clubs",
      studyGroups: "Study Groups",
      library: "Library",
      marketplace: "Marketplace",
      lostFound: "Lost & Found",
      universityServices: "University Services",
      manageRequests: "Manage Student Requests",
      campusMap: "Campus Map",
      emergency: "Emergency / SOS",
      emergencyDashboard: "Emergency Dashboard",
      adminDashboard: "Admin Dashboard",
      chat: "Chat",
      aiAssistant: "AI Assistant",
      settings: "Settings",
    },
  },

  ar: {
    welcome: "مرحباً",
    greeting: (name) => `صباح الخير، ${name}`,
    subGreeting: "نتمنى لكِ يوماً مثمراً ومليئاً بالنجاح!",
    aiPlaceholder: "اسأل الذكاء الاصطناعي CampusOne...",
    mainRoutes: "استكشف CampusOne",
    routes: {
      announcements: "الإعلانات",
      events: "الفعاليات",
      clubs: "الأندية",
      studyGroups: "مجموعات الدراسة",
      library: "المكتبة",
      marketplace: "السوق",
      lostFound: "المفقودات والمعثورات",
      universityServices: "الخدمات الجامعية",
      manageRequests: "إدارة طلبات الطلاب",
      campusMap: "خريطة الحرم الجامعي",
      emergency: "الطوارئ / SOS",
      emergencyDashboard: "لوحة الطوارئ",
      adminDashboard: "لوحة الإدارة",
      chat: "المحادثات",
      aiAssistant: "المساعد الذكي",
      settings: "الإعدادات",
    },
  },
};

const ALL_ROLES = ["Student", "Professor", "Staff", "Admin"];

const routes = [
  {
    key: "announcements",
    path: "/announcements",
    icon: Megaphone,
    color: "orange",
    roles: ALL_ROLES,
  },
  {
    key: "events",
    path: "/events",
    icon: CalendarDays,
    color: "blue",
    roles: ALL_ROLES,
  },
  {
    key: "clubs",
    path: "/clubs",
    icon: UserCheck,
    color: "purple",
    roles: ["Student", "Admin"],
  },
  {
    key: "studyGroups",
    path: "/study-groups",
    icon: Users,
    color: "green",
    roles: ["Student", "Professor", "Admin"],
  },
  {
    key: "library",
    path: "/library",
    icon: BookOpen,
    color: "navy",
    roles: ALL_ROLES,
  },
  {
    key: "marketplace",
    path: "/sales",
    icon: Store,
    color: "blue",
    roles: ["Student", "Admin"],
  },
  {
    key: "lostFound",
    path: "/lost-found",
    icon: CircleHelp,
    color: "orange",
    roles: ALL_ROLES,
  },
  {
    key: "universityServices",
    path: "/university-services",
    icon: Building2,
    color: "teal",
    roles: ["Student"],
  },
  {
    key: "manageRequests",
    path: "/university-services/requests",
    icon: Building2,
    color: "teal",
    roles: ["Admin"],
  },
  {
    key: "campusMap",
    path: "/campus-map",
    icon: Map,
    color: "purple",
    roles: ALL_ROLES,
  },
  {
    key: "emergency",
    path: "/emergency",
    icon: ShieldAlert,
    color: "red",
    roles: ALL_ROLES,
  },
  {
    key: "emergencyDashboard",
    path: "/emergency/dashboard",
    icon: Activity,
    color: "red",
    roles: ["Staff", "Admin"],
  },
  {
    key: "adminDashboard",
    path: "/admin",
    icon: LayoutDashboard,
    color: "indigo",
    roles: ["Admin"],
  },
  {
    key: "chat",
    path: "/chat",
    icon: MessageCircle,
    color: "green",
    roles: ALL_ROLES,
  },
  {
    key: "aiAssistant",
    path: "/ai-assistant",
    icon: Sparkles,
    color: "indigo",
    roles: ALL_ROLES,
  },
  {
    key: "settings",
    path: "/settings",
    icon: Settings,
    color: "navy",
    roles: ALL_ROLES,
  },
];

const Home = () => {
  const { language } = useLanguage();

  const isAr = language === "ar";
  const t = translations[language] || translations.en;
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const [user, setUser] = useState(null);

  useEffect(() => {
    let active = true;

    const loadUser = async () => {
      try {
        const userData = await getCurrentUser();

        if (active) {
          setUser(userData);
        }
      } catch (error) {
        console.error("Failed to load current user:", error);
      }
    };

    loadUser();

    return () => {
      active = false;
    };
  }, []);

  const visibleRoutes = routes.filter((route) => hasAnyRole(route.roles));

  return (
    <div
      className={`home-container ${isAr ? "rtl" : "ltr"}`}
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="welcome-banner">
        <div className="banner-content">
          <div className="welcome-badge">{t.welcome}</div>

          <h1>{t.greeting(user?.firstName || "")}</h1>

          <p>{t.subGreeting}</p>

          <div className="ai-search-bar">
            <Sparkles className="ai-icon" size={18} />

            <input type="text" placeholder={t.aiPlaceholder} />

            <Link to="/ai-assistant" className="ai-submit-btn">
              <ArrowIcon size={16} />
            </Link>
          </div>
        </div>
      </div>

      <section className="main-routes-section">
        <div className="section-header">
          <h2>{t.mainRoutes}</h2>
        </div>

        <div className="main-routes-grid">
          {visibleRoutes.map((route) => {
            const Icon = route.icon;

            return (
              <Link
                key={route.key}
                to={route.path}
                className={`route-card ${route.color}`}
              >
                <div className="route-icon">
                  <Icon size={23} strokeWidth={1.9} />
                </div>

                <span>{t.routes[route.key]}</span>

                <ArrowIcon className="route-arrow" size={16} />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Home;
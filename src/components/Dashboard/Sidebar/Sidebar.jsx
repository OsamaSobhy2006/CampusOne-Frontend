import { NavLink } from "react-router";
import {
  Home,
  Megaphone,
  CalendarDays,
  UsersRound,
  UserRoundPlus,
  BookOpen,
  ShoppingCart,
  Search,
  University,
  Map,
  ShieldCheck,
  MessageSquare,
  Sparkles,
  Settings,
} from "lucide-react";
import LanguageSwitcher from "../../Common/LanguageSwitcher";
import "./Sidebar.css";

const navigationItems = [
  {
    key: "home",
    path: "/home",
    icon: Home,
    en: "Home",
    ar: "الرئيسية",
  },
  {
    key: "announcements",
    path: "/announcements",
    icon: Megaphone,
    en: "Announcements",
    ar: "الإعلانات",
  },
  {
    key: "events",
    path: "/events",
    icon: CalendarDays,
    en: "Events",
    ar: "الفعاليات",
  },
  {
    key: "clubs",
    path: "/clubs",
    icon: UsersRound,
    en: "Clubs",
    ar: "النوادي",
  },
  {
    key: "study-groups",
    path: "/study-groups",
    icon: UserRoundPlus,
    en: "Study Groups",
    ar: "مجموعات الدراسة",
  },
  {
    key: "library",
    path: "/library",
    icon: BookOpen,
    en: "Library",
    ar: "المكتبة",
  },
  {
    key: "sales",
    path: "/sales",
    icon: ShoppingCart,
    en: "Marketplace",
    ar: "المبيعات",
  },
  {
    key: "lost-found",
    path: "/lost-found",
    icon: Search,
    en: "Lost & Found",
    ar: "المفقودات والموجودات",
  },
  {
    key: "university-services",
    path: "/university-services",
    icon: University,
    en: "University Services",
    ar: "خدمات الجامعة",
  },
  {
    key: "campus-map",
    path: "/campus-map",
    icon: Map,
    en: "Campus Map",
    ar: "خريطة الحرم",
  },
  {
    key: "emergency",
    path: "/emergency",
    icon: ShieldCheck,
    en: "Emergency / SOS",
    ar: "الطوارئ / SOS",
  },
  {
    key: "chat",
    path: "/chat",
    icon: MessageSquare,
    en: "Chat",
    ar: "المحادثات",
  },
  {
    key: "ai-assistant",
    path: "/ai-assistant",
    icon: Sparkles,
    en: "AI Assistant",
    ar: "المساعد الذكي",
  },
];

function Sidebar({ language, setLanguage }) {
  const isArabic = language === "ar";

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <BookOpen
            size={29}
            strokeWidth={1.8}
          />
        </div>

        <div className="sidebar-brand-info">
          <h1>CampusOne</h1>

          <p>
            {isArabic ? (
              <>
                حرمك الجامعي، مجتمعك
                <br />
                معًا بشكل أذكى
              </>
            ) : (
              <>
                Your Campus, Your Community
                <br />
                Smarter Together
              </>
            )}
          </p>
        </div>
      </div>

      <div className="sidebar-language">
        <LanguageSwitcher
          language={language}
          setLanguage={setLanguage}
        />
      </div>

      <nav className="sidebar-navigation">
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon
                className="sidebar-icon"
                size={20}
                strokeWidth={1.8}
              />

              <span className="sidebar-link-text">
                {isArabic ? item.ar : item.en}
              </span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <Settings
            className="sidebar-icon"
            size={20}
            strokeWidth={1.8}
          />

          <span className="sidebar-link-text">
            {isArabic ? "الإعدادات" : "Settings"}
          </span>
        </NavLink>
      </div>
    </aside>
  );
}

export default Sidebar;
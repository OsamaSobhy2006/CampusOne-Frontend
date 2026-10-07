import { NavLink } from 'react-router-dom';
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
} from 'lucide-react';
import './Sidebar.css';

const navigationItems = [
  {
    name: 'Home',
    path: '/home',
    icon: Home,
  },
  {
    name: 'Announcements',
    path: '/announcements',
    icon: Megaphone,
  },
  {
    name: 'Events',
    path: '/events',
    icon: CalendarDays,
  },
  {
    name: 'Clubs',
    path: '/clubs',
    icon: UsersRound,
  },
  {
    name: 'Study Groups',
    path: '/study-groups',
    icon: UserRoundPlus,
  },
  {
    name: 'Library',
    path: '/library',
    icon: BookOpen,
  },
  {
    name: 'Marketplace',
    path: '/sales',
    icon: ShoppingCart,
  },
  {
    name: 'Lost & Found',
    path: '/lost-found',
    icon: Search,
  },
  {
    name: 'University Services',
    path: '/university-services',
    icon: University,
  },
  {
    name: 'Campus Map',
    path: '/campus-map',
    icon: Map,
  },
  {
    name: 'Emergency / SOS',
    path: '/emergency',
    icon: ShieldCheck,
  },
  {
    name: 'Chat',
    path: '/chat',
    icon: MessageSquare,
  },
  {
    name: 'AI Assistant',
    path: '/ai-assistant',
    icon: Sparkles,
  },
];

function Sidebar({ language }) {
  const isArabic = language === 'ar';

  const arabicNames = {
    Home: 'الرئيسية',
    Announcements: 'الإعلانات',
    Events: 'الفعاليات',
    Clubs: 'النوادي',
    'Study Groups': 'مجموعات الدراسة',
    Library: 'المكتبة',
    'Marketplace': ' المبيعات',
    'Lost & Found': 'المفقودات والموجودات',
    'University Services': 'خدمات الجامعة',
    'Campus Map': 'خريطة الحرم',
    'Emergency / SOS': 'الطوارئ / SOS',
    Chat: 'المحادثات',
    'AI Assistant': 'المساعد الذكي',
    Settings: 'الإعدادات',
  };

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

      <nav className="sidebar-navigation">
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon
                className="sidebar-icon"
                size={20}
                strokeWidth={1.8}
              />

              <span className="sidebar-link-text">
                {isArabic ? arabicNames[item.name] : item.name}
              </span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? 'active' : ''}`
          }
        >
          <Settings
            className="sidebar-icon"
            size={20}
            strokeWidth={1.8}
          />

          <span className="sidebar-link-text">
            {isArabic ? 'الإعدادات' : 'Settings'}
          </span>
        </NavLink>
      </div>
    </aside>
  );
}

export default Sidebar;
import { NavLink, useNavigate } from 'react-router';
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
  ShieldAlert,
  Shield,
  MessageSquare,
  Sparkles,
  Settings,
  LogOut,
} from 'lucide-react';
import './Sidebar.css';
import { hasAnyRole } from '../../../utils/authRoles';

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
    roles: ['Student', 'Admin'],
  },
  {
    name: 'Study Groups',
    path: '/study-groups',
    icon: UserRoundPlus,
    roles: ['Student', 'Professor', 'Admin'],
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
    roles: ['Student', 'Admin'],
  },
  {
    name: 'Lost & Found',
    path: '/lost-found',
    icon: Search,
    roles: ['Student', 'Professor', 'Staff', 'Admin'],
  },
  {
  name: 'University Services',
  path: '/university-services',
  icon: University,
  roles: ['Student'],
},

{
  name: 'Manage Student Requests',
  path: '/university-services/requests',
  icon: University,
  roles: ['Admin'],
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
    name: 'Emergency Dashboard',
    path: '/emergency/dashboard',
    icon: ShieldAlert,
    roles: ['Admin', 'Staff'],
  },
  {
    name: 'Admin Dashboard',
    path: '/admin',
    icon: Shield,
    roles: ['Admin'],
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
  const navigate = useNavigate();
  const isArabic = language === 'ar';

  const arabicNames = {
    Home: 'الرئيسية',
    Announcements: 'الإعلانات',
    Events: 'الفعاليات',
    Clubs: 'النوادي',
    'Study Groups': 'مجموعات الدراسة',
    Library: 'المكتبة',
    Marketplace: 'المبيعات',
    'Lost & Found': 'المفقودات والموجودات',
    'University Services': 'خدمات الجامعة',
    'Campus Map': 'خريطة الحرم',
    'Emergency / SOS': 'الطوارئ / SOS',
    'Emergency Dashboard': 'لوحة عمليات الطوارئ',
    'Admin Dashboard': 'لوحة تحكم الإدارة',
    Chat: 'المحادثات',
    'AI Assistant': 'المساعد الذكي',
    Settings: 'الإعدادات',
    Logout: 'تسجيل الخروج',
    'Manage Student Requests': 'إدارة طلبات الطلاب',
  };

  const visibleItems = navigationItems.filter((item) =>
    hasAnyRole(item.roles)
  );

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    localStorage.removeItem('userName');
    sessionStorage.clear();
    navigate('/login', { replace: true });
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <BookOpen size={29} strokeWidth={1.8} />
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
        {visibleItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/emergency'}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon className="sidebar-icon" size={20} strokeWidth={1.8} />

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
          <Settings className="sidebar-icon" size={20} strokeWidth={1.8} />

          <span className="sidebar-link-text">
            {isArabic ? arabicNames.Settings : 'Settings'}
          </span>
        </NavLink>

        <button
          type="button"
          onClick={handleLogout}
          className="sidebar-link sidebar-logout-btn"
        >
          <LogOut className="sidebar-icon" size={20} strokeWidth={1.8} />

          <span className="sidebar-link-text">
            {isArabic ? arabicNames.Logout : 'Logout'}
          </span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
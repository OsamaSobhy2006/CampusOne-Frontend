import { useEffect, useState } from 'react';
import { Bell, Search } from 'lucide-react';
import LanguageSwitcher from '../../Common/LanguageSwitcher';
import { getCurrentUser } from '../../../services/authService';
import './Navbar.css';

function Navbar({ language, setLanguage }) {
  const isArabic = language === 'ar';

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
        console.error('Failed to load current user:', error);
      }
    };

    loadUser();

    return () => {
      active = false;
    };
  }, []);

  const fullName = user?.fullName || user?.email || '';

  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part.charAt(0).toUpperCase())
    .join('');

  const role = user?.roles?.[0] || '';

  const translatedRole = {
    Student: isArabic ? 'طالب' : 'Student',
    Admin: isArabic ? 'مسؤول' : 'Admin',
    Trainer: isArabic ? 'مدرب' : 'Trainer',
  };

  return (
    <header className="dashboard-navbar">
      <div className="navbar-search">
        <Search size={17} strokeWidth={1.8} />

        <input
          type="text"
          placeholder={
            isArabic
              ? 'ابحث عن أي شيء في CampusOne...'
              : 'Search for anything in CampusOne...'
          }
        />
      </div>

      <div className="navbar-right">
        <LanguageSwitcher
          language={language}
          setLanguage={setLanguage}
        />

        <button
          type="button"
          className="navbar-notification"
          aria-label={isArabic ? 'الإشعارات' : 'Notifications'}
        >
          <Bell size={19} strokeWidth={1.8} />
        </button>

        <div className="navbar-user">
          <div className="navbar-avatar">
            {initials || 'U'}
          </div>

          <div className="navbar-user-info">
            <span className="navbar-user-name">
              {fullName}
            </span>

            <span className="navbar-user-role">
              {translatedRole[role] || role}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
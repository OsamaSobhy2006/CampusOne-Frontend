import { Bell, Search } from 'lucide-react';
import LanguageSwitcher from '../../Common/LanguageSwitcher';
import './Navbar.css';

function Navbar({ language, setLanguage }) {
  const isArabic = language === 'ar';

  return (
    <header className="dashboard-navbar">
      <div className="navbar-search">
        <Search
          size={17}
          strokeWidth={1.8}
        />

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
          <Bell
            size={19}
            strokeWidth={1.8}
          />

        </button>

        <div className="navbar-user">
          <div className="navbar-avatar">
            EB
          </div>

          <div className="navbar-user-info">
            <span className="navbar-user-name">
              {isArabic ? 'رفاعى الدسوقى' : 'Refa3y El-Desouky'}
            </span>

            <span className="navbar-user-role">
              {isArabic ? 'طالب' : 'Student'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
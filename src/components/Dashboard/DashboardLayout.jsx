import { useState } from 'react';
import { Outlet } from 'react-router';
import Sidebar from './Sidebar/Sidebar';
import './DashboardLayout.css';
import Navbar from './Navbar/Navbar';

function Dashboard() {
  const [language, setLanguage] = useState('en');

  const isArabic = language === 'ar';

  return (
    <div
      className={`dashboard ${isArabic ? 'rtl' : 'ltr'}`}
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      <Sidebar
        language={language}
      />

      <div className="dashboard-main">
        <Navbar
          language={language}
          setLanguage={setLanguage}
        />

        <main className="dashboard-content">
          <Outlet context={{ language, setLanguage }} />
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
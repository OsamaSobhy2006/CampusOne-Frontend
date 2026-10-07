import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar/Sidebar';
import Navbar from './Navbar/Navbar';
import './DashboardLayout.css';

function Dashboard() {
  const [language, setLanguage] = useState('en');

  const isArabic = language === 'ar';

  return (
    <div
      className={`dashboard ${isArabic ? 'rtl' : 'ltr'}`}
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      <Sidebar language={language} />

      <div className="dashboard-main">
        <Navbar language={language} setLanguage={setLanguage} />

        <main className="dashboard-content">
          <Outlet context={{ language, setLanguage }} />
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
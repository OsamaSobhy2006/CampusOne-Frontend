import { Outlet } from 'react-router';
import { useLanguage } from "../../context/LanguageContext";
import Sidebar from './Sidebar/Sidebar';
import Navbar from './Navbar/Navbar';
import './DashboardLayout.css';

function Dashboard() {
  const { language, setLanguage } = useLanguage();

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
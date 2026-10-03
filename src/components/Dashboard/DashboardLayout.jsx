import { useState } from "react";
import { Outlet } from "react-router";
import Sidebar from "./Sidebar/Sidebar";
import "./DashboardLayout.css";

function Dashboard() {
  const [language, setLanguage] = useState("en");

  const isArabic = language === "ar";

  return (
    <div
      className="dashboard"
      dir={isArabic ? "rtl" : "ltr"}
    >
      <Sidebar
        language={language}
        setLanguage={setLanguage}
      />

      <main className="dashboard-content">
        <Outlet context={{ language, setLanguage }} />
      </main>
    </div>
  );
}

export default Dashboard;
import { useLanguage } from "../../context/LanguageContext";
import { Link } from 'react-router';
import './Home.css';
import { 
  Sparkles, ShieldAlert, HelpCircle, Users, 
  UserCheck, ShoppingBag, BookOpen, ArrowRight, ArrowLeft, Calendar,
  MapPin, Plus 
} from 'lucide-react';

import webDevImg from '../../assets/image-1.png';
import aiConfImg from '../../assets/image-2.png';
import techClubImg from '../../assets/image-3.png';
import libraryImg from '../../assets/image-4.png';


const translations = {
  en: {
    welcome: "Welcome",
    greeting: "Good Morning, Eman",
    subGreeting: "May your day be productive and full of success!",
    aiPlaceholder: "Ask CampusOne AI...",
    quickServices: "Quick Services",
    services: {
      emergency: "Emergency",
      lostFound: "Lost & Found",
      studyGroups: "Study Groups",
      clubs: "Clubs",
      sales: "Sales",
      library: "Library"
    },
    latestAnnouncements: "Latest Announcements",
    upcomingEvents: "Upcoming Events",
    myStudyGroups: "My Study Groups",
    createNewGroup: "Create New Group",
    quickLinks: "Quick Links",
    recommendedForYou: "Recommended for You",
    viewAll: "View All"
  },
  ar: {
    welcome: "مرحباً",
    greeting: "صباح الخير، إيمان",
    subGreeting: "نتمنى لكِ يوماً مثمراً ومكتملاً بالنجاح!",
    aiPlaceholder: "اسأل الذكاء الاصطناعي CampusOne...",
    quickServices: "الخدمات السريعة",
    services: {
      emergency: "الطوارئ",
      lostFound: "المفقودات والمعثورات",
      studyGroups: "مجموعات الدراسة",
      clubs: "الأندية",
      sales: "المبيعات",
      library: "المكتبة"
    },
    latestAnnouncements: "أحدث الإعلانات",
    upcomingEvents: "الفعاليات القادمة",
    myStudyGroups: "مجموعاتي الدراسية",
    createNewGroup: "إنشاء مجموعة جديدة",
    quickLinks: "روابط سريعة",
    recommendedForYou: "مقترح لكِ",
    viewAll: "عرض الكل"
  }
};

const Home = () => {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const t = translations[language] || translations.en;
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  return (
    <div className="home-container">
      
      <div className="welcome-banner">
        <div className="banner-content">
          <div className="welcome-badge">{t.welcome}</div>
          <h1>{t.greeting}</h1>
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

      <div className="section-header">
        <h2>{t.quickServices}</h2>
      </div>
      <div className="quick-services-grid">
        <Link to="/emergency" className="service-card red">
          <ShieldAlert size={20} />
          <span>{t.services.emergency}</span>
        </Link>
        <Link to="/lost-found" className="service-card orange">
          <HelpCircle size={20} />
          <span>{t.services.lostFound}</span>
        </Link>
        <Link to="/study-groups" className="service-card green">
          <Users size={20} />
          <span>{t.services.studyGroups}</span>
        </Link>
        <Link to="/clubs" className="service-card purple">
          <UserCheck size={20} />
          <span>{t.services.clubs}</span>
        </Link>
        <Link to="/sales" className="service-card blue">
          <ShoppingBag size={20} />
          <span>{t.services.sales}</span>
        </Link>
        <Link to="/library" className="service-card navy">
          <BookOpen size={20} />
          <span>{t.services.library}</span>
        </Link>
      </div>

      <div className="grid-two-columns">
        <div className="dashboard-card">
          <div className="card-header">
            <h3>{t.latestAnnouncements}</h3>
            <Link to="/announcements" className="view-all">{t.viewAll} <ArrowIcon size={14} /></Link>
          </div>
          <div className="announcements-list">
            <Link to="/announcements" className="announcement-item">
              <div className="icon-box red-bg"><ShieldAlert size={16} /></div>
              <div className="item-content">
                <h4>{isAr ? "التسجيل لفصل الخريف 2025" : "Registration for Fall Semester 2025"}</h4>
                <p>{isAr ? "تم تحديث الموعد النهائي للتسجيل المبكر إلى 25 سبتمبر 2025." : "Deadline for early registration updated to 25th September 2025."}</p>
              </div>
              <ArrowIcon className="arrow-icon" size={16} />
            </Link>
            <Link to="/announcements" className="announcement-item">
              <div className="icon-box orange-bg"><HelpCircle size={16} /></div>
              <div className="item-content">
                <h4>{isAr ? "مؤتمر الذكاء الاصطناعي 2025" : "AI Conference 2025"}</h4>
                <p>{isAr ? "تدعوكم كلية حاسبات ومعلومات لحضور مؤتمر الذكاء الاصطناعي." : "The Faculty of Computer Science invites you to the AI Conference."}</p>
              </div>
              <ArrowIcon className="arrow-icon" size={16} />
            </Link>
            <Link to="/announcements" className="announcement-item">
              <div className="icon-box green-bg"><Users size={16} /></div>
              <div className="item-content">
                <h4>{isAr ? "أعمال صيانة بمبنى الكلية" : "Maintenance Work at Faculty Building"}</h4>
                <p>{isAr ? "ستكون هناك أعمال صيانة مؤقتة في مبنى الكلية." : "There will be temporary maintenance in the Faculty building."}</p>
              </div>
              <ArrowIcon className="arrow-icon" size={16} />
            </Link>
          </div>
        </div>

        <div className="dashboard-card">
          <div className="card-header">
            <h3>{t.upcomingEvents}</h3>
            <Link to="/events" className="view-all">{t.viewAll} <ArrowIcon size={14} /></Link>
          </div>
          <div className="events-list">
            <Link to="/events" className="event-item-link">
              <div className="event-item">
                <div className="date-badge"><span>25</span><small>{isAr ? "سبتمبر" : "Sep"}</small></div>
                <div className="item-content">
                  <h4>{isAr ? "ورشة عمل تطوير الويب" : "Web Development Workshop"}</h4>
                  <span className="event-time"><Calendar size={12} /> 10:00 AM - 2:00 PM</span>
                  <span className="event-loc"><MapPin size={12} /> {isAr ? "قاعة المجتمع، القاعة الرئيسية" : "Society Hall, Main Hall"}</span>
                </div>
              </div>
            </Link>
            <Link to="/events" className="event-item-link">
              <div className="event-item">
                <div className="date-badge"><span>28</span><small>{isAr ? "سبتمبر" : "Sep"}</small></div>
                <div className="item-content">
                  <h4>{isAr ? "مؤتمر الذكاء الاصطناعي 2025" : "AI Conference 2025"}</h4>
                  <span className="event-time"><Calendar size={12} /> 11:00 AM - 3:00 PM</span>
                  <span className="event-loc"><MapPin size={12} /> {isAr ? "القاعة الكبرى" : "Main Auditorium"}</span>
                </div>
              </div>
            </Link>
            <Link to="/events" className="event-item-link">
              <div className="event-item">
                <div className="date-badge"><span>01</span><small>{isAr ? "أكتوبر" : "Oct"}</small></div>
                <div className="item-content">
                  <h4>{isAr ? "النادي التكنولوجي: ابني وشارك" : "Tech Club: Build & Share"}</h4>
                  <span className="event-time"><Calendar size={12} /> 1:00 PM - 3:00 PM</span>
                  <span className="event-loc"><MapPin size={12} /> {isAr ? "معامل العمل المشترك 3" : "Co-working Lab 3"}</span>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid-two-columns">
        <div className="dashboard-card">
          <div className="card-header">
            <h3>{t.myStudyGroups}</h3>
            <Link to="/study-groups" className="view-all">{t.viewAll} <ArrowIcon size={14} /></Link>
          </div>
          <div className="groups-grid">
            <div className="group-card">
              <div className="icon-box orange-bg"><Users size={16} /></div>
              <div>
                <h4>{isAr ? "أنظمة قواعد البيانات" : "Database Systems"}</h4>
                <span>12 {isAr ? "عضو • نشط" : "members • Active"}</span>
              </div>
            </div>
            <div className="group-card">
              <div className="icon-box yellow-bg"><Users size={16} /></div>
              <div>
                <h4>{isAr ? "تطوير الويب" : "Web Development"}</h4>
                <span>8 {isAr ? "أعضاء • نشط" : "members • Active"}</span>
              </div>
            </div>
            <div className="group-card">
              <div className="icon-box green-bg"><Users size={16} /></div>
              <div>
                <h4>{isAr ? "هياكل البيانات والخوارزميات" : "Data Structures & Algorithms"}</h4>
                <span>15 {isAr ? "عضو • نشط" : "members • Active"}</span>
              </div>
            </div>
            <div className="group-card">
              <div className="icon-box purple-bg"><Users size={16} /></div>
              <div>
                <h4>{isAr ? "أنظمة التشغيل" : "Operating Systems"}</h4>
                <span>6 {isAr ? "أعضاء • نشط" : "members • Active"}</span>
              </div>
            </div>
          </div>
          <Link to="/study-groups" className="create-group-btn">
            <Plus size={16} /> {t.createNewGroup}
          </Link>
        </div>

        <div className="dashboard-card">
          <div className="card-header">
            <h3>{t.quickLinks}</h3>
          </div>
          <div className="quick-links-list">
            <Link to="/campus-map" className="quick-link-item">
              <div className="icon-box blue-bg"><MapPin size={16} /></div>
              <div>
                <h4>{isAr ? "خريطة الحرم الجامعي" : "Campus Map"}</h4>
                <p>{isAr ? "استكشف وأعرف طريقك داخل الحرم الجامعي" : "Find your way around campus"}</p>
              </div>
            </Link>
            <Link to="/university-services" className="quick-link-item">
              <div className="icon-box blue-bg"><BookOpen size={16} /></div>
              <div>
                <h4>{isAr ? "طلبات الخدمات" : "Service Requests"}</h4>
                <p>{isAr ? "اطلب خدمات الصيانة أو الدعم" : "Request maintenance or services"}</p>
              </div>
            </Link>
            <Link to="/library" className="quick-link-item">
              <div className="icon-box blue-bg"><BookOpen size={16} /></div>
              <div>
                <h4>{isAr ? "موارد المكتبة" : "Library Resources"}</h4>
                <p>{isAr ? "الوصول للكتب والمكتبة الرقمية" : "Access books & digital database"}</p>
              </div>
            </Link>
            <Link to="/chat" className="quick-link-item">
              <div className="icon-box blue-bg"><HelpCircle size={16} /></div>
              <div>
                <h4>{isAr ? "التواصل مع الدعم" : "Contact Support"}</h4>
                <p>{isAr ? "احصل على مساعدة من الدعم الفني أو الإدارة" : "Get help from IT or admin"}</p>
              </div>
            </Link>
          </div>
        </div>
      </div>

      <div className="dashboard-card">
        <div className="card-header">
          <h3>{t.recommendedForYou}</h3>
          <Link to="/events" className="view-all">{t.viewAll} <ArrowIcon size={14} /></Link>
        </div>
        <div className="recommended-grid">
          <Link to="/events" className="recommend-card">
            <img src={webDevImg} alt="Web Development Workshop" className="recommend-img" />
            <h4>{isAr ? "ورشة عمل تطوير الويب" : "Web Development Workshop"}</h4>
            <p>{isAr ? "12 أكتوبر • قاعة الكلية" : "12 Oct • Faculty Auditorium"}</p>
          </Link>
          <Link to="/events" className="recommend-card">
            <img src={aiConfImg} alt="AI Conference 2025" className="recommend-img" />
            <h4>{isAr ? "مؤتمر الذكاء الاصطناعي 2025" : "AI Conference 2025"}</h4>
            <p>{isAr ? "15 أكتوبر • القاعة الكبرى" : "15 Oct • Main Hall"}</p>
          </Link>
          <Link to="/events" className="recommend-card">
            <img src={techClubImg} alt="Tech Club: Build & Share" className="recommend-img" />
            <h4>{isAr ? "النادي التكنولوجي: ابني وشارك" : "Tech Club: Build & Share"}</h4>
            <p>{isAr ? "17 أكتوبر • معامل العمل المشترك 3" : "17 Oct • Coworking Lab 3"}</p>
          </Link>
          <Link to="/events" className="recommend-card">
            <img src={libraryImg} alt="Library Orientation" className="recommend-img" />
            <h4>{isAr ? "اللقاء التعريفي بالمكتبة" : "Library Orientation"}</h4>
            <p>{isAr ? "20 أكتوبر • مكتبة الحرم الجامعي" : "20 Oct • Campus Library"}</p>
          </Link>
        </div>
      </div>

    </div>
  );
};

export default Home;
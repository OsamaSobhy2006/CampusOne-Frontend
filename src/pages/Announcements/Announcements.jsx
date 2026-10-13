import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import './Announcements.css';
import { 
  Megaphone, Clock, ArrowRight, ArrowLeft, 
  Grid, BookOpen, Building, Calendar, ShieldAlert, Sparkles 
} from 'lucide-react';

const translations = {
  en: {
    title: "Announcements",
    subtitle: "Stay updated with the latest news, notices, and important information from the university.",
    bannerTitle: "Stay Informed!",
    bannerSub: "Check the latest announcements, important updates and university news.",
    filterSideTitle: "Filter by Category",
    smallStepsTitle: "Small Steps. Big Goals.",
    smallStepsSub: "Everything you need, in one connected campus.",
    categories: {
      all: "All",
      academic: "Academic",
      administrative: "Administrative",
      events: "Events",
      general: "General",
      urgent: "Urgent"
    },
    items: [
      {
        id: 1,
        categoryKey: "academic",
        categoryName: "Academic",
        title: "Registration for Fall Semester 2025",
        desc: "Dear students, registration will start on 25 September 2025.",
        time: "20 Sep 2025 - 10:30 AM",
        icon: ShieldAlert,
        colorClass: "pink-badge"
      },
      {
        id: 2,
        categoryKey: "events",
        categoryName: "Events",
        title: "AI Conference 2025",
        desc: "The Faculty of Computers invites you to the AI Conference.",
        time: "20 Sep 2025 - 10:30 AM",
        icon: Calendar,
        colorClass: "yellow-badge"
      },
      {
        id: 3,
        categoryKey: "administrative",
        categoryName: "Administrative",
        title: "Maintenance Work at Faculty Building",
        desc: "There will be maintenance work in the faculty building.",
        time: "20 Sep 2025 - 10:30 AM",
        icon: Building,
        colorClass: "green-badge"
      },
      {
        id: 4,
        categoryKey: "general",
        categoryName: "General",
        title: "New Library Resources Available",
        desc: "New books and digital resources are now available.",
        time: "20 Sep 2025 - 10:30 AM",
        icon: BookOpen,
        colorClass: "purple-badge"
      },
      {
        id: 5,
        categoryKey: "urgent",
        categoryName: "Clubs",
        title: "Tech Club Recruitment",
        desc: "The Tech Club is looking for new members.",
        time: "20 Sep 2025 - 10:30 AM",
        icon: Megaphone,
        colorClass: "blue-badge"
      }
    ]
  },
  ar: {
    title: "الإعلانات",
    subtitle: "ابقَ على اطلاع بأحدث الأخبار، التنويهات، والمعلومات الهامة من الجامعة.",
    bannerTitle: "كن على علم بآخر المستجدات!",
    bannerSub: "تفقد أحدث الإعلانات، التحديثات الهامة، وأخبار الجامعة.",
    filterSideTitle: "التصفية حسب الفئة",
    smallStepsTitle: "خطوات صغيرة. أهداف كبيرة.",
    smallStepsSub: "كل ما تحتاجه في مكان واحد داخل الحرم الجامعي.",
    categories: {
      all: "الكل",
      academic: "أكاديمي",
      administrative: "إداري",
      events: "الفعاليات",
      general: "عام",
      urgent: "عاجل"
    },
    items: [
      {
        id: 1,
        categoryKey: "academic",
        categoryName: "أكاديمي",
        title: "التسجيل لفصل الخريف 2025",
        desc: "عزيزي الطالب، سيبدأ التسجيل المبكر في 25 سبتمبر 2025.",
        time: "20 سبتمبر 2025 - 10:30 صباحاً",
        icon: ShieldAlert,
        colorClass: "pink-badge"
      },
      {
        id: 2,
        categoryKey: "events",
        categoryName: "الفعاليات",
        title: "مؤتمر الذكاء الاصطناعي 2025",
        desc: "تدعوكم كلية الحاسبات والمعلومات لحضور مؤتمر الذكاء الاصطناعي.",
        time: "20 سبتمبر 2025 - 10:30 صباحاً",
        icon: Calendar,
        colorClass: "yellow-badge"
      },
      {
        id: 3,
        categoryKey: "administrative",
        categoryName: "إداري",
        title: "أعمال صيانة بمبنى الكلية",
        desc: "ستكون هناك أعمال صيانة دورية ومؤقتة في مبنى الكلية.",
        time: "20 سبتمبر 2025 - 10:30 صباحاً",
        icon: Building,
        colorClass: "green-badge"
      },
      {
        id: 4,
        categoryKey: "general",
        categoryName: "عام",
        title: "إتاحة مصادر جديدة بالمكتبة الرقمية",
        desc: "تم إضافة مجموعة جديدة من الكتب الرقمية والمراجع الإلكترونية.",
        time: "20 سبتمبر 2025 - 10:30 صباحاً",
        icon: BookOpen,
        colorClass: "purple-badge"
      },
      {
        id: 5,
        categoryKey: "urgent",
        categoryName: "الأندية",
        title: "فتح باب الانضمام لنادي التكنولوجيا",
        desc: "يبحث نادي التكنولوجيا عن أعضاء جُدد للانضمام للفريق.",
        time: "20 سبتمبر 2025 - 10:30 صباحاً",
        icon: Megaphone,
        colorClass: "blue-badge"
      }
    ]
  }
};

const Announcements = () => {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const t = translations[language] || translations.en;

  const [activeCategory, setActiveCategory] = useState('all');

  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const filteredAnnouncements = activeCategory === 'all'
    ? t.items
    : t.items.filter(item => item.categoryKey === activeCategory);

  return (
    <div className="announcements-container">
      
      {/* Header */}
      <div className="announcements-page-header">
        <div className="header-icon">
          <Megaphone size={22} />
        </div>
        <div>
          <h1>{t.title}</h1>
          <p>{t.subtitle}</p>
        </div>
      </div>

      {/* Top Purple Banner */}
      <div className="stay-informed-banner">
        <div className="banner-info">
          <h2>{t.bannerTitle}</h2>
          <p>{t.bannerSub}</p>
        </div>
        <div className="banner-icon-bg">
          <Megaphone size={40} />
        </div>
      </div>

      {/* Categories Top Filter Buttons */}
      <div className="horizontal-categories">
        <button 
          className={`category-pill ${activeCategory === 'all' ? 'active' : ''}`}
          onClick={() => setActiveCategory('all')}
        >
          {t.categories.all}
        </button>
        <button 
          className={`category-pill ${activeCategory === 'academic' ? 'active' : ''}`}
          onClick={() => setActiveCategory('academic')}
        >
          {t.categories.academic}
        </button>
        <button 
          className={`category-pill ${activeCategory === 'administrative' ? 'active' : ''}`}
          onClick={() => setActiveCategory('administrative')}
        >
          {t.categories.administrative}
        </button>
        <button 
          className={`category-pill ${activeCategory === 'events' ? 'active' : ''}`}
          onClick={() => setActiveCategory('events')}
        >
          {t.categories.events}
        </button>
        <button 
          className={`category-pill ${activeCategory === 'general' ? 'active' : ''}`}
          onClick={() => setActiveCategory('general')}
        >
          {t.categories.general}
        </button>
        <button 
          className={`category-pill ${activeCategory === 'urgent' ? 'active' : ''}`}
          onClick={() => setActiveCategory('urgent')}
        >
          {t.categories.urgent}
        </button>
      </div>

      {/* Main Two Columns Layout */}
      <div className="announcements-layout">
        
        {/* Left Side: Announcements List */}
        <div className="announcements-list-wrapper">
          {filteredAnnouncements.map((item) => {
            const IconComponent = item.icon;
            return (
              <div className="announcement-row-item" key={item.id}>
                <div className={`badge-icon-box ${item.colorClass}`}>
                  <IconComponent size={18} />
                </div>

                <div className="announcement-main-content">
                  <span className="category-label">{item.categoryName}</span>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                  <div className="time-stamp">
                    <Clock size={12} />
                    <span>{item.time}</span>
                  </div>
                </div>

                <div className="action-arrow">
                  <ArrowIcon size={18} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Side: Sidebar Filters & Motivation Card */}
        <div className="announcements-sidebar">
          
          {/* Side Categories Box */}
          <div className="sidebar-filter-card">
            <div className="card-top-title">
              <h3>{t.filterSideTitle}</h3>
              <ArrowIcon size={16} />
            </div>

            <div className="side-filter-list">
              <div 
                className={`side-filter-item ${activeCategory === 'all' ? 'active' : ''}`}
                onClick={() => setActiveCategory('all')}
              >
                <div className="item-label"><Grid size={16} /> <span>{t.categories.all}</span></div>
                <span className="count-badge">12</span>
              </div>
              
              <div 
                className={`side-filter-item ${activeCategory === 'academic' ? 'active' : ''}`}
                onClick={() => setActiveCategory('academic')}
              >
                <div className="item-label"><BookOpen size={16} /> <span>{t.categories.academic}</span></div>
                <span className="count-badge">10</span>
              </div>

              <div 
                className={`side-filter-item ${activeCategory === 'administrative' ? 'active' : ''}`}
                onClick={() => setActiveCategory('administrative')}
              >
                <div className="item-label"><Building size={16} /> <span>{t.categories.administrative}</span></div>
                <span className="count-badge">8</span>
              </div>

              <div 
                className={`side-filter-item ${activeCategory === 'events' ? 'active' : ''}`}
                onClick={() => setActiveCategory('events')}
              >
                <div className="item-label"><Calendar size={16} /> <span>{t.categories.events}</span></div>
                <span className="count-badge">6</span>
              </div>

              <div 
                className={`side-filter-item ${activeCategory === 'general' ? 'active' : ''}`}
                onClick={() => setActiveCategory('general')}
              >
                <div className="item-label"><Megaphone size={16} /> <span>{t.categories.general}</span></div>
                <span className="count-badge">4</span>
              </div>

              <div 
                className={`side-filter-item ${activeCategory === 'urgent' ? 'active' : ''}`}
                onClick={() => setActiveCategory('urgent')}
              >
                <div className="item-label"><ShieldAlert size={16} /> <span>{t.categories.urgent}</span></div>
                <span className="count-badge">2</span>
              </div>
            </div>
          </div>

          {/* Bottom Purple Motivation Card */}
          <div className="sidebar-motivation-card">
            <Sparkles size={24} className="sparkle-icon" />
            <h4>{t.smallStepsTitle}</h4>
            <p>{t.smallStepsSub}</p>
          </div>

        </div>

      </div>

    </div>
  );
};

export default Announcements;
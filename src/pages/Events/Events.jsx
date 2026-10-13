import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import './Events.css';
import { Calendar, MapPin, Plus, ArrowRight, ArrowLeft } from 'lucide-react';

import webDevImg from '../../assets/image-1.png'; 
import aiConfImg from '../../assets/image-2.png';
import techClubImg from '../../assets/image-3.png';
import libraryImg from '../../assets/image-4.png';
import eventImg5 from '../../assets/image-5.png';
import eventImg6 from '../../assets/image-6.png';

const translations = {
  en: {
    title: "Events",
    subtitle: "Discover exciting events, workshops and activities happening at Zagazig University.",
    createBtn: "Create Event",
    featuredBadge: "UPCOMING EVENT",
    featuredTitle: "AI Conference 2025",
    featuredDesc: "Explore the future of Artificial Intelligence with experts and industry leaders.",
    learnMore: "Learn More",
    viewDetails: "View Details",
    subText: "Discover, learn and connect with the CampusOne community.",
    categories: {
      all: "All Events",
      workshops: "Workshops",
      conferences: "Conferences",
      clubs: "Clubs & Activities",
      academic: "Academic",
      social: "Social"
    },
    events: [
      {
        id: 1,
        title: "Web Development Workshop",
        type: "Workshop",
        categoryKey: "workshops",
        dateBadge: "25 Sep",
        location: "Faculty of Computers",
        image: webDevImg
      },
      {
        id: 2,
        title: "AI Conference 2025",
        type: "Conference",
        categoryKey: "conferences",
        dateBadge: "28 Sep",
        location: "Main Hall",
        image: aiConfImg
      },
      {
        id: 3,
        title: "Tech Club: Build & Share",
        type: "Workshop",
        categoryKey: "clubs",
        dateBadge: "01 Oct",
        location: "Computer Lab 3",
        image: techClubImg
      },
      {
        id: 4,
        title: "Library Orientation",
        type: "Conference",
        categoryKey: "academic",
        dateBadge: "05 Oct",
        location: "Central Library",
        image: libraryImg
      },
      {
        id: 5,
        title: "Welcome Freshmen Day",
        type: "Workshop",
        categoryKey: "social",
        dateBadge: "10 Oct",
        location: "Main Campus",
        image: eventImg5
      },
      {
        id: 6,
        title: "Programming Competition",
        type: "Conference",
        categoryKey: "academic",
        dateBadge: "15 Oct",
        location: "Faculty of Computers",
        image: eventImg6
      }
    ]
  },
  ar: {
    title: "الفعاليات",
    subtitle: "استكشف أحدث الفعاليات، ورش العمل، والأنشطة المقامة في جامعة الزقازيق.",
    createBtn: "إنشاء فعالية",
    featuredBadge: "فعالية قادمة مميزة",
    featuredTitle: "مؤتمر الذكاء الاصطناعي 2025",
    featuredDesc: "استكشف مستقبل الذكاء الاصطناعي مع نخبة من الخبراء وراد الصناعة.",
    learnMore: "اعرف المزيد",
    viewDetails: "عرض التفاصيل",
    subText: "اكتشف، تعلم، وتواصل مع مجتمع CampusOne.",
    categories: {
      all: "جميع الفعاليات",
      workshops: "ورش عمل",
      conferences: "مؤتمرات",
      clubs: "أنشطة وأندية",
      academic: "أكاديمي",
      social: "اجتماعي"
    },
    events: [
      {
        id: 1,
        title: "ورشة عمل تطوير الويب",
        type: "ورشة عمل",
        categoryKey: "workshops",
        dateBadge: "25 سبتمبر",
        location: "كلية الحاسبات والمعلومات",
        image: webDevImg
      },
      {
        id: 2,
        title: "مؤتمر الذكاء الاصطناعي 2025",
        type: "مؤتمر",
        categoryKey: "conferences",
        dateBadge: "28 سبتمبر",
        location: "القاعة الكبرى",
        image: aiConfImg
      },
      {
        id: 3,
        title: "النادي التكنولوجي: ابني وشارك",
        type: "ورشة عمل",
        categoryKey: "clubs",
        dateBadge: "01 أكتوبر",
        location: "معمل الحاسب 3",
        image: techClubImg
      },
      {
        id: 4,
        title: "اللقاء التعريفي بالمكتبة",
        type: "مؤتمر",
        categoryKey: "academic",
        dateBadge: "05 أكتوبر",
        location: "المكتبة المركزية",
        image: libraryImg
      },
      {
        id: 5,
        title: "حفل استقبال الطلاب الجدد",
        type: "ورشة عمل",
        categoryKey: "social",
        dateBadge: "10 أكتوبر",
        location: "الحرم الجامعي الرئيسي",
        image: eventImg5
      },
      {
        id: 6,
        title: "مسابقة البرمجة",
        type: "مؤتمر",
        categoryKey: "academic",
        dateBadge: "15 أكتوبر",
        location: "كلية الحاسبات والمعلومات",
        image: eventImg6
      }
    ]
  }
};

const Events = () => {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const t = translations[language] || translations.en;

  const [activeCategory, setActiveCategory] = useState('all');

  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const filteredEvents = activeCategory === 'all'
    ? t.events
    : t.events.filter(ev => ev.categoryKey === activeCategory);

  return (
    <div className="events-page-container">
      
      {/* Header */}
      <div className="events-header-row">
        <div className="header-left">
          <div className="icon-badge-box">
            <Calendar size={22} />
          </div>
          <div>
            <h1>{t.title}</h1>
            <p>{t.subtitle}</p>
          </div>
        </div>

        <button className="create-event-btn">
          <Plus size={16} />
          <span>{t.createBtn}</span>
        </button>
      </div>

      {/* Featured Banner */}
      <div className="featured-event-banner">
        <div className="featured-content">
          <span className="featured-tag">{t.featuredBadge}</span>
          <h2>{t.featuredTitle}</h2>
          <p>{t.featuredDesc}</p>
          <button className="learn-more-btn">
            <span>{t.learnMore}</span>
            <ArrowIcon size={16} />
          </button>
        </div>
      </div>

      {/* Categories Filter Pills */}
      <div className="events-categories-bar">
        <button 
          className={`event-pill-btn ${activeCategory === 'all' ? 'active' : ''}`}
          onClick={() => setActiveCategory('all')}
        >
          {t.categories.all}
        </button>
        <button 
          className={`event-pill-btn ${activeCategory === 'workshops' ? 'active' : ''}`}
          onClick={() => setActiveCategory('workshops')}
        >
          {t.categories.workshops}
        </button>
        <button 
          className={`event-pill-btn ${activeCategory === 'conferences' ? 'active' : ''}`}
          onClick={() => setActiveCategory('conferences')}
        >
          {t.categories.conferences}
        </button>
        <button 
          className={`event-pill-btn ${activeCategory === 'clubs' ? 'active' : ''}`}
          onClick={() => setActiveCategory('clubs')}
        >
          {t.categories.clubs}
        </button>
        <button 
          className={`event-pill-btn ${activeCategory === 'academic' ? 'active' : ''}`}
          onClick={() => setActiveCategory('academic')}
        >
          {t.categories.academic}
        </button>
        <button 
          className={`event-pill-btn ${activeCategory === 'social' ? 'active' : ''}`}
          onClick={() => setActiveCategory('social')}
        >
          {t.categories.social}
        </button>
      </div>

      {/* Events Grid */}
      <div className="events-grid-3col">
        {filteredEvents.map((ev) => (
          <div className="event-item-card" key={ev.id}>
            
            <div className="card-image-box">
              <img src={ev.image} alt={ev.title} />
              <span className="type-badge">{ev.type}</span>
              <span className="date-chip">{ev.dateBadge}</span>
            </div>

            <div className="card-content-body">
              <h3>{ev.title}</h3>
              <p className="card-subtext">{t.subText}</p>

              <div className="card-location">
                <MapPin size={14} />
                <span>{ev.location}</span>
              </div>

              <button className="view-details-btn">
                <span>{t.viewDetails}</span>
                <ArrowIcon size={14} />
              </button>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
};

export default Events;
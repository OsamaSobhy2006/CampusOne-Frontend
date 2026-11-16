import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import './Clubs.css';
import { Users, Sparkles, BookOpen, UserCheck } from 'lucide-react';
import bannerImg from '../../assets/club-img.jpg';

const translations = {
  en: {
    title: "Clubs",
    subtitle: "Join clubs, meet new people, and be part of something great!",
    bannerTitle: "More Than Just Classes",
    bannerDesc: "Explore clubs, attend events, share your passion and build your community.",
    joinBtn: "Join",
    members: "members",
    categories: {
      all: "All Clubs",
      academic: "Academic",
      tech: "Tech & Programming",
      arts: "Arts & Culture",
      sports: "Sports",
      social: "Social",
      others: "Others"
    },
    clubs: [
      {
        id: 1,
        name: "Tech Club",
        desc: "Learn new technologies, work on projects, and grow your skills.",
        categoryKey: "tech",
        categoryName: "Tech & Programming",
        members: 45,
        icon: Sparkles,
        bgGradient: "linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)"
      },
      {
        id: 2,
        name: "AI & Machine Learning Club",
        desc: "Explore the world of AI and machine learning.",
        categoryKey: "academic",
        categoryName: "Academic",
        members: 61,
        icon: BookOpen,
        bgGradient: "linear-gradient(135deg, #0e7490 0%, #06b6d4 100%)"
      },
      {
        id: 3,
        name: "Football Club",
        desc: "Play, train, and enjoy the game with amazing teammates.",
        categoryKey: "sports",
        categoryName: "Sports",
        members: 89,
        icon: Users,
        bgGradient: "linear-gradient(135deg, #65a30d 0%, #84cc16 100%)"
      },
      {
        id: 4,
        name: "Art & Design Club",
        desc: "Unleash your creativity and join our artistic community.",
        categoryKey: "arts",
        categoryName: "Arts & Culture",
        members: 67,
        icon: Sparkles,
        bgGradient: "linear-gradient(135deg, #c026d3 0%, #e11d48 100%)"
      },
      {
        id: 5,
        name: "Volunteer Club",
        desc: "Make a difference in your community through meaningful initiatives.",
        categoryKey: "social",
        categoryName: "Social",
        members: 76,
        icon: BookOpen,
        bgGradient: "linear-gradient(135deg, #5b21b6 0%, #7c3aed 100%)"
      },
      {
        id: 6,
        name: "Photography Club",
        desc: "Capture moments, tell stories, share your vision.",
        categoryKey: "others",
        categoryName: "Others",
        members: 63,
        icon: Users,
        bgGradient: "linear-gradient(135deg, #854d0e 0%, #a16207 100%)"
      },
      {
        id: 7,
        name: "Business & Entrepreneurship",
        desc: "Turn your ideas into real projects and learn essential skills.",
        categoryKey: "academic",
        categoryName: "Academic",
        members: 110,
        icon: Sparkles,
        bgGradient: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)"
      },
      {
        id: 8,
        name: "UI/UX Club",
        desc: "Design better experiences and improve your creative skills.",
        categoryKey: "tech",
        categoryName: "Tech & Programming",
        members: 55,
        icon: BookOpen,
        bgGradient: "linear-gradient(135deg, #0f766e 0%, #0d9488 100%)"
      },
      {
        id: 9,
        name: "Cultural Exchange Club",
        desc: "Meet new people, learn about different cultures and share yours.",
        categoryKey: "social",
        categoryName: "Social",
        members: 107,
        icon: Users,
        bgGradient: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)"
      }
    ]
  },
  ar: {
    title: "الأندية",
    subtitle: "انضم للأندية، وتعرف على أصدقاء جُدد، وكن جزءاً من مجتمع متميز!",
    bannerTitle: "أكثر من مجرد المحاضرات",
    bannerDesc: "استكشف الأندية، شارك في الفعاليات، شارك شغفك وابنِ مجتمعك الطلابي.",
    joinBtn: "انضمام",
    members: "أعضاء",
    categories: {
      all: "جميع الأندية",
      academic: "أكاديمي",
      tech: "تكنولوجيا وبرمجة",
      arts: "فنون وثقافة",
      sports: "رياضة",
      social: "اجتماعي",
      others: "أخرى"
    },
    clubs: [
      {
        id: 1,
        name: "نادي التكنولوجيا",
        desc: "تعلم تقنيات جديدة، واعمل على مشاريع حقيقية وطور مهاراتك البرمجية.",
        categoryKey: "tech",
        categoryName: "تكنولوجيا وبرمجة",
        members: 45,
        icon: Sparkles,
        bgGradient: "linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)"
      },
      {
        id: 2,
        name: "نادي الذكاء الاصطناعي وتعلم الآلة",
        desc: "استكشف عالم الذكاء الاصطناعي وخوارزميات تعلم الآلة.",
        categoryKey: "academic",
        categoryName: "أكاديمي",
        members: 61,
        icon: BookOpen,
        bgGradient: "linear-gradient(135deg, #0e7490 0%, #06b6d4 100%)"
      },
      {
        id: 3,
        name: "نادي كرة القدم",
        desc: "العب، تدرب، واستمتع بالرياضة مع زملائك في الفريق.",
        categoryKey: "sports",
        categoryName: "رياضة",
        members: 89,
        icon: Users,
        bgGradient: "linear-gradient(135deg, #65a30d 0%, #84cc16 100%)"
      },
      {
        id: 4,
        name: "نادي الفن والتصميم",
        desc: "أطلق العنان لإبداعك وانضم إلى مجتمعنا الفني.",
        categoryKey: "arts",
        categoryName: "فنون وثقافة",
        members: 67,
        icon: Sparkles,
        bgGradient: "linear-gradient(135deg, #c026d3 0%, #e11d48 100%)"
      },
      {
        id: 5,
        name: "النادي التطوعي",
        desc: "اصنع فارقاً في مجتمعك من خلال المبادرات والأنشطة الخيرية.",
        categoryKey: "social",
        categoryName: "اجتماعي",
        members: 76,
        icon: BookOpen,
        bgGradient: "linear-gradient(135deg, #5b21b6 0%, #7c3aed 100%)"
      },
      {
        id: 6,
        name: "نادي التصوير الفوتوغرافي",
        desc: "التقط اللحظات، وشارك رؤيتك مع مجتمع المصورين.",
        categoryKey: "others",
        categoryName: "أخرى",
        members: 63,
        icon: Users,
        bgGradient: "linear-gradient(135deg, #854d0e 0%, #a16207 100%)"
      },
      {
        id: 7,
        name: "نادي إدارة الأعمال وريادة الأعمال",
        desc: "حول أفكارك إلى مشاريع ناطقة واكتسب مهارات القيادة.",
        categoryKey: "academic",
        categoryName: "أكاديمي",
        members: 110,
        icon: Sparkles,
        bgGradient: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)"
      },
      {
        id: 8,
        name: "نادي تصميم الواجهات UI/UX",
        desc: "صمم تجارب أفضل للمستخدم وطور مهاراتك الإبداعية.",
        categoryKey: "tech",
        categoryName: "تكنولوجيا وبرمجة",
        members: 55,
        icon: BookOpen,
        bgGradient: "linear-gradient(135deg, #0f766e 0%, #0d9488 100%)"
      },
      {
        id: 9,
        name: "نادي التبادل الثقافي",
        desc: "تعرف على ثقافات متعددة وشارك ثقافتك مع الآخرين.",
        categoryKey: "social",
        categoryName: "اجتماعي",
        members: 107,
        icon: Users,
        bgGradient: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)"
      }
    ]
  }
};

const Clubs = () => {
  const { language } = useLanguage();
  const t = translations[language] || translations.en;

  const [activeCategory, setActiveCategory] = useState('all');
  const filteredClubs = activeCategory === 'all' 
    ? t.clubs 
    : t.clubs.filter(club => club.categoryKey === activeCategory);

  return (
    <div className="clubs-page-container">
      
      {/* Header */}
      <div className="clubs-header">
        <div className="header-icon-box">
          <UserCheck size={22} />
        </div>
        <div>
          <h1>{t.title}</h1>
          <p>{t.subtitle}</p>
        </div>
      </div>

      {/* Main Top Banner */}
      <div
        className="clubs-top-banner"
        style={{ backgroundImage: `url(${bannerImg})` }}
      >
        <div className="banner-overlay">
          <h2>{t.bannerTitle}</h2>
          <p>{t.bannerDesc}</p>
        </div>
      </div>

      {/* Category Pills Filter */}
      <div className="category-pills">
        <button 
          className={`pill-btn ${activeCategory === 'all' ? 'active' : ''}`}
          onClick={() => setActiveCategory('all')}
        >
          {t.categories.all}
        </button>
        <button 
          className={`pill-btn ${activeCategory === 'academic' ? 'active' : ''}`}
          onClick={() => setActiveCategory('academic')}
        >
          {t.categories.academic}
        </button>
        <button 
          className={`pill-btn ${activeCategory === 'tech' ? 'active' : ''}`}
          onClick={() => setActiveCategory('tech')}
        >
          {t.categories.tech}
        </button>
        <button 
          className={`pill-btn ${activeCategory === 'arts' ? 'active' : ''}`}
          onClick={() => setActiveCategory('arts')}
        >
          {t.categories.arts}
        </button>
        <button 
          className={`pill-btn ${activeCategory === 'sports' ? 'active' : ''}`}
          onClick={() => setActiveCategory('sports')}
        >
          {t.categories.sports}
        </button>
        <button 
          className={`pill-btn ${activeCategory === 'social' ? 'active' : ''}`}
          onClick={() => setActiveCategory('social')}
        >
          {t.categories.social}
        </button>
        <button 
          className={`pill-btn ${activeCategory === 'others' ? 'active' : ''}`}
          onClick={() => setActiveCategory('others')}
        >
          {t.categories.others}
        </button>
      </div>

      {/* Clubs Grid */}
      <div className="clubs-grid-layout">
        {filteredClubs.map((club) => {
          const IconComp = club.icon;
          return (
            <div className="club-card-wrapper" key={club.id}>
              <div className="club-card-banner" style={{ background: club.bgGradient }}>
                <span className="category-badge">{club.categoryName}</span>
              </div>

              <div className="club-card-content">
                <div
                  className="club-card-header"
                  style={{
                    marginTop: '-22px',
                    marginBottom: '12px',
                    position: 'relative',
                    zIndex: 5
                  }}
                >
                  <div
                    className="club-icon-avatar"
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '12px',
                      backgroundColor: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 4px 10px rgba(0,0,0,0.12)'
                    }}
                  >
                    <IconComp size={20} color={club.iconColor || '#4f46e5'} />
                  </div>
                </div>

                <h3 className="club-name">{club.name}</h3>
                <p className="club-desc-text">{club.desc}</p>

                <div className="club-card-footer">
                  <div className="club-members-count">
                    <Users size={14} />
                    <span>{club.members} {t.members}</span>
                  </div>
                  <button className="club-join-btn">{t.joinBtn}</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Clubs;
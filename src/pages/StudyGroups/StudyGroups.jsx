import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import './StudyGroups.css';
import { 
  Users, Search, Filter, Clock, BookOpen, 
  Code, Network, Cpu, Palette, Smartphone, Sparkles 
} from 'lucide-react';


const translations = {
  en: {
    pageTitle: "Study Groups",
    pageSubtitle: "Join or create study groups, collaborate with classmates and achieve your goals together.",
    searchPlaceholder: "Search groups...",
    filterBySubject: "Filter by Subject",
    joinBtn: "Join",
    joinedBtn: "Joined",
    members: "members",
    activePrefix: "Active",
    statusActive: "Active",
    statusUpcoming: "Upcoming",
    statusJoined: "Joined",
    desc: "Study and discuss together, collaborate and achieve better results.",
    groups: [
      { id: 1, title: "Database Systems", status: "Active", tags: ["SQL"], members: 5, activeTime: "2h ago", icon: BookOpen, colorClass: "red-icon" },
      { id: 2, title: "Web Development", status: "Active", tags: ["HTML", "CSS", "JavaScript"], members: 8, activeTime: "2h ago", icon: Sparkles, colorClass: "yellow-icon" },
      { id: 3, title: "Data Structures & Algorithms", status: "Active", tags: ["Arrays", "Trees", "Graphs"], members: 8, activeTime: "2h ago", icon: Code, colorClass: "green-icon" },
      { id: 4, title: "Operating Systems", status: "Upcoming", tags: ["Processes", "Threads", "Memory"], members: 4, activeTime: "2h ago", icon: Cpu, colorClass: "purple-icon" },
      { id: 5, title: "Computer Networks", status: "Active", tags: ["TCP/IP", "Routing", "Switching"], members: 7, activeTime: "2h ago", icon: Network, colorClass: "blue-icon" },
      { id: 6, title: "UI/UX Design", status: "Upcoming", tags: ["Figma", "Wireframing", "Prototyping"], members: 5, activeTime: "2h ago", icon: Palette, colorClass: "pink-icon" },
      { id: 7, title: "Artificial Intelligence", status: "Active", tags: ["Machine Learning", "Python"], members: 9, activeTime: "2h ago", icon: Sparkles, colorClass: "yellow-icon" },
      { id: 8, title: "Mobile Development", status: "Joined", tags: ["Android", "Flutter", "Dart"], members: 12, activeTime: "2h ago", icon: Smartphone, colorClass: "mint-icon" }
    ]
  },
  ar: {
    pageTitle: "مجموعات الدراسة",
    pageSubtitle: "انضم أو أنشئ مجموعات دراسية، وتعاون مع زملائك لتحقيق أهدافك معاً.",
    searchPlaceholder: "البحث في المجموعات...",
    filterBySubject: "تصفية حسب المادة",
    joinBtn: "انضمام",
    joinedBtn: "منضم",
    members: "أعضاء",
    activePrefix: "نشط منذ",
    statusActive: "نشط",
    statusUpcoming: "قريباً",
    statusJoined: "تم الانضمام",
    desc: "ادرس وناقش المواد مع زملائك، تعاونوا لتحقيق نتائج أفضل.",
    groups: [
      { id: 1, title: "أنظمة قواعد البيانات", status: "نشط", tags: ["SQL"], members: 5, activeTime: "ساعتين", icon: BookOpen, colorClass: "red-icon" },
      { id: 2, title: "تطوير الويب", status: "نشط", tags: ["HTML", "CSS", "JavaScript"], members: 8, activeTime: "ساعتين", icon: Sparkles, colorClass: "yellow-icon" },
      { id: 3, title: "هياكل البيانات والخوارزميات", status: "نشط", tags: ["المصفوفات", "الأشجار", "الرسوم البيانية"], members: 8, activeTime: "ساعتين", icon: Code, colorClass: "green-icon" },
      { id: 4, title: "أنظمة التشغيل", status: "قريباً", tags: ["العمليات", "المسارات", "الذاكرة"], members: 4, activeTime: "ساعتين", icon: Cpu, colorClass: "purple-icon" },
      { id: 5, title: "شبكات الحاسوب", status: "نشط", tags: ["TCP/IP", "التوجيه", "التحويل"], members: 7, activeTime: "ساعتين", icon: Network, colorClass: "blue-icon" },
      { id: 6, title: "تصميم واجهات المستخدم UI/UX", status: "قريباً", tags: ["Figma", "الهياكل السلكية", "النماذج الأولية"], members: 5, activeTime: "ساعتين", icon: Palette, colorClass: "pink-icon" },
      { id: 7, title: "الذكاء الاصطناعي", status: "نشط", tags: ["تعلم الآلة", "باثيون"], members: 9, activeTime: "ساعتين", icon: Sparkles, colorClass: "yellow-icon" },
      { id: 8, title: "تطوير تطبيقات الموبايل", status: "تم الانضمام", tags: ["Android", "Flutter", "Dart"], members: 12, activeTime: "ساعتين", icon: Smartphone, colorClass: "mint-icon" }
    ]
  }
};

const StudyGroups = () => {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const t = translations[language] || translations.en;

  const [searchTerm, setSearchTerm] = useState('');
  const filteredGroups = t.groups.filter(group => 
    group.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    group.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="study-groups-container">
      
      {/* Header Section */}
      <div className="study-groups-header">
        <div className="header-title-box">
          <div className="header-icon-badge">
            <Users size={22} />
          </div>
          <div>
            <h1>{t.pageTitle}</h1>
            <p>{t.pageSubtitle}</p>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="controls-bar">
        <div className="search-input-wrapper">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder={t.searchPlaceholder} 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="filter-btn">
          <Filter size={16} />
          <span>{t.filterBySubject}</span>
        </button>
      </div>

      {/* Study Groups Grid */}
      <div className="study-groups-grid">
        {filteredGroups.map((group) => {
          const IconComponent = group.icon;
          const isJoined = group.status === "Joined" || group.status === "تم الانضمام";
          const isUpcoming = group.status === "Upcoming" || group.status === "قريباً";

          return (
            <div className="group-card-item" key={group.id}>
              
              <div className="group-card-main">
                <div className={`group-icon-box ${group.colorClass}`}>
                  <IconComponent size={22} />
                </div>

                <div className="group-info">
                  <div className="group-title-row">
                    <h3>{group.title}</h3>
                    <span className={`status-tag ${isJoined ? 'status-joined' : isUpcoming ? 'status-upcoming' : 'status-active'}`}>
                      {group.status}
                    </span>
                  </div>

                  <p className="group-desc">{t.desc}</p>

                  <div className="group-tags">
                    {group.tags.map((tag, idx) => (
                      <span className="tag-chip" key={idx}>{tag}</span>
                    ))}
                  </div>

                  <div className="group-meta">
                    <span className="meta-item">
                      <Users size={14} /> {group.members} {t.members}
                    </span>
                    <span className="meta-item">
                      <Clock size={14} /> {isAr ? `${t.activePrefix} ${group.activeTime}` : `${t.activePrefix} ${group.activeTime}`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="group-card-action">
                <button className={`join-button ${isJoined ? 'joined' : ''}`}>
                  {isJoined ? t.joinedBtn : t.joinBtn}
                </button>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};

export default StudyGroups;
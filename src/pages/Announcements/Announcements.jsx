import './Announcements.css';
import { Calendar, Tag, Search, Filter } from 'lucide-react';

const announcementsData = [
  {
    id: 1,
    title: 'Registration for Fall Semester 2025',
    category: 'Academic',
    date: '25 Sep 2025',
    desc: 'The early registration deadline for the upcoming Fall semester has been extended. Please check your student portal to review your course schedule.',
    badgeColor: 'red'
  },
  {
    id: 2,
    title: 'AI Conference 2025 Registration Open',
    category: 'Events',
    date: '20 Sep 2025',
    desc: 'The Faculty of Computer Science invites all students to participate in the Annual AI & Future Tech Conference.',
    badgeColor: 'orange'
  },
  {
    id: 3,
    title: 'Maintenance Work at Main Library Building',
    category: 'Facility',
    date: '18 Sep 2025',
    desc: 'Due to routine electrical maintenance, the 2nd floor studying area will be closed on Friday from 8:00 AM to 2:00 PM.',
    badgeColor: 'green'
  },
  {
    id: 4,
    title: 'New Campus Bus Schedule Released',
    category: 'Services',
    date: '15 Sep 2025',
    desc: 'Check the updated timings for campus shuttle buses operating between the main campus and student dormitories.',
    badgeColor: 'blue'
  }
];

const Announcements = () => {
  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Announcements</h1>
          <p>Stay updated with the latest news, deadlines, and campus updates.</p>
        </div>
      </div>

      <div className="page-controls">
        <div className="search-box">
          <Search size={16} />
          <input type="text" placeholder="Search announcements..." />
        </div>
        <button className="filter-btn">
          <Filter size={16} /> Filter
        </button>
      </div>

      <div className="announcements-grid">
        {announcementsData.map((item) => (
          <div key={item.id} className="announcement-card">
            <div className="announcement-card-header">
              <span className={`category-tag ${item.badgeColor}`}>
                <Tag size={12} /> {item.category}
              </span>
              <span className="announcement-date">
                <Calendar size={12} /> {item.date}
              </span>
            </div>
            <h3>{item.title}</h3>
            <p>{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Announcements;
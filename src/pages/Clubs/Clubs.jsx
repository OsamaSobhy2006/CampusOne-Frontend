import './Clubs.css';
import { Users, Plus, Award } from 'lucide-react';

const clubsData = [
  {
    id: 1,
    name: 'Tech & Code Club',
    members: 142,
    category: 'Technology',
    desc: 'Empowering students with programming, AI, and software development skills.',
    color: '#3979E9'
  },
  {
    id: 2,
    name: 'Arts & Creative Society',
    members: 89,
    category: 'Arts',
    desc: 'A community for painters, designers, and creative artists on campus.',
    color: '#FF3F68'
  },
  {
    id: 3,
    name: 'Business & Entrepreneurship',
    members: 110,
    category: 'Business',
    desc: 'Fostering innovation, startup ideas, and business leadership among students.',
    color: '#10B981'
  },
  {
    id: 4,
    name: 'Robotics & Automation',
    members: 65,
    category: 'Engineering',
    desc: 'Hands-on projects building autonomous robots, hardware, and IoT devices.',
    color: '#8B5CF6'
  }
];

const Clubs = () => {
  return (
    <div className="page-container">
      <div className="page-header header-with-btn">
        <div>
          <h1>Student Clubs</h1>
          <p>Join campus clubs, participate in activities, and expand your network.</p>
        </div>
        <button className="primary-btn">
          <Plus size={16} /> Create New Club
        </button>
      </div>

      <div className="clubs-grid">
        {clubsData.map((club) => (
          <div key={club.id} className="club-card">
            <div className="club-avatar" style={{ background: club.color }}>
              <Users size={24} color="#ffffff" />
            </div>
            <h3>{club.name}</h3>
            <span className="club-members"><Award size={12} /> {club.members} Members</span>
            <p>{club.desc}</p>
            <button className="join-btn">Join Club</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Clubs;
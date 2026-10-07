import './StudyGroups.css';
import { Users, Plus, BookOpen, MessageSquare } from 'lucide-react';

const groupsData = [
  {
    id: 1,
    title: 'Database Systems',
    subject: 'Computer Science',
    membersCount: 12,
    status: 'Active'
  },
  {
    id: 2,
    title: 'Web Development (React & Node)',
    subject: 'Software Engineering',
    membersCount: 8,
    status: 'Active'
  },
  {
    id: 3,
    title: 'Data Structures & Algorithms',
    subject: 'Computer Science',
    membersCount: 15,
    status: 'Active'
  },
  {
    id: 4,
    title: 'Operating Systems',
    subject: 'Information Technology',
    membersCount: 6,
    status: 'Active'
  }
];

const StudyGroups = () => {
  return (
    <div className="page-container">
      <div className="page-header header-with-btn">
        <div>
          <h1>Study Groups</h1>
          <p>Collaborate with classmates, share notes, and prepare for exams together.</p>
        </div>
        <button className="primary-btn">
          <Plus size={16} /> Create Group
        </button>
      </div>

      <div className="groups-list-grid">
        {groupsData.map((g) => (
          <div key={g.id} className="study-group-card">
            <div className="group-card-top">
              <div className="group-icon">
                <BookOpen size={20} color="#3979E9" />
              </div>
              <span className="group-status">{g.status}</span>
            </div>
            <h3>{g.title}</h3>
            <p className="group-subject">{g.subject}</p>
            
            <div className="group-card-footer">
              <span><Users size={14} /> {g.membersCount} Members</span>
              <button className="chat-btn">
                <MessageSquare size={14} /> Chat
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudyGroups;
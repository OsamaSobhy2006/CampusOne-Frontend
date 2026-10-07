import { Link } from 'react-router-dom';
import './Home.css';
import { 
  Sparkles, ShieldAlert, HelpCircle, Users, 
  UserCheck, ShoppingBag, BookOpen, ArrowRight, Calendar,
  MapPin, Plus 
} from 'lucide-react';

import webDevImg from '../../assets/image-1.png';
import aiConfImg from '../../assets/image-2.png';
import techClubImg from '../../assets/image-3.png';
import libraryImg from '../../assets/image-4.png';

const Home = () => {
  return (
    <div className="home-container">
      
      {/* 1. Header Banner */}
      <div className="welcome-banner">
        <div className="banner-content">
          <div className="welcome-badge">Welcome</div>
          <h1>Good Morning, Eman</h1>
          <p>May your day be productive and full of success!</p>
          
          <div className="ai-search-bar">
            <Sparkles className="ai-icon" size={18} />
            <input type="text" placeholder="Ask CampusOne AI..." />
            <Link to="/ai-assistant" className="ai-submit-btn">
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Quick Services */}
      <div className="section-header">
        <h2>Quick Services</h2>
      </div>
      <div className="quick-services-grid">
        <Link to="/emergency" className="service-card red">
          <ShieldAlert size={20} />
          <span>Emergency</span>
        </Link>
        <Link to="/lost-found" className="service-card orange">
          <HelpCircle size={20} />
          <span>Lost & Found</span>
        </Link>
        <Link to="/study-groups" className="service-card green">
          <Users size={20} />
          <span>Study Groups</span>
        </Link>
        <Link to="/clubs" className="service-card purple">
          <UserCheck size={20} />
          <span>Clubs</span>
        </Link>
        <Link to="/sales" className="service-card blue">
          <ShoppingBag size={20} />
          <span>Sales</span>
        </Link>
        <Link to="/library" className="service-card navy">
          <BookOpen size={20} />
          <span>Library</span>
        </Link>
      </div>

      {/* 3. Grid Row: Announcements & Events */}
      <div className="grid-two-columns">
        {/* Latest Announcements */}
        <div className="dashboard-card">
          <div className="card-header">
            <h3>Latest Announcements</h3>
            <Link to="/announcements" className="view-all">View All <ArrowRight size={14} /></Link>
          </div>
          <div className="announcements-list">
            <Link to="/announcements" className="announcement-item">
              <div className="icon-box red-bg"><ShieldAlert size={16} /></div>
              <div className="item-content">
                <h4>Registration for Fall Semester 2025</h4>
                <p>Deadline for early registration updated to 25th September 2025.</p>
              </div>
              <ArrowRight className="arrow-icon" size={16} />
            </Link>
            <Link to="/announcements" className="announcement-item">
              <div className="icon-box orange-bg"><HelpCircle size={16} /></div>
              <div className="item-content">
                <h4>AI Conference 2025</h4>
                <p>The Faculty of Computer Science invites you to the AI Conference.</p>
              </div>
              <ArrowRight className="arrow-icon" size={16} />
            </Link>
            <Link to="/announcements" className="announcement-item">
              <div className="icon-box green-bg"><Users size={16} /></div>
              <div className="item-content">
                <h4>Maintenance Work at Faculty Building</h4>
                <p>There will be temporary maintenance in the Faculty building.</p>
              </div>
              <ArrowRight className="arrow-icon" size={16} />
            </Link>
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="dashboard-card">
          <div className="card-header">
            <h3>Upcoming Events</h3>
            <Link to="/events" className="view-all">View All <ArrowRight size={14} /></Link>
          </div>
          <div className="events-list">
            <Link to="/events" className="event-item-link">
              <div className="event-item">
                <div className="date-badge"><span>25</span><small>Sep</small></div>
                <div className="item-content">
                  <h4>Web Development Workshop</h4>
                  <span className="event-time"><Calendar size={12} /> 10:00 AM - 2:00 PM</span>
                  <span className="event-loc"><MapPin size={12} /> Society Hall, Main Hall</span>
                </div>
              </div>
            </Link>
            <Link to="/events" className="event-item-link">
              <div className="event-item">
                <div className="date-badge"><span>28</span><small>Sep</small></div>
                <div className="item-content">
                  <h4>AI Conference 2025</h4>
                  <span className="event-time"><Calendar size={12} /> 11:00 AM - 3:00 PM</span>
                  <span className="event-loc"><MapPin size={12} /> Main Auditorium</span>
                </div>
              </div>
            </Link>
            <Link to="/events" className="event-item-link">
              <div className="event-item">
                <div className="date-badge"><span>01</span><small>Oct</small></div>
                <div className="item-content">
                  <h4>Tech Club: Build & Share</h4>
                  <span className="event-time"><Calendar size={12} /> 1:00 PM - 3:00 PM</span>
                  <span className="event-loc"><MapPin size={12} /> Co-working Lab 3</span>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* 4. Grid Row: Study Groups & Quick Links */}
      <div className="grid-two-columns">
        {/* My Study Groups */}
        <div className="dashboard-card">
          <div className="card-header">
            <h3>My Study Groups</h3>
            <Link to="/study-groups" className="view-all">View All <ArrowRight size={14} /></Link>
          </div>
          <div className="groups-grid">
            <div className="group-card">
              <div className="icon-box orange-bg"><Users size={16} /></div>
              <div>
                <h4>Database Systems</h4>
                <span>12 members • Active</span>
              </div>
            </div>
            <div className="group-card">
              <div className="icon-box yellow-bg"><Users size={16} /></div>
              <div>
                <h4>Web Development</h4>
                <span>8 members • Active</span>
              </div>
            </div>
            <div className="group-card">
              <div className="icon-box green-bg"><Users size={16} /></div>
              <div>
                <h4>Data Structures & Algorithms</h4>
                <span>15 members • Active</span>
              </div>
            </div>
            <div className="group-card">
              <div className="icon-box purple-bg"><Users size={16} /></div>
              <div>
                <h4>Operating Systems</h4>
                <span>6 members • Active</span>
              </div>
            </div>
          </div>
          <Link to="/study-groups" className="create-group-btn">
            <Plus size={16} /> Create New Group
          </Link>
        </div>

        {/* Quick Links */}
        <div className="dashboard-card">
          <div className="card-header">
            <h3>Quick Links</h3>
          </div>
          <div className="quick-links-list">
            <Link to="/campus-map" className="quick-link-item">
              <div className="icon-box blue-bg"><MapPin size={16} /></div>
              <div>
                <h4>Campus Map</h4>
                <p>Find your way around campus</p>
              </div>
            </Link>
            <Link to="/university-services" className="quick-link-item">
              <div className="icon-box blue-bg"><BookOpen size={16} /></div>
              <div>
                <h4>Service Requests</h4>
                <p>Request maintenance or services</p>
              </div>
            </Link>
            <Link to="/library" className="quick-link-item">
              <div className="icon-box blue-bg"><BookOpen size={16} /></div>
              <div>
                <h4>Library Resources</h4>
                <p>Access books & digital database</p>
              </div>
            </Link>
            <Link to="/chat" className="quick-link-item">
              <div className="icon-box blue-bg"><HelpCircle size={16} /></div>
              <div>
                <h4>Contact Support</h4>
                <p>Get help from IT or admin</p>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* 5. Recommended for You */}
      <div className="dashboard-card">
        <div className="card-header">
          <h3>Recommended for You</h3>
          <Link to="/events" className="view-all">View All <ArrowRight size={14} /></Link>
        </div>
        <div className="recommended-grid">
          <Link to="/events" className="recommend-card">
            <img src={webDevImg} alt="Web Development Workshop" className="recommend-img" />
            <h4>Web Development Workshop</h4>
            <p>12 Oct • Faculty Auditorium</p>
          </Link>
          <Link to="/events" className="recommend-card">
            <img src={aiConfImg} alt="AI Conference 2025" className="recommend-img" />
            <h4>AI Conference 2025</h4>
            <p>15 Oct • Main Hall</p>
          </Link>
          <Link to="/events" className="recommend-card">
            <img src={techClubImg} alt="Tech Club: Build & Share" className="recommend-img" />
            <h4>Tech Club: Build & Share</h4>
            <p>17 Oct • Coworking Lab 3</p>
          </Link>
          <Link to="/events" className="recommend-card">
            <img src={libraryImg} alt="Library Orientation" className="recommend-img" />
            <h4>Library Orientation</h4>
            <p>20 Oct • Campus Library</p>
          </Link>
        </div>
      </div>

    </div>
  );
};

export default Home;
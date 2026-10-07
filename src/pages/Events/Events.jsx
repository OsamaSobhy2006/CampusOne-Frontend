import './Events.css';
import { MapPin, Clock, Plus } from 'lucide-react';

import webDevImg from '../../assets/image-1.png'; 
import aiConfImg from '../../assets/image-2.png';
import techClubImg from '../../assets/image-3.png';
import libraryImg from '../../assets/image-4.png';
import eventImg5 from '../../assets/image-5.png';
import eventImg6 from '../../assets/image-6.png';

const eventsData = [
  {
    id: 1,
    title: 'Web Development Workshop',
    day: '25',
    month: 'Sep',
    time: '10:00 AM - 2:00 PM',
    location: 'Society Hall, Main Hall',
    image: webDevImg
  },
  {
    id: 2,
    title: 'AI Conference 2025',
    day: '28',
    month: 'Sep',
    time: '11:00 AM - 3:00 PM',
    location: 'Main Auditorium',
    image: aiConfImg
  },
  {
    id: 3,
    title: 'Tech Club: Build & Share',
    day: '01',
    month: 'Oct',
    time: '1:00 PM - 3:00 PM',
    location: 'Co-working Lab 3',
    image: techClubImg
  },
  {
    id: 4,
    title: 'Library Orientation for Freshmen',
    day: '05',
    month: 'Oct',
    time: '09:00 AM - 11:00 AM',
    location: 'Central Library',
    image: libraryImg
  },
  {
    id: 5,
    title: 'UI/UX Design Masterclass',
    day: '12',
    month: 'Oct',
    time: '12:00 PM - 4:00 PM',
    location: 'Design Studio 2',
    image: eventImg5
  },
  {
    id: 6,
    title: 'Cyber Security Hackathon',
    day: '20',
    month: 'Oct',
    time: '08:00 AM - 08:00 PM',
    location: 'Innovation Hub',
    image: eventImg6
  }
];

const Events = () => {
  return (
    <div className="page-container">
      <div className="page-header header-with-btn">
        <div>
          <h1>Upcoming Events</h1>
          <p>Discover workshops, conferences, and student activities.</p>
        </div>
        <button className="primary-btn">
          <Plus size={16} /> Create Event
        </button>
      </div>

      <div className="events-cards-grid">
        {eventsData.map((ev) => (
          <div key={ev.id} className="event-card">
            <div className="event-card-img">
              <img src={ev.image} alt={ev.title} />
              <div className="event-date-overlay">
                <span>{ev.day}</span>
                <small>{ev.month}</small>
              </div>
            </div>
            <div className="event-card-body">
              <h3>{ev.title}</h3>
              <div className="event-info">
                <span><Clock size={14} /> {ev.time}</span>
                <span><MapPin size={14} /> {ev.location}</span>
              </div>
              <button className="outline-btn">Register Now</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Events;
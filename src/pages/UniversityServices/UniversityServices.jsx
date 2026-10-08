import { useState } from "react";
import {
  Landmark,
  ArrowRight,
  BookOpen,
  Box,
  ShoppingCart,
  Calendar,
  Pencil,
  User,
  Map,
  Heart,
  Home,
  Globe,
  MessageSquare,
  Phone,
} from "lucide-react";
import "./UniversityServices.css";

/* Swap for a local image if you prefer, e.g.
   import heroImage from "../../assets/services-hero.jpg"; */
const HERO_IMAGE =
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&q=80";

const tabs = [
  "All Services",
  "Academic",
  "Administrative",
  "Financial",
  "Forms & Requests",
  "Support",
];

/* `category` must match one of the tab names above (except "All Services"). */
const services = [
  {
    id: "academic",
    title: "Academic Services",
    description:
      "Registration, course information, grades and academic records.",
    icon: BookOpen,
    tone: "pink",
    category: "Academic",
    to: "/services/academic",
  },
  {
    id: "documents",
    title: "Request Documents",
    description: "Get official documents, certificates and transcripts.",
    icon: Box,
    tone: "yellow",
    category: "Forms & Requests",
    to: "/services/documents",
  },
  {
    id: "financial",
    title: "Financial Services",
    description: "Tuition fees, payment methods and financial inquiries.",
    icon: ShoppingCart,
    tone: "green",
    category: "Financial",
    to: "/services/financial",
  },
  {
    id: "registration",
    title: "Registration & Add/Drop",
    description: "Manage course registration, add or drop courses.",
    icon: Calendar,
    tone: "purple",
    category: "Academic",
    to: "/services/registration",
  },
  {
    id: "forms",
    title: "Forms & Applications",
    description: "Submit forms and applications for services.",
    icon: Pencil,
    tone: "blue",
    category: "Forms & Requests",
    to: "/services/forms",
  },
  {
    id: "student-affairs",
    title: "Student Affairs",
    description: "ID cards, attendance and student related services.",
    icon: User,
    tone: "pink",
    category: "Administrative",
    to: "/services/student-affairs",
  },
  {
    id: "transportation",
    title: "Transportation",
    description: "University buses, transportation schedules and routes.",
    icon: Map,
    tone: "yellow",
    category: "Support",
    to: "/services/transportation",
  },
  {
    id: "health",
    title: "Health Services",
    description: "Medical care, clinic information and health insurance.",
    icon: Heart,
    tone: "green",
    category: "Support",
    to: "/services/health",
  },
  {
    id: "housing",
    title: "Housing & Accommodation",
    description: "Dormitories, rooms and housing information.",
    icon: Home,
    tone: "purple",
    category: "Administrative",
    to: "/services/housing",
  },
  {
    id: "tech-support",
    title: "Technical Support",
    description: "IT support, systems, transportation and technical help.",
    icon: Globe,
    tone: "blue",
    category: "Support",
    to: "/services/tech-support",
  },
  {
    id: "faqs",
    title: "FAQs",
    description: "Find answers to frequently asked questions.",
    icon: MessageSquare,
    tone: "pink",
    category: "Support",
    to: "/services/faqs",
  },
  {
    id: "contact",
    title: "Contact Us",
    description: "Get in touch with the university support team.",
    icon: Phone,
    tone: "yellow",
    category: "Support",
    to: "/services/contact",
  },
];

/* ---------- Header ---------- */
function PageHeader() {
  return (
    <header className="us-header">
      <div className="us-header__row">
        <Landmark size={27} className="us-header__icon" />
        <h1 className="us-header__title">University Services</h1>
      </div>
      <p className="us-header__sub">
        Access university services, manage your academic and administrative
        needs easily.
      </p>
    </header>
  );
}

/* ---------- Hero ---------- */
function Hero() {
  return (
    <section
      className="us-hero"
      style={{ backgroundImage: `url(${HERO_IMAGE})` }}
    >
      <div className="us-hero__overlay" />
      <div className="us-hero__content">
        <Landmark size={39} strokeWidth={1.75} />
        <h2 className="us-hero__title">Your University Services Hub</h2>
      </div>
    </section>
  );
}

/* ---------- Filter tabs ---------- */
function FilterTabs({ items, active, onChange }) {
  return (
    <div className="us-tabs" role="group" aria-label="Filter services">
      {items.map((tab) => (
        <button
          key={tab}
          type="button"
          className={`us-tab${tab === active ? " us-tab--active" : ""}`}
          aria-pressed={tab === active}
          onClick={() => onChange(tab)}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}

/* ---------- Service card ---------- */
function ServiceCard({ service, onClick }) {
  const Icon = service.icon;
  return (
    <button type="button" className="us-card" onClick={() => onClick(service)}>
      <span className={`us-card__icon us-card__icon--${service.tone}`}>
        <Icon size={24} />
      </span>
      <span className="us-card__text">
        <span className="us-card__title">{service.title}</span>
        <span className="us-card__desc">{service.description}</span>
      </span>
      <ArrowRight size={20} className="us-card__arrow us-flip" />
    </button>
  );
}

/* ---------- Page ---------- */
export default function UniversityServices() {
  const [activeTab, setActiveTab] = useState(tabs[0]);

  const visible =
    activeTab === tabs[0]
      ? services
      : services.filter((s) => s.category === activeTab);

  // Replace with your router's navigate(service.to).
  const handleService = (service) => console.log("Open service:", service.to);

  return (
    <div className="us-page">
      <PageHeader />
      <Hero />
      <FilterTabs items={tabs} active={activeTab} onChange={setActiveTab} />

      <div className="us-grid">
        {visible.map((service) => (
          <ServiceCard
            key={service.id}
            service={service}
            onClick={handleService}
          />
        ))}
      </div>
    </div>
  );
}

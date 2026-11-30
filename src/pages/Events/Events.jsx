import { useState, useEffect, useCallback } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import './Events.css';
import { Calendar, MapPin, Plus, ArrowRight, ArrowLeft, X, Users } from 'lucide-react';
import {
  getEvents,
  getManagedEvents,
  getMyEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  publishEvent,
  cancelEvent,
  getEventAttendees,
  registerForEvent,
  cancelEventRegistration,
  canManageEvents,
} from '../../services/eventsService';

import webDevImg from '../../assets/image-1.png';
import aiConfImg from '../../assets/image-2.png';
import techClubImg from '../../assets/image-3.png';
import libraryImg from '../../assets/image-4.png';
import eventImg5 from '../../assets/image-5.png';
import eventImg6 from '../../assets/image-6.png';

const PAST_START_GRACE_MS = 2 * 60 * 1000;

const categoryImages = {
  Workshop: webDevImg,
  Conference: aiConfImg,
  ClubActivity: techClubImg,
  Academic: libraryImg,
  Social: eventImg5,
};

const getImage = (ev) => ev.imageUrl || categoryImages[ev.category] || eventImg6;

const categoryFilters = [
  { key: 'all', value: null },
  { key: 'workshops', value: 'Workshop' },
  { key: 'conferences', value: 'Conference' },
  { key: 'clubs', value: 'ClubActivity' },
  { key: 'academic', value: 'Academic' },
  { key: 'social', value: 'Social' },
];

const categoryOptions = [
  'Academic',
  'Workshop',
  'Conference',
  'Seminar',
  'Social',
  'Sports',
  'Cultural',
  'Career',
  'ClubActivity',
  'Other',
];

const parseDate = (value) => {
  if (!value) return new Date(NaN);
  return new Date(/Z$|[+-]\d{2}:\d{2}$/.test(value) ? value : `${value}Z`);
};

const toDateTimeLocalMin = () => {
  const now = new Date(Date.now() - PAST_START_GRACE_MS);
  const offsetMs = now.getTimezoneOffset() * 60 * 1000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 16);
};

const toDateTimeLocalInput = (isoString) => {
  if (!isoString) return '';
  const d = parseDate(isoString);
  if (Number.isNaN(d.getTime())) return '';
  const offsetMs = d.getTimezoneOffset() * 60 * 1000;
  return new Date(d.getTime() - offsetMs).toISOString().slice(0, 16);
};

const emptyForm = {
  title: '',
  description: '',
  category: 'Workshop',
  startDateTime: '',
  endDateTime: '',
  location: '',
  capacity: '',
  imageUrl: '',
};

const translations = {
  en: {
    title: 'Events',
    subtitle: 'Discover exciting events, workshops and activities happening at Zagazig University.',
    createBtn: 'Create Event',
    tabs: {
      all: 'All Events',
      my: 'My Events',
      manage: 'Manage Events',
    },
    statusLabels: {
      Draft: 'Draft',
      Published: 'Published',
      Cancelled: 'Cancelled',
      Completed: 'Completed',
    },
    registrationStatusLabels: {
      Registered: 'Registered',
      Waitlisted: 'Waitlisted',
      Attended: 'Attended',
      Cancelled: 'Cancelled',
    },
    featuredBadge: 'UPCOMING EVENT',
    learnMore: 'Learn More',
    viewDetails: 'View Details',
    subText: 'Discover, learn and connect with the CampusOne community.',
    loading: 'Loading events...',
    empty: 'No events found.',
    retry: 'Try again',
    categories: {
      all: 'All Events',
      workshops: 'Workshops',
      conferences: 'Conferences',
      clubs: 'Clubs & Activities',
      academic: 'Academic',
      social: 'Social',
    },
    categoryLabels: {
      Academic: 'Academic',
      Workshop: 'Workshop',
      Conference: 'Conference',
      Seminar: 'Seminar',
      Social: 'Social',
      Sports: 'Sports',
      Cultural: 'Cultural',
      Career: 'Career',
      ClubActivity: 'Club Activity',
      Other: 'Other',
    },
    details: {
      status: 'Status',
      when: 'When',
      where: 'Where',
      capacity: 'Capacity',
      unlimited: 'Unlimited',
      registered: 'Registered',
      spotsLeft: 'spots left',
      waitlist: 'on waitlist',
      register: 'Register',
      joinWaitlist: 'Join Waitlist',
      cancelRegistration: 'Cancel Registration',
      youAreRegistered: 'You are registered for this event.',
      youAreWaitlisted: 'You are on the waitlist.',
      youAttended: 'You attended this event.',
      cancelledEvent: 'This event has been cancelled.',
      draftHint: 'This event is currently a Draft. Publish it so students can see and register.',
      editBtn: 'Edit',
      publishBtn: 'Publish',
      cancelEventBtn: 'Cancel Event',
      deleteBtn: 'Delete',
      attendeesBtn: 'Attendees',
      attendeesTitle: 'Event Attendees',
      noAttendees: 'No active attendees yet.',
      userIdCol: 'User ID',
      statusCol: 'Status',
      registeredAtCol: 'Registered At',
      confirmCancelEvent: 'Are you sure you want to cancel this event?',
      confirmDeleteEvent: 'Are you sure you want to permanently delete this event?',
      close: 'Close',
      working: 'Please wait...',
    },
    form: {
      createHeading: 'Create Event',
      editHeading: 'Edit Event',
      title: 'Title',
      description: 'Description',
      category: 'Category',
      start: 'Start',
      end: 'End',
      location: 'Location',
      capacity: 'Capacity (optional)',
      image: 'Image URL (optional)',
      saveCreate: 'Save Event',
      saveEdit: 'Update Event',
      saving: 'Saving...',
      cancel: 'Cancel',
      invalidDates: 'Please select valid start and end date/time values.',
      pastStart: 'Start time cannot be in the past.',
      endBeforeStart: 'End time must be after start time.',
    },
  },
  ar: {
    title: 'الفعاليات',
    subtitle: 'استكشف أحدث الفعاليات، ورش العمل، والأنشطة المقامة في جامعة الزقازيق.',
    createBtn: 'إنشاء فعالية',
    tabs: {
      all: 'جميع الفعاليات',
      my: 'فعالياتي',
      manage: 'إدارة الفعاليات',
    },
    statusLabels: {
      Draft: 'مسودة',
      Published: 'منشورة',
      Cancelled: 'ملغاة',
      Completed: 'منتهية',
    },
    registrationStatusLabels: {
      Registered: 'مسجل',
      Waitlisted: 'قائمة الانتظار',
      Attended: 'حضر',
      Cancelled: 'ملغي',
    },
    featuredBadge: 'فعالية قادمة مميزة',
    learnMore: 'اعرف المزيد',
    viewDetails: 'عرض التفاصيل',
    subText: 'اكتشف، تعلم، وتواصل مع مجتمع CampusOne.',
    loading: 'جاري تحميل الفعاليات...',
    empty: 'لا توجد فعاليات.',
    retry: 'إعادة المحاولة',
    categories: {
      all: 'جميع الفعاليات',
      workshops: 'ورش عمل',
      conferences: 'مؤتمرات',
      clubs: 'أنشطة وأندية',
      academic: 'أكاديمي',
      social: 'اجتماعي',
    },
    categoryLabels: {
      Academic: 'أكاديمي',
      Workshop: 'ورشة عمل',
      Conference: 'مؤتمر',
      Seminar: 'ندوة',
      Social: 'اجتماعي',
      Sports: 'رياضي',
      Cultural: 'ثقافي',
      Career: 'مهني',
      ClubActivity: 'نشاط نادي',
      Other: 'أخرى',
    },
    details: {
      status: 'الحالة',
      when: 'الموعد',
      where: 'المكان',
      capacity: 'السعة',
      unlimited: 'غير محدودة',
      registered: 'المسجلون',
      spotsLeft: 'مقعد متبقي',
      waitlist: 'في قائمة الانتظار',
      register: 'سجّل الآن',
      joinWaitlist: 'انضم لقائمة الانتظار',
      cancelRegistration: 'إلغاء التسجيل',
      youAreRegistered: 'أنت مسجل في هذه الفعالية.',
      youAreWaitlisted: 'أنت في قائمة الانتظار.',
      youAttended: 'لقد حضرت هذه الفعالية.',
      cancelledEvent: 'تم إلغاء هذه الفعالية.',
      draftHint: 'هذه الفعالية حالياً في وضع المسودة. انشرها ليتمكن الطلاب من رؤيتها والتسجيل.',
      editBtn: 'تعديل',
      publishBtn: 'نشر الفعالية',
      cancelEventBtn: 'إلغاء الفعالية',
      deleteBtn: 'حذف',
      attendeesBtn: 'الحضور',
      attendeesTitle: 'قائمة الحضور',
      noAttendees: 'لا يوجد مسجلون نشطون حتى الآن.',
      userIdCol: 'معرف المستخدم',
      statusCol: 'الحالة',
      registeredAtCol: 'تاريخ التسجيل',
      confirmCancelEvent: 'هل أنت متأكد من إلغاء هذه الفعالية؟',
      confirmDeleteEvent: 'هل أنت متأكد من حذف هذه الفعالية نهائياً؟',
      close: 'إغلاق',
      working: 'يرجى الانتظار...',
    },
    form: {
      createHeading: 'إنشاء فعالية',
      editHeading: 'تعديل الفعالية',
      title: 'العنوان',
      description: 'الوصف',
      category: 'التصنيف',
      start: 'البداية',
      end: 'النهاية',
      location: 'المكان',
      capacity: 'السعة (اختياري)',
      image: 'رابط الصورة (اختياري)',
      saveCreate: 'حفظ الفعالية',
      saveEdit: 'تحديث الفعالية',
      saving: 'جاري الحفظ...',
      cancel: 'إلغاء',
      invalidDates: 'يرجى إدخال تاريخ ووقت بداية ونهاية صحيحين.',
      pastStart: 'لا يمكن أن يكون وقت البداية في الماضي.',
      endBeforeStart: 'يجب أن يكون وقت النهاية بعد وقت البداية.',
    },
  },
};

const Events = () => {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const t = translations[language] || translations.en;
  const locale = isAr ? 'ar-EG' : 'en-GB';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;
  const canManage = canManageEvents();

  const [viewMode, setViewMode] = useState('all'); // 'all' | 'my' | 'manage'
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const [selected, setSelected] = useState(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  const [attendees, setAttendees] = useState(null);
  const [attendeesLoading, setAttendeesLoading] = useState(false);

  const [editingEvent, setEditingEvent] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      let data = [];
      if (viewMode === 'manage' && canManage) {
        data = await getManagedEvents();
      } else if (viewMode === 'my') {
        data = await getMyEvents();
      } else {
        data = await getEvents();
      }
      setEvents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [viewMode, canManage]);

  useEffect(() => {
    if (viewMode === 'manage' && !canManage) {
      setViewMode('all');
      return;
    }
    loadEvents();
  }, [viewMode, canManage, loadEvents]);

  const activeValue = categoryFilters.find((c) => c.key === activeCategory)?.value;
  const filteredEvents = activeValue
    ? events.filter((ev) => ev.category === activeValue)
    : events;

  const featured = viewMode === 'all' && !activeValue ? events[0] : null;

  const formatBadge = (value) =>
    parseDate(value).toLocaleDateString(locale, { day: '2-digit', month: 'short' });

  const formatFull = (value) =>
    parseDate(value).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' });

  const openDetails = async (id) => {
    setActionError('');
    setAttendees(null);
    try {
      setSelected(await getEventById(id));
    } catch (err) {
      setError(err.message);
    }
  };

  const closeDetails = () => {
    setSelected(null);
    setActionError('');
    setAttendees(null);
  };

  const runAction = async (actionFn, options = {}) => {
    if (!selected) return;
    setActionBusy(true);
    setActionError('');
    try {
      await actionFn(selected.id);
      if (options.closeOnSuccess) {
        closeDetails();
      } else {
        setSelected(await getEventById(selected.id));
      }
      await loadEvents();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setActionBusy(false);
    }
  };

  const handleLoadAttendees = async () => {
    if (!selected) return;
    setAttendeesLoading(true);
    setActionError('');
    try {
      const list = await getEventAttendees(selected.id);
      setAttendees(Array.isArray(list) ? list : []);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setAttendeesLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingEvent(null);
    setFormError('');
    setForm(emptyForm);
    setShowCreate(true);
  };

  const openEditModal = (ev) => {
    setEditingEvent(ev);
    setFormError('');
    setForm({
      title: ev.title || '',
      description: ev.description || '',
      category: ev.category || 'Workshop',
      startDateTime: toDateTimeLocalInput(ev.startDateTime),
      endDateTime: toDateTimeLocalInput(ev.endDateTime),
      location: ev.location || '',
      capacity: ev.capacity != null ? String(ev.capacity) : '',
      imageUrl: ev.imageUrl || '',
    });
    setShowCreate(true);
  };

  const closeFormModal = () => {
    setShowCreate(false);
    setEditingEvent(null);
    setFormError('');
    setForm(emptyForm);
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormError('');
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const validateScheduleForm = () => {
    const start = new Date(form.startDateTime);
    const end = new Date(form.endDateTime);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return t.form.invalidDates;
    }

    const originalStartMs = editingEvent
      ? parseDate(editingEvent.startDateTime).getTime()
      : null;
    const startChanged = !editingEvent || Math.abs(start.getTime() - originalStartMs) > 1000;

    if (startChanged && start.getTime() < Date.now() - PAST_START_GRACE_MS) {
      return t.form.pastStart;
    }

    if (end.getTime() <= start.getTime()) {
      return t.form.endBeforeStart;
    }

    return '';
  };

  const handleSaveForm = async (e) => {
    e.preventDefault();
    setFormError('');

    const validationMessage = validateScheduleForm();
    if (validationMessage) {
      setFormError(validationMessage);
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      startDateTime: new Date(form.startDateTime).toISOString(),
      endDateTime: new Date(form.endDateTime).toISOString(),
      location: form.location.trim(),
      capacity: form.capacity ? Number(form.capacity) : null,
      imageUrl: form.imageUrl.trim() || null,
      ...(editingEvent ? {} : { publishImmediately: false }),
    };

    setSubmitting(true);
    try {
      if (editingEvent) {
        const updated = await updateEvent(editingEvent.id, payload);
        if (selected?.id === editingEvent.id) {
          setSelected(updated);
        }
      } else {
        await createEvent(payload);
        if (canManage && viewMode !== 'manage') {
          setViewMode('manage');
        }
      }

      closeFormModal();
      await loadEvents();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const renderRegistrationAction = () => {
    if (selected.status === 'Cancelled') {
      return <p className="modal-note">{t.details.cancelledEvent}</p>;
    }

    if (selected.status !== 'Published') return null;

    const mine = selected.myRegistrationStatus;

    if (mine === 'Attended') {
      return <p className="modal-note">{t.details.youAttended}</p>;
    }

    if (mine) {
      return (
        <>
          <p className="modal-note">
            {mine === 'Waitlisted' ? t.details.youAreWaitlisted : t.details.youAreRegistered}
          </p>
          <button
            className="modal-btn danger"
            disabled={actionBusy}
            onClick={() => runAction(cancelEventRegistration)}
          >
            {actionBusy ? t.details.working : t.details.cancelRegistration}
          </button>
        </>
      );
    }

    return (
      <button
        className="modal-btn primary"
        disabled={actionBusy}
        onClick={() => runAction(registerForEvent)}
      >
        {actionBusy
          ? t.details.working
          : selected.availableSpots === 0
            ? t.details.joinWaitlist
            : t.details.register}
      </button>
    );
  };

  const renderManagerActions = () => {
    if (!canManage || !selected) return null;

    const isEditable = selected.status !== 'Cancelled' && selected.status !== 'Completed';
    const canPublish = selected.status === 'Draft';
    const canCancel = selected.status !== 'Cancelled' && selected.status !== 'Completed';

    return (
      <div className="manager-actions-bar">
        {isEditable && (
          <button
            type="button"
            className="modal-btn"
            disabled={actionBusy}
            onClick={() => openEditModal(selected)}
          >
            {t.details.editBtn}
          </button>
        )}

        {canPublish && (
          <button
            type="button"
            className="modal-btn primary"
            disabled={actionBusy}
            onClick={() => runAction(publishEvent)}
          >
            {actionBusy ? t.details.working : t.details.publishBtn}
          </button>
        )}

        {canCancel && (
          <button
            type="button"
            className="modal-btn warning"
            disabled={actionBusy}
            onClick={() => {
              if (window.confirm(t.details.confirmCancelEvent)) {
                runAction(cancelEvent);
              }
            }}
          >
            {actionBusy ? t.details.working : t.details.cancelEventBtn}
          </button>
        )}

        <button
          type="button"
          className="modal-btn"
          disabled={actionBusy || attendeesLoading}
          onClick={handleLoadAttendees}
        >
          <Users size={15} />
          <span>{attendeesLoading ? t.details.working : t.details.attendeesBtn}</span>
        </button>

        <button
          type="button"
          className="modal-btn danger"
          disabled={actionBusy}
          onClick={() => {
            if (window.confirm(t.details.confirmDeleteEvent)) {
              runAction(deleteEvent, { closeOnSuccess: true });
            }
          }}
        >
          {actionBusy ? t.details.working : t.details.deleteBtn}
        </button>
      </div>
    );
  };

  const minDateTime = showCreate ? toDateTimeLocalMin() : '';

  return (
    <div className="events-page-container">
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

        <div className="header-actions-group">
          <div className="events-view-tabs">
            <button
              type="button"
              className={`view-tab-btn ${viewMode === 'all' ? 'active' : ''}`}
              onClick={() => setViewMode('all')}
            >
              {t.tabs.all}
            </button>
            <button
              type="button"
              className={`view-tab-btn ${viewMode === 'my' ? 'active' : ''}`}
              onClick={() => setViewMode('my')}
            >
              {t.tabs.my}
            </button>
            {canManage && (
              <button
                type="button"
                className={`view-tab-btn ${viewMode === 'manage' ? 'active' : ''}`}
                onClick={() => setViewMode('manage')}
              >
                {t.tabs.manage}
              </button>
            )}
          </div>

          {canManage && (
            <button className="create-event-btn" onClick={openCreateModal}>
              <Plus size={16} />
              <span>{t.createBtn}</span>
            </button>
          )}
        </div>
      </div>

      {featured && (
        <div
          className="featured-event-banner"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(15, 23, 42, 0.4) 0%, rgba(15, 23, 42, 0.9) 100%), url(${getImage(featured)})`,
          }}
        >
          <div className="featured-content">
            <span className="featured-tag">{t.featuredBadge}</span>
            <h2>{featured.title}</h2>
            <p>
              {formatFull(featured.startDateTime)} · {featured.location}
            </p>
            <button className="learn-more-btn" onClick={() => openDetails(featured.id)}>
              <span>{t.learnMore}</span>
              <ArrowIcon size={16} />
            </button>
          </div>
        </div>
      )}

      <div className="events-categories-bar">
        {categoryFilters.map((c) => (
          <button
            key={c.key}
            className={`event-pill-btn ${activeCategory === c.key ? 'active' : ''}`}
            onClick={() => setActiveCategory(c.key)}
          >
            {t.categories[c.key]}
          </button>
        ))}
      </div>

      {loading && <p className="events-status">{t.loading}</p>}

      {!loading && error && (
        <div className="events-status error">
          <p>{error}</p>
          <button className="view-details-btn" onClick={loadEvents}>
            {t.retry}
          </button>
        </div>
      )}

      {!loading && !error && filteredEvents.length === 0 && (
        <p className="events-status">{t.empty}</p>
      )}

      {!loading && !error && filteredEvents.length > 0 && (
        <div className="events-grid-3col">
          {filteredEvents.map((ev) => (
            <div className="event-item-card" key={ev.id}>
              <div className="card-image-box">
                <img src={getImage(ev)} alt={ev.title} />
                <span className="type-badge">{t.categoryLabels[ev.category] || ev.category}</span>
                <span className="date-chip">{formatBadge(ev.startDateTime)}</span>
              </div>

              <div className="card-content-body">
                <div className="card-title-row">
                  <h3>{ev.title}</h3>
                  {ev.status && ev.status !== 'Published' && (
                    <span className={`status-pill status-${ev.status.toLowerCase()}`}>
                      {t.statusLabels[ev.status] || ev.status}
                    </span>
                  )}
                </div>
                <p className="card-subtext">{t.subText}</p>

                <div className="card-location">
                  <MapPin size={14} />
                  <span>{ev.location}</span>
                </div>

                <button className="view-details-btn" onClick={() => openDetails(ev.id)}>
                  <span>{t.viewDetails}</span>
                  <ArrowIcon size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="modal-overlay" onClick={closeDetails}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeDetails} aria-label={t.details.close}>
              <X size={18} />
            </button>

            <img className="modal-image" src={getImage(selected)} alt={selected.title} />

            <div className="modal-badges-row">
              <span className="modal-tag">
                {t.categoryLabels[selected.category] || selected.category}
              </span>
              {selected.status && (
                <span className={`status-pill status-${selected.status.toLowerCase()}`}>
                  {t.statusLabels[selected.status] || selected.status}
                </span>
              )}
            </div>

            <h2>{selected.title}</h2>
            <p className="modal-description">{selected.description}</p>

            {selected.status === 'Draft' && canManage && (
              <p className="modal-draft-banner">{t.details.draftHint}</p>
            )}

            <div className="modal-info">
              <div>
                <strong>{t.details.when}</strong>
                <span>
                  {formatFull(selected.startDateTime)} – {formatFull(selected.endDateTime)}
                </span>
              </div>
              <div>
                <strong>{t.details.where}</strong>
                <span>{selected.location}</span>
              </div>
              <div>
                <strong>{t.details.capacity}</strong>
                <span>
                  {selected.capacity
                    ? `${selected.registeredCount}/${selected.capacity} · ${selected.availableSpots} ${t.details.spotsLeft}`
                    : `${t.details.unlimited} · ${selected.registeredCount} ${t.details.registered}`}
                  {selected.waitlistCount > 0 && ` · ${selected.waitlistCount} ${t.details.waitlist}`}
                </span>
              </div>
            </div>

            {renderManagerActions()}

            {attendees !== null && (
              <div className="attendees-box">
                <h3>{t.details.attendeesTitle} ({attendees.length})</h3>
                {attendees.length === 0 ? (
                  <p className="modal-note">{t.details.noAttendees}</p>
                ) : (
                  <div className="attendees-list">
                    {attendees.map((att) => (
                      <div className="attendee-row" key={att.id}>
                        <span className="attendee-id">{att.userId}</span>
                        <span className="attendee-status">
                          {t.registrationStatusLabels[att.status] || att.status}
                        </span>
                        <span className="attendee-date">{formatFull(att.registeredAt)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {actionError && <p className="form-error">{actionError}</p>}

            <div className="modal-actions">{renderRegistrationAction()}</div>
          </div>
        </div>
      )}

      {showCreate && (
        <div className="modal-overlay" onClick={closeFormModal}>
          <form className="modal-box" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveForm}>
            <button
              type="button"
              className="modal-close"
              onClick={closeFormModal}
              aria-label={t.form.cancel}
            >
              <X size={18} />
            </button>

            <h2>{editingEvent ? t.form.editHeading : t.form.createHeading}</h2>

            <label className="form-field">
              <span>{t.form.title}</span>
              <input name="title" value={form.title} onChange={handleFormChange} required minLength={3} maxLength={200} />
            </label>

            <label className="form-field">
              <span>{t.form.description}</span>
              <textarea name="description" value={form.description} onChange={handleFormChange} required rows={3} maxLength={4000} />
            </label>

            <div className="form-row">
              <label className="form-field">
                <span>{t.form.category}</span>
                <select name="category" value={form.category} onChange={handleFormChange}>
                  {categoryOptions.map((c) => (
                    <option key={c} value={c}>
                      {t.categoryLabels[c]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-field">
                <span>{t.form.capacity}</span>
                <input type="number" name="capacity" min={1} value={form.capacity} onChange={handleFormChange} />
              </label>
            </div>

            <div className="form-row">
              <label className="form-field">
                <span>{t.form.start}</span>
                <input
                  type="datetime-local"
                  name="startDateTime"
                  min={minDateTime}
                  value={form.startDateTime}
                  onChange={handleFormChange}
                  required
                />
              </label>

              <label className="form-field">
                <span>{t.form.end}</span>
                <input
                  type="datetime-local"
                  name="endDateTime"
                  min={form.startDateTime || minDateTime}
                  value={form.endDateTime}
                  onChange={handleFormChange}
                  required
                />
              </label>
            </div>

            <label className="form-field">
              <span>{t.form.location}</span>
              <input name="location" value={form.location} onChange={handleFormChange} required maxLength={300} />
            </label>

            <label className="form-field">
              <span>{t.form.image}</span>
              <input type="url" name="imageUrl" value={form.imageUrl} onChange={handleFormChange} />
            </label>

            {formError && <p className="form-error">{formError}</p>}

            <div className="modal-actions">
              <button type="button" className="modal-btn" onClick={closeFormModal}>
                {t.form.cancel}
              </button>
              <button type="submit" className="modal-btn primary" disabled={submitting}>
                {submitting ? t.form.saving : editingEvent ? t.form.saveEdit : t.form.saveCreate}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Events;
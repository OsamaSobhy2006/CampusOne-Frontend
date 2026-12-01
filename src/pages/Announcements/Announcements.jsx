import { useState, useEffect, useCallback } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  canPublishAnnouncements,
  isAdminUser,
  canManageAnnouncement,
} from '../../services/announcementsService';
import './Announcements.css';
import {
  Megaphone,
  Clock,
  ArrowRight,
  ArrowLeft,
  Grid,
  BookOpen,
  Building,
  Calendar,
  Sparkles,
  Plus,
  Pencil,
  Trash2,
  Pin,
  Search,
  X,
} from 'lucide-react';

const CATEGORY_META = {
  academic: { icon: BookOpen, colorClass: 'pink-badge' },
  administrative: { icon: Building, colorClass: 'green-badge' },
  events: { icon: Calendar, colorClass: 'yellow-badge' },
  general: { icon: Megaphone, colorClass: 'purple-badge' },
};

const translations = {
  en: {
    title: 'Announcements',
    subtitle: 'Stay updated with the latest news, notices, and important information from the university.',
    bannerTitle: 'Stay Informed!',
    bannerSub: 'Check the latest announcements, important updates and university news.',
    filterSideTitle: 'Filter by Category',
    smallStepsTitle: 'Small Steps. Big Goals.',
    smallStepsSub: 'Everything you need, in one connected campus.',
    searchPlaceholder: 'Search announcements...',
    newAnnouncement: 'New Announcement',
    editAnnouncement: 'Edit Announcement',
    createTitle: 'Create Announcement',
    updateTitle: 'Update Announcement',
    includeInactive: 'Show scheduled / expired (Admin)',
    pinned: 'Pinned',
    loading: 'Loading announcements...',
    empty: 'No announcements found.',
    deleteConfirm: 'Are you sure you want to delete this announcement?',
    form: {
      title: 'Title',
      category: 'Category',
      content: 'Content',
      isPinned: 'Pin to top',
      publishedAtUtc: 'Publish Date & Time (UTC, optional)',
      expiresAtUtc: 'Expiry Date & Time (UTC, optional)',
      save: 'Save',
      cancel: 'Cancel',
      saving: 'Saving...',
    },
    categories: {
      all: 'All',
      academic: 'Academic',
      administrative: 'Administrative',
      events: 'Events',
      general: 'General',
    },
  },
  ar: {
    title: 'الإعلانات',
    subtitle: 'ابقَ على اطلاع بأحدث الأخبار، التنويهات، والمعلومات الهامة من الجامعة.',
    bannerTitle: 'كن على علم بآخر المستجدات!',
    bannerSub: 'تفقد أحدث الإعلانات، التحديثات الهامة، وأخبار الجامعة.',
    filterSideTitle: 'التصفية حسب الفئة',
    smallStepsTitle: 'خطوات صغيرة. أهداف كبيرة.',
    smallStepsSub: 'كل ما تحتاجه في مكان واحد داخل الحرم الجامعي.',
    searchPlaceholder: 'ابحث في الإعلانات...',
    newAnnouncement: 'إعلان جديد',
    editAnnouncement: 'تعديل الإعلان',
    createTitle: 'إنشاء إعلان',
    updateTitle: 'تحديث الإعلان',
    includeInactive: 'إظهار المجدولة والمنتهية (مشرف)',
    pinned: 'مثبت',
    loading: 'جاري تحميل الإعلانات...',
    empty: 'لا توجد إعلانات متاحة.',
    deleteConfirm: 'هل أنت متأكد من حذف هذا الإعلان؟',
    form: {
      title: 'العنوان',
      category: 'الفئة',
      content: 'المحتوى',
      isPinned: 'تثبيت في الأعلى',
      publishedAtUtc: 'تاريخ ووقت النشر (UTC، اختياري)',
      expiresAtUtc: 'تاريخ ووقت الانتهاء (UTC، اختياري)',
      save: 'حفظ',
      cancel: 'إلغاء',
      saving: 'جاري الحفظ...',
    },
    categories: {
      all: 'الكل',
      academic: 'أكاديمي',
      administrative: 'إداري',
      events: 'الفعاليات',
      general: 'عام',
    },
  },
};

const EMPTY_FORM = {
  title: '',
  content: '',
  category: 'General',
  isPinned: false,
  publishedAtUtc: '',
  expiresAtUtc: '',
};

function normalizeCategoryKey(rawCategory) {
  const key = String(rawCategory || 'general').toLowerCase();
  return CATEGORY_META[key] ? key : 'general';
}

function formatDateTime(isoString, isAr) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString(isAr ? 'ar-EG' : 'en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function toInputDateTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 16);
}

function fromInputDateTime(localValue) {
  if (!localValue) return null;
  const date = new Date(localValue);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

const Announcements = () => {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const t = translations[language] || translations.en;

  const canPublish = canPublishAnnouncements();
  const isAdmin = isAdminUser();

  const [announcements, setAnnouncements] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [includeInactive, setIncludeInactive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal state for Create / Edit
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAnnouncements({
        category: activeCategory === 'all' ? undefined : activeCategory,
        search: searchQuery,
        includeInactive: isAdmin && includeInactive,
        page: 1,
        pageSize: 50,
      });
      setAnnouncements(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to load announcements.');
    } finally {
      setLoading(false);
    }
  }, [activeCategory, searchQuery, includeInactive, isAdmin]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAnnouncements();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchAnnouncements]);

  const openCreateModal = () => {
    setEditingItem(null);
    setFormData({
      ...EMPTY_FORM,
      category: activeCategory === 'all' ? 'General' : activeCategory[0].toUpperCase() + activeCategory.slice(1),
    });
    setModalOpen(true);
  };

  const openEditModal = (e, item) => {
    e.stopPropagation();
    setEditingItem(item);
    setFormData({
      title: item.title || '',
      content: item.content || '',
      category: item.category || 'General',
      isPinned: Boolean(item.isPinned),
      publishedAtUtc: toInputDateTime(item.publishedAtUtc),
      expiresAtUtc: toInputDateTime(item.expiresAtUtc),
    });
    setModalOpen(true);
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm(t.deleteConfirm)) return;

    setError('');
    try {
      await deleteAnnouncement(id);
      setAnnouncements((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete announcement.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const dto = {
      title: formData.title.trim(),
      content: formData.content.trim(),
      category: formData.category,
      isPinned: formData.isPinned,
      publishedAtUtc: fromInputDateTime(formData.publishedAtUtc),
      expiresAtUtc: fromInputDateTime(formData.expiresAtUtc),
    };

    try {
      if (editingItem) {
        await updateAnnouncement(editingItem.id, dto);
      } else {
        await createAnnouncement(dto);
      }
      setModalOpen(false);
      await fetchAnnouncements();
    } catch (err) {
      setError(err.message || 'Failed to save announcement.');
    } finally {
      setSubmitting(false);
    }
  };

  const categoryKeys = ['all', 'academic', 'administrative', 'events', 'general'];

  return (
    <div className="announcements-container" dir={isAr ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="announcements-page-header">
        <div className="header-left">
          <div className="header-icon">
            <Megaphone size={22} />
          </div>
          <div>
            <h1>{t.title}</h1>
            <p>{t.subtitle}</p>
          </div>
        </div>

        {canPublish && (
          <button type="button" className="create-announcement-btn" onClick={openCreateModal}>
            <Plus size={18} />
            <span>{t.newAnnouncement}</span>
          </button>
        )}
      </div>

      {/* Top Banner */}
      <div className="stay-informed-banner">
        <div className="banner-info">
          <h2>{t.bannerTitle}</h2>
          <p>{t.bannerSub}</p>
        </div>
        <div className="banner-icon-bg">
          <Megaphone size={40} />
        </div>
      </div>

      {/* Search & Admin Filter Bar */}
      <div className="announcements-toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {isAdmin && (
          <label className="inactive-toggle">
            <input
              type="checkbox"
              checked={includeInactive}
              onChange={(e) => setIncludeInactive(e.target.checked)}
            />
            <span>{t.includeInactive}</span>
          </label>
        )}
      </div>

      {/* Categories Top Filter Buttons */}
      <div className="horizontal-categories">
        {categoryKeys.map((key) => (
          <button
            key={key}
            type="button"
            className={`category-pill ${activeCategory === key ? 'active' : ''}`}
            onClick={() => setActiveCategory(key)}
          >
            {t.categories[key]}
          </button>
        ))}
      </div>

      {error && <div className="announcements-error-banner">{error}</div>}

      {/* Main Two Columns Layout */}
      <div className="announcements-layout">
        {/* Left Side: Announcements List */}
        <div className="announcements-list-wrapper">
          {loading ? (
            <div className="announcements-state-msg">{t.loading}</div>
          ) : announcements.length === 0 ? (
            <div className="announcements-state-msg">{t.empty}</div>
          ) : (
            announcements.map((item) => {
              const catKey = normalizeCategoryKey(item.category);
              const meta = CATEGORY_META[catKey] || CATEGORY_META.general;
              const IconComponent = meta.icon;
              const allowManage = canManageAnnouncement(item);

              return (
                <div className="announcement-row-item" key={item.id}>
                  <div className={`badge-icon-box ${meta.colorClass}`}>
                    <IconComponent size={18} />
                  </div>

                  <div className="announcement-main-content">
                    <div className="item-top-meta">
                      <span className="category-label">
                        {t.categories[catKey] || item.category}
                      </span>
                      {item.isPinned && (
                        <span className="pinned-badge">
                          <Pin size={12} />
                          {t.pinned}
                        </span>
                      )}
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.content}</p>
                    <div className="time-stamp">
                      <Clock size={12} />
                      <span>{formatDateTime(item.publishedAtUtc, isAr)}</span>
                    </div>
                  </div>

                  <div className="item-actions">
                    {allowManage && (
                      <>
                        <button
                          type="button"
                          className="icon-action-btn"
                          title={t.editAnnouncement}
                          onClick={(e) => openEditModal(e, item)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-action-btn delete-btn"
                          title="Delete"
                          onClick={(e) => handleDelete(e, item.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </>
                    )}
                    <div className="action-arrow">
                      <ArrowIcon size={18} />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Side: Sidebar Filters & Motivation Card */}
        <div className="announcements-sidebar">
          <div className="sidebar-filter-card">
            <div className="card-top-title">
              <h3>{t.filterSideTitle}</h3>
              <ArrowIcon size={16} />
            </div>

            <div className="side-filter-list">
              {categoryKeys.map((key) => {
                const SideIcon = key === 'all' ? Grid : CATEGORY_META[key].icon;
                return (
                  <div
                    key={key}
                    className={`side-filter-item ${activeCategory === key ? 'active' : ''}`}
                    onClick={() => setActiveCategory(key)}
                  >
                    <div className="item-label">
                      <SideIcon size={16} />
                      <span>{t.categories[key]}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="sidebar-motivation-card">
            <Sparkles size={24} className="sparkle-icon" />
            <h4>{t.smallStepsTitle}</h4>
            <p>{t.smallStepsSub}</p>
          </div>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && canPublish && (
        <div className="announcement-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="announcement-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingItem ? t.updateTitle : t.createTitle}</h3>
              <button type="button" className="close-modal-btn" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="announcement-form">
              <div className="form-group">
                <label>{t.form.title}</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>{t.form.category}</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  <option value="Academic">{t.categories.academic}</option>
                  <option value="Administrative">{t.categories.administrative}</option>
                  <option value="Events">{t.categories.events}</option>
                  <option value="General">{t.categories.general}</option>
                </select>
              </div>

              <div className="form-group">
                <label>{t.form.content}</label>
                <textarea
                  rows={4}
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                />
              </div>

              <div className="form-row-dates">
                <div className="form-group">
                  <label>{t.form.publishedAtUtc}</label>
                  <input
                    type="datetime-local"
                    value={formData.publishedAtUtc}
                    onChange={(e) => setFormData({ ...formData, publishedAtUtc: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>{t.form.expiresAtUtc}</label>
                  <input
                    type="datetime-local"
                    value={formData.expiresAtUtc}
                    onChange={(e) => setFormData({ ...formData, expiresAtUtc: e.target.value })}
                  />
                </div>
              </div>

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={formData.isPinned}
                  onChange={(e) => setFormData({ ...formData, isPinned: e.target.checked })}
                />
                <span>{t.form.isPinned}</span>
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setModalOpen(false)}
                  disabled={submitting}
                >
                  {t.form.cancel}
                </button>
                <button type="submit" className="btn-save" disabled={submitting}>
                  {submitting ? t.form.saving : t.form.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Announcements;
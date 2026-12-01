import { useState, useEffect, useCallback } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import {
  getClubs,
  getMyClubs,
  joinClub,
  leaveClub,
  createClub,
  updateClub,
  deleteClub,
  canManageClubs,
} from '../../services/clubsService';
import './Clubs.css';
import {
  Users,
  Sparkles,
  BookOpen,
  UserCheck,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Calendar,
} from 'lucide-react';
import bannerImg from '../../assets/club-img.jpg';

const CARD_THEMES = [
  { icon: Sparkles, bgGradient: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)', iconColor: '#4f46e5' },
  { icon: BookOpen, bgGradient: 'linear-gradient(135deg, #0e7490 0%, #06b6d4 100%)', iconColor: '#0e7490' },
  { icon: Users, bgGradient: 'linear-gradient(135deg, #65a30d 0%, #84cc16 100%)', iconColor: '#65a30d' },
  { icon: Sparkles, bgGradient: 'linear-gradient(135deg, #c026d3 0%, #e11d48 100%)', iconColor: '#c026d3' },
  { icon: BookOpen, bgGradient: 'linear-gradient(135deg, #5b21b6 0%, #7c3aed 100%)', iconColor: '#5b21b6' },
  { icon: Users, bgGradient: 'linear-gradient(135deg, #854d0e 0%, #a16207 100%)', iconColor: '#854d0e' },
];

// Matches ClubCategory enum order (0..5). Update enumValue numbers if your enum order differs.
const CLUB_CATEGORIES = [
  { key: 'academic', enumValue: 0 },
  { key: 'tech', enumValue: 1 },
  { key: 'arts', enumValue: 2 },
  { key: 'sports', enumValue: 3 },
  { key: 'social', enumValue: 4 },
  { key: 'others', enumValue: 5 },
];

const translations = {
  en: {
    title: 'Clubs',
    subtitle: 'Join clubs, meet new people, and be part of something great!',
    bannerTitle: 'More Than Just Classes',
    bannerDesc: 'Explore clubs, attend events, share your passion and build your community.',
    allClubsTab: 'All Clubs',
    myClubsTab: 'My Clubs',
    searchPlaceholder: 'Search clubs...',
    includeInactive: 'Show inactive clubs (Admin / Staff)',
    newClub: 'New Club',
    createTitle: 'Create Club',
    editTitle: 'Edit Club',
    joinBtn: 'Join',
    leaveBtn: 'Leave',
    fullBtn: 'Full',
    members: 'members',
    loading: 'Loading clubs...',
    empty: 'No clubs found.',
    deleteConfirm: 'Are you sure you want to delete this club?',
    form: {
      name: 'Club Name',
      category: 'Category',
      description: 'Description',
      logoUrl: 'Logo URL (optional)',
      meetingInfo: 'Meeting Info (optional)',
      maxMembers: 'Max Members (optional)',
      isActive: 'Active club',
      save: 'Save',
      cancel: 'Cancel',
      saving: 'Saving...',
    },
    categories: {
      all: 'All Clubs',
      academic: 'Academic',
      tech: 'Tech & Programming',
      arts: 'Arts & Culture',
      sports: 'Sports',
      social: 'Social',
      others: 'Others',
    },
  },
  ar: {
    title: 'الأندية',
    subtitle: 'انضم للأندية، وتعرف على أصدقاء جُدد، وكن جزءاً من مجتمع متميز!',
    bannerTitle: 'أكثر من مجرد المحاضرات',
    bannerDesc: 'استكشف الأندية، شارك في الفعاليات، شارك شغفك وابنِ مجتمعك الطلابي.',
    allClubsTab: 'جميع الأندية',
    myClubsTab: 'أنديتي',
    searchPlaceholder: 'ابحث عن نادي...',
    includeInactive: 'إظهار الأندية غير النشطة (إدارة / موظف)',
    newClub: 'نادي جديد',
    createTitle: 'إنشاء نادي',
    editTitle: 'تعديل النادي',
    joinBtn: 'انضمام',
    leaveBtn: 'مغادرة',
    fullBtn: 'مكتمل',
    members: 'أعضاء',
    loading: 'جاري تحميل الأندية...',
    empty: 'لا توجد أندية متاحة.',
    deleteConfirm: 'هل أنت متأكد من حذف هذا النادي؟',
    form: {
      name: 'اسم النادي',
      category: 'الفئة',
      description: 'الوصف',
      logoUrl: 'رابط الشعار (اختياري)',
      meetingInfo: 'مواعيد ومكان اللقاء (اختياري)',
      maxMembers: 'الحد الأقصى للأعضاء (اختياري)',
      isActive: 'نادي نشط',
      save: 'حفظ',
      cancel: 'إلغاء',
      saving: 'جاري الحفظ...',
    },
    categories: {
      all: 'جميع الأندية',
      academic: 'أكاديمي',
      tech: 'تكنولوجيا وبرمجة',
      arts: 'فنون وثقافة',
      sports: 'رياضة',
      social: 'اجتماعي',
      others: 'أخرى',
    },
  },
};

const EMPTY_FORM = {
  name: '',
  description: '',
  category: 0,
  logoUrl: '',
  meetingInfo: '',
  maxMembers: '',
  isActive: true,
};

function normalizeCategoryKey(rawCategory) {
  if (typeof rawCategory === 'number') {
    return CLUB_CATEGORIES.find((c) => c.enumValue === rawCategory)?.key || 'others';
  }
  const val = String(rawCategory ?? '').toLowerCase();
  if (/^\d+$/.test(val)) {
    const num = Number(val);
    return CLUB_CATEGORIES.find((c) => c.enumValue === num)?.key || 'others';
  }
  if (val.includes('acad')) return 'academic';
  if (val.includes('tech') || val.includes('prog')) return 'tech';
  if (val.includes('art') || val.includes('cult')) return 'arts';
  if (val.includes('sport')) return 'sports';
  if (val.includes('soc')) return 'social';
  return 'others';
}

function toEnumCategoryValue(rawCategory) {
  if (typeof rawCategory === 'number') return rawCategory;
  if (/^\d+$/.test(String(rawCategory))) return Number(rawCategory);
  const key = normalizeCategoryKey(rawCategory);
  return CLUB_CATEGORIES.find((c) => c.key === key)?.enumValue ?? 0;
}

const Clubs = () => {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const t = translations[language] || translations.en;

  const isManager = canManageClubs();

  const [clubs, setClubs] = useState([]);
  const [viewMode, setViewMode] = useState('all'); // 'all' | 'mine'
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [includeInactive, setIncludeInactive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busyClubId, setBusyClubId] = useState(null);
  const [error, setError] = useState('');

  // Create / Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingClub, setEditingClub] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const fetchClubs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      let list = [];
      if (viewMode === 'mine') {
        list = await getMyClubs();
        if (activeCategory !== 'all') {
          list = list.filter(
            (c) => normalizeCategoryKey(c.category) === activeCategory
          );
        }
        if (searchQuery.trim()) {
          const s = searchQuery.trim().toLowerCase();
          list = list.filter(
            (c) =>
              String(c.name || '').toLowerCase().includes(s) ||
              String(c.description || '').toLowerCase().includes(s)
          );
        }
      } else {
        const selectedCategory =
          activeCategory === 'all'
            ? undefined
            : toEnumCategoryValue(activeCategory);

        list = await getClubs({
          category: selectedCategory,
          search: searchQuery,
          includeInactive: isManager && includeInactive,
          page: 1,
          pageSize: 50,
        });
      }
      setClubs(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err.message || 'Failed to load clubs.');
    } finally {
      setLoading(false);
    }
  }, [viewMode, activeCategory, searchQuery, includeInactive, isManager]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchClubs();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchClubs]);

  const handleJoin = async (clubId) => {
    setBusyClubId(clubId);
    setError('');
    try {
      await joinClub(clubId);
      await fetchClubs();
    } catch (err) {
      setError(err.message || 'Could not join club.');
    } finally {
      setBusyClubId(null);
    }
  };

  const handleLeave = async (clubId) => {
    setBusyClubId(clubId);
    setError('');
    try {
      await leaveClub(clubId);
      await fetchClubs();
    } catch (err) {
      setError(err.message || 'Could not leave club.');
    } finally {
      setBusyClubId(null);
    }
  };

  const openCreateModal = () => {
    setEditingClub(null);
    setFormData({
      ...EMPTY_FORM,
      category:
        activeCategory === 'all'
          ? 0
          : toEnumCategoryValue(activeCategory),
    });
    setModalOpen(true);
  };

  const openEditModal = (club) => {
    setEditingClub(club);
    setFormData({
      name: club.name || '',
      description: club.description || '',
      category: toEnumCategoryValue(club.category),
      logoUrl: club.logoUrl || '',
      meetingInfo: club.meetingInfo || '',
      maxMembers: club.maxMembers ?? '',
      isActive: club.isActive !== false,
    });
    setModalOpen(true);
  };

  const handleDeleteClub = async (clubId) => {
    if (!window.confirm(t.deleteConfirm)) return;
    setError('');
    try {
      await deleteClub(clubId);
      setClubs((prev) => prev.filter((c) => c.id !== clubId));
    } catch (err) {
      setError(err.message || 'Failed to delete club.');
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const parsedMax =
      formData.maxMembers === '' || formData.maxMembers === null
        ? null
        : Number(formData.maxMembers);

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      category: Number(formData.category),
      logoUrl: formData.logoUrl.trim() || null,
      meetingInfo: formData.meetingInfo.trim() || null,
      maxMembers: Number.isNaN(parsedMax) ? null : parsedMax,
      ...(editingClub ? { isActive: Boolean(formData.isActive) } : {}),
    };

    try {
      if (editingClub) {
        await updateClub(editingClub.id, payload);
      } else {
        await createClub(payload);
      }
      setModalOpen(false);
      await fetchClubs();
    } catch (err) {
      setError(err.message || 'Failed to save club.');
    } finally {
      setSubmitting(false);
    }
  };

  const categoryKeys = ['all', 'academic', 'tech', 'arts', 'sports', 'social', 'others'];

  return (
    <div className="clubs-page-container" dir={isAr ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="clubs-header">
        <div className="header-left">
          <div className="header-icon-box">
            <UserCheck size={22} />
          </div>
          <div>
            <h1>{t.title}</h1>
            <p>{t.subtitle}</p>
          </div>
        </div>

        {isManager && (
          <button type="button" className="create-club-btn" onClick={openCreateModal}>
            <Plus size={18} />
            <span>{t.newClub}</span>
          </button>
        )}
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

      {/* View Mode & Search Toolbar */}
      <div className="clubs-toolbar">
        <div className="view-mode-tabs">
          <button
            type="button"
            className={`mode-tab-btn ${viewMode === 'all' ? 'active' : ''}`}
            onClick={() => setViewMode('all')}
          >
            {t.allClubsTab}
          </button>
          <button
            type="button"
            className={`mode-tab-btn ${viewMode === 'mine' ? 'active' : ''}`}
            onClick={() => setViewMode('mine')}
          >
            {t.myClubsTab}
          </button>
        </div>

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

        {isManager && viewMode === 'all' && (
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

      {/* Category Pills Filter */}
      <div className="category-pills">
        {categoryKeys.map((key) => (
          <button
            key={key}
            type="button"
            className={`pill-btn ${activeCategory === key ? 'active' : ''}`}
            onClick={() => setActiveCategory(key)}
          >
            {t.categories[key]}
          </button>
        ))}
      </div>

      {error && <div className="clubs-error-banner">{error}</div>}

      {/* Clubs Grid */}
      {loading ? (
        <div className="clubs-state-msg">{t.loading}</div>
      ) : clubs.length === 0 ? (
        <div className="clubs-state-msg">{t.empty}</div>
      ) : (
        <div className="clubs-grid-layout">
          {clubs.map((club, idx) => {
            const theme = CARD_THEMES[idx % CARD_THEMES.length];
            const IconComp = theme.icon;
            const catKey = normalizeCategoryKey(club.category);
            const categoryLabel = t.categories[catKey] || club.category;
            const isBusy = busyClubId === club.id;
            const isJoined = Boolean(club.isMember);
            const isFull = Boolean(club.isFull);

            return (
              <div className="club-card-wrapper" key={club.id}>
                <div className="club-card-banner" style={{ background: theme.bgGradient }}>
                  <span className="category-badge">{categoryLabel}</span>
                  {isManager && (
                    <div className="club-manager-actions">
                      <button
                        type="button"
                        className="club-icon-btn"
                        title={t.editTitle}
                        onClick={() => openEditModal(club)}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        className="club-icon-btn delete"
                        title="Delete"
                        onClick={() => handleDeleteClub(club.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>

                <div className="club-card-content">
                  <div className="club-card-header">
                    <div className="club-icon-avatar">
                      {club.logoUrl ? (
                        <img src={club.logoUrl} alt={club.name} className="club-logo-img" />
                      ) : (
                        <IconComp size={20} color={theme.iconColor} />
                      )}
                    </div>
                  </div>

                  <h3 className="club-name">{club.name}</h3>
                  <p className="club-desc-text">{club.description}</p>

                  {club.meetingInfo && (
                    <div className="club-meeting-info">
                      <Calendar size={13} />
                      <span>{club.meetingInfo}</span>
                    </div>
                  )}

                  <div className="club-card-footer">
                    <div className="club-members-count">
                      <Users size={14} />
                      <span>
                        {club.memberCount ?? 0}
                        {club.maxMembers ? ` / ${club.maxMembers}` : ''} {t.members}
                      </span>
                    </div>

                    {isJoined ? (
                      <button
                        type="button"
                        className="club-leave-btn"
                        disabled={isBusy}
                        onClick={() => handleLeave(club.id)}
                      >
                        {t.leaveBtn}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="club-join-btn"
                        disabled={isBusy || isFull}
                        onClick={() => handleJoin(club.id)}
                      >
                        {isFull ? t.fullBtn : t.joinBtn}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal (Admin / Staff) */}
      {modalOpen && isManager && (
        <div className="club-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="club-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingClub ? t.editTitle : t.createTitle}</h3>
              <button type="button" className="close-modal-btn" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="club-form">
              <div className="form-group">
                <label>{t.form.name}</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>{t.form.category}</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: Number(e.target.value) })}
                >
                  {CLUB_CATEGORIES.map((cat) => (
                    <option key={cat.key} value={cat.enumValue}>
                      {t.categories[cat.key]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>{t.form.description}</label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="form-row-two">
                <div className="form-group">
                  <label>{t.form.meetingInfo}</label>
                  <input
                    type="text"
                    value={formData.meetingInfo}
                    onChange={(e) => setFormData({ ...formData, meetingInfo: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>{t.form.maxMembers}</label>
                  <input
                    type="number"
                    min="1"
                    max="100000"
                    value={formData.maxMembers}
                    onChange={(e) => setFormData({ ...formData, maxMembers: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>{t.form.logoUrl}</label>
                <input
                  type="url"
                  value={formData.logoUrl}
                  onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                />
              </div>

              {editingClub && (
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  />
                  <span>{t.form.isActive}</span>
                </label>
              )}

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

export default Clubs;
import { useEffect, useState, useCallback } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import StudyRoomModal from '../../components/StudyRoomModal';
import './StudyGroups.css';
import {
  Users, Search, Filter, Clock, BookOpen,
  Code, Network, Cpu, Palette, Smartphone, Sparkles,
  Plus, Video, Square, X
} from 'lucide-react';

const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/StudyGroups`;

const iconPalette = [
  { icon: BookOpen, colorClass: 'red-icon' },
  { icon: Code, colorClass: 'green-icon' },
  { icon: Network, colorClass: 'blue-icon' },
  { icon: Cpu, colorClass: 'purple-icon' },
  { icon: Palette, colorClass: 'pink-icon' },
  { icon: Smartphone, colorClass: 'mint-icon' },
  { icon: Sparkles, colorClass: 'yellow-icon' },
];

const translations = {
  en: {
    pageTitle: 'Study Groups',
    pageSubtitle: 'Join or create study groups, collaborate with classmates and achieve your goals together.',
    searchPlaceholder: 'Search groups...',
    filterLiveOnly: 'Live Only',
    allGroups: 'All Groups',
    createGroupBtn: 'Create Group',
    joinBtn: 'Join',
    joinedBtn: 'Joined',
    startSessionBtn: 'Start Session',
    joinRoomBtn: 'Join Live Room',
    endSessionBtn: 'End Session',
    members: 'members',
    activePrefix: 'Created',
    statusActive: 'Live',
    statusUpcoming: 'Ready',
    statusJoined: 'Joined',
    defaultDesc: 'Study and discuss together, collaborate and achieve better results.',
    modalTitle: 'Create New Study Group',
    groupTitleLabel: 'Group Title',
    courseCodeLabel: 'Course Code (Optional)',
    descLabel: 'Description (Optional)',
    topicLabel: 'Session Topic',
    startModalTitle: 'Start Live Study Session',
    cancelBtn: 'Cancel',
    submitCreateBtn: 'Create',
    submitStartBtn: 'Start & Enter Room',
    loadingText: 'Loading study groups...',
    noGroupsText: 'No study groups found.',
    joinFirstHint: 'Join the group to start or join a live session.',
  },
  ar: {
    pageTitle: 'مجموعات الدراسة',
    pageSubtitle: 'انضم أو أنشئ مجموعات دراسية، وتعاون مع زملائك لتحقيق أهدافك معاً.',
    searchPlaceholder: 'البحث في المجموعات...',
    filterLiveOnly: 'الجلسات المباشرة فقط',
    allGroups: 'كل المجموعات',
    createGroupBtn: 'إنشاء مجموعة',
    joinBtn: 'انضمام',
    joinedBtn: 'منضم',
    startSessionBtn: 'بدء جلسة',
    joinRoomBtn: 'دخول الغرفة المباشرة',
    endSessionBtn: 'إنهاء الجلسة',
    members: 'أعضاء',
    activePrefix: 'أُنشئت',
    statusActive: 'مباشر',
    statusUpcoming: 'متاح',
    statusJoined: 'منضم',
    defaultDesc: 'ادرس وناقش المواد مع زملائك، تعاونوا لتحقيق نتائج أفضل.',
    modalTitle: 'إنشاء مجموعة دراسية جديدة',
    groupTitleLabel: 'اسم المجموعة',
    courseCodeLabel: 'كود المادة (اختياري)',
    descLabel: 'الوصف (اختياري)',
    topicLabel: 'موضوع الجلسة',
    startModalTitle: 'بدء جلسة مذاكرة مباشرة',
    cancelBtn: 'إلغاء',
    submitCreateBtn: 'إنشاء',
    submitStartBtn: 'بدء ودخول الغرفة',
    loadingText: 'جاري تحميل المجموعات...',
    noGroupsText: 'لا توجد مجموعات دراسية مطابقة.',
    joinFirstHint: 'انضم للمجموعة أولاً لبدء أو دخول جلسة مباشرة.',
  },
};

function getAuthToken() {
  return (localStorage.getItem('accessToken') || '').replace(/^Bearer\s+/i, '');
}

function parseApiDate(dateString) {
  if (!dateString) return null;
  const hasTz = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(dateString);
  const normalized = hasTz ? dateString : `${dateString}Z`;
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatRelativeTime(dateString, isAr) {
  const date = parseApiDate(dateString);
  if (!date) return isAr ? 'الآن' : 'Just now';

  const diffMins = Math.floor((Date.now() - date.getTime()) / 60000);
  if (diffMins <= 1) return isAr ? 'الآن' : 'Just now';
  if (diffMins < 60) return isAr ? `منذ ${diffMins} د` : `${diffMins}m ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return isAr ? `منذ ${diffHours} س` : `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  return isAr ? `منذ ${diffDays} ي` : `${diffDays}d ago`;
}

const StudyGroups = () => {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const t = translations[language] || translations.en;

  const [groups, setGroups] = useState([]);
  const [joinedIds, setJoinedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('joinedStudyGroupIds') || '[]');
    } catch {
      return [];
    }
  });
  const [activeSessionsByGroup, setActiveSessionsByGroup] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('activeStudySessionsByGroup') || '{}');
    } catch {
      return {};
    }
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [onlyLive, setOnlyLive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeRoom, setActiveRoom] = useState(null);

  // Create Group Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Start Session Modal State
  const [activeGroupForSession, setActiveGroupForSession] = useState(null);
  const [sessionTopic, setSessionTopic] = useState('');

  const saveActiveSessionsMap = (nextMap) => {
    setActiveSessionsByGroup(nextMap);
    localStorage.setItem('activeStudySessionsByGroup', JSON.stringify(nextMap));
  };

  const fetchGroups = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (searchTerm.trim()) params.set('query', searchTerm.trim());
      if (onlyLive) params.set('onlyLive', 'true');

      const token = getAuthToken();
      const res = await fetch(`${API_BASE_URL}?${params.toString()}`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      setGroups(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to load study groups');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, onlyLive]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchGroups();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchGroups]);

  const markAsJoined = (groupId) => {
    setJoinedIds((prev) => {
      if (prev.includes(groupId)) return prev;
      const updated = [...prev, groupId];
      localStorage.setItem('joinedStudyGroupIds', JSON.stringify(updated));
      return updated;
    });
  };

  const handleJoin = async (groupId) => {
    try {
      const token = getAuthToken();
      const res = await fetch(`${API_BASE_URL}/${groupId}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      markAsJoined(groupId);
      await fetchGroups();
    } catch (err) {
      setError(err.message || 'Failed to join group');
    }
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);
    setError('');
    try {
      const token = getAuthToken();
      const res = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: title.trim(),
          courseCode: courseCode.trim() || null,
          description: description.trim() || null,
        }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const created = await res.json();

      if (created?.id) {
        markAsJoined(created.id);
      }

      setTitle('');
      setCourseCode('');
      setDescription('');
      setShowCreateModal(false);
      await fetchGroups();
    } catch (err) {
      setError(err.message || 'Failed to create group');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartSession = async (e) => {
    e.preventDefault();
    if (!activeGroupForSession) return;

    setSubmitting(true);
    setError('');
    try {
      const token = getAuthToken();
      const res = await fetch(`${API_BASE_URL}/${activeGroupForSession.id}/sessions/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          topic: sessionTopic.trim() || `${activeGroupForSession.title} Session`,
        }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const sessionData = await res.json();

      const sessionId = sessionData?.id ?? sessionData?.sessionId ?? null;
      const roomCode = sessionData?.roomCode;

      if (sessionId && activeGroupForSession.id) {
        saveActiveSessionsMap({
          ...activeSessionsByGroup,
          [activeGroupForSession.id]: sessionId,
        });
      }

      const groupRef = activeGroupForSession;
      setActiveGroupForSession(null);
      setSessionTopic('');
      await fetchGroups();

      if (roomCode) {
        setActiveRoom({
          roomCode,
          sessionId,
          groupId: groupRef.id,
          groupTitle: groupRef.title,
          topic: sessionData?.topic || groupRef.title,
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to start session');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEndSession = async (groupId, sessionId) => {
    if (!sessionId) return;
    setError('');
    try {
      const token = getAuthToken();
      const res = await fetch(`${API_BASE_URL}/sessions/${sessionId}/end`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const nextMap = { ...activeSessionsByGroup };
      delete nextMap[groupId];
      saveActiveSessionsMap(nextMap);

      if (activeRoom?.sessionId === sessionId) {
        setActiveRoom(null);
      }

      await fetchGroups();
    } catch (err) {
      setError(err.message || 'Failed to end session');
    }
  };

  return (
    <div className="study-groups-container">
      {/* Header Section */}
      <div className="study-groups-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div className="header-title-box">
          <div className="header-icon-badge">
            <Users size={22} />
          </div>
          <div>
            <h1>{t.pageTitle}</h1>
            <p>{t.pageSubtitle}</p>
          </div>
        </div>

        <button
          type="button"
          className="join-button"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          onClick={() => setShowCreateModal(true)}
        >
          <Plus size={16} />
          <span>{t.createGroupBtn}</span>
        </button>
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
        <button
          type="button"
          className="filter-btn"
          onClick={() => setOnlyLive((prev) => !prev)}
        >
          <Filter size={16} />
          <span>{onlyLive ? t.filterLiveOnly : t.allGroups}</span>
        </button>
      </div>

      {error && (
        <div style={{ marginBottom: '16px', padding: '12px 16px', borderRadius: '10px', backgroundColor: '#fef2f2', color: '#dc2626', fontSize: '0.875rem' }}>
          {error}
        </div>
      )}

      {/* Study Groups Grid */}
      {loading ? (
        <p style={{ color: '#64748b' }}>{t.loadingText}</p>
      ) : groups.length === 0 ? (
        <p style={{ color: '#64748b' }}>{t.noGroupsText}</p>
      ) : (
        <div className="study-groups-grid">
          {groups.map((group, index) => {
            const palette = iconPalette[index % iconPalette.length];
            const IconComponent = palette.icon;
            const isJoined = joinedIds.includes(group.id);
            const isLive = Boolean(group.hasActiveSession);
            const knownSessionId = activeSessionsByGroup[group.id];
            const tags = group.courseCode ? [group.courseCode] : [];

            return (
              <div className="group-card-item" key={group.id}>
                <div className="group-card-main">
                  <div className={`group-icon-box ${palette.colorClass}`}>
                    <IconComponent size={22} />
                  </div>

                  <div className="group-info">
                    <div className="group-title-row">
                      <h3>{group.title}</h3>
                      <span className={`status-tag ${isLive ? 'status-active' : isJoined ? 'status-joined' : 'status-upcoming'}`}>
                        {isLive ? t.statusActive : isJoined ? t.statusJoined : t.statusUpcoming}
                      </span>
                    </div>

                    <p className="group-desc">{group.description || t.defaultDesc}</p>

                    {tags.length > 0 && (
                      <div className="group-tags">
                        {tags.map((tag, idx) => (
                          <span className="tag-chip" key={idx}>{tag}</span>
                        ))}
                      </div>
                    )}

                    <div className="group-meta">
                      <span className="meta-item">
                        <Users size={14} /> {group.membersCount} {t.members}
                      </span>
                      <span className="meta-item">
                        <Clock size={14} /> {t.activePrefix} {formatRelativeTime(group.createdAt, isAr)}
                      </span>
                    </div>

                    {!isJoined && (
                      <p className="group-desc" style={{ marginTop: '8px', marginBottom: 0, fontSize: '0.75rem', color: '#6366f1' }}>
                        {t.joinFirstHint}
                      </p>
                    )}
                  </div>
                </div>

                <div className="group-card-action" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {!isJoined ? (
                    <button
                      type="button"
                      className="join-button"
                      onClick={() => handleJoin(group.id)}
                    >
                      {t.joinBtn}
                    </button>
                  ) : (
                    <>
                      {isLive && group.activeRoomCode ? (
                        <>
                          <button
                            type="button"
                            className="join-button"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#16a34a' }}
                            onClick={() =>
                              setActiveRoom({
                                roomCode: group.activeRoomCode,
                                sessionId: knownSessionId || null,
                                groupId: group.id,
                                groupTitle: group.title,
                                topic: group.title,
                              })
                            }
                          >
                            <Video size={15} />
                            <span>{t.joinRoomBtn}</span>
                          </button>

                          {knownSessionId && (
                            <button
                              type="button"
                              className="filter-btn"
                              style={{ justifyContent: 'center', color: '#dc2626', borderColor: '#fecaca' }}
                              onClick={() => handleEndSession(group.id, knownSessionId)}
                            >
                              <Square size={14} />
                              <span>{t.endSessionBtn}</span>
                            </button>
                          )}
                        </>
                      ) : (
                        <button
                          type="button"
                          className="join-button"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                          onClick={() => {
                            setActiveGroupForSession(group);
                            setSessionTopic(group.title);
                          }}
                        >
                          <Video size={15} />
                          <span>{t.startSessionBtn}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        className="join-button joined"
                        disabled
                      >
                        {t.joinedBtn}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Group Modal */}
      {showCreateModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '16px' }}>
          <form onSubmit={handleCreateGroup} style={{ background: '#fff', borderRadius: '16px', padding: '24px', width: '100%', maxWidth: '420px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>{t.modalTitle}</h3>
              <button type="button" onClick={() => setShowCreateModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px' }}>{t.groupTitleLabel}</label>
              <input required value={title} onChange={(e) => setTitle(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px' }}>{t.courseCodeLabel}</label>
              <input value={courseCode} onChange={(e) => setCourseCode(e.target.value)} placeholder="CS301" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px' }}>{t.descLabel}</label>
              <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px' }}>
              <button type="button" className="filter-btn" onClick={() => setShowCreateModal(false)}>{t.cancelBtn}</button>
              <button type="submit" className="join-button" disabled={submitting}>{t.submitCreateBtn}</button>
            </div>
          </form>
        </div>
      )}

      {/* Start Session Modal */}
      {activeGroupForSession && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '16px' }}>
          <form onSubmit={handleStartSession} style={{ background: '#fff', borderRadius: '16px', padding: '24px', width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>{t.startModalTitle}</h3>
              <button type="button" onClick={() => setActiveGroupForSession(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px' }}>{t.topicLabel}</label>
              <input required value={sessionTopic} onChange={(e) => setSessionTopic(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px' }}>
              <button type="button" className="filter-btn" onClick={() => setActiveGroupForSession(null)}>{t.cancelBtn}</button>
              <button type="submit" className="join-button" disabled={submitting}>{t.submitStartBtn}</button>
            </div>
          </form>
        </div>
      )}

      {/* WebRTC Live Room Modal */}
      {activeRoom && (
        <StudyRoomModal
          roomInfo={activeRoom}
          onEndSession={
            activeRoom.sessionId
              ? () => handleEndSession(activeRoom.groupId, activeRoom.sessionId)
              : null
          }
          onClose={() => {
            setActiveRoom(null);
            fetchGroups();
          }}
        />
      )}
    </div>
  );
};

export default StudyGroups;
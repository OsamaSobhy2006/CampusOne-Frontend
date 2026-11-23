import { useCallback, useEffect, useRef, useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Filter,
  History,
  MapPin,
  Navigation,
  Radio,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  createEmergencyHubConnection,
  emergencyApi,
} from '../../services/emergencyService';
import './EmergencyDashboard.css';

const DASHBOARD_TRANSLATIONS = {
  en: {
    dir: 'ltr',
    title: 'Emergency Command & Security Dashboard',
    subtitle:
      'Monitor active SOS alerts in real time, review AI triage, and dispatch responders.',
    liveConnected: 'Live SignalR Connected',
    liveDisconnected: 'Reconnecting...',
    refreshBtn: 'Refresh',
    tabActive: 'Active Incidents',
    tabHistory: 'Incident History',
    filterCategory: 'All Categories',
    filterStatus: 'All Statuses',
    emptyActive: 'No active emergency incidents right now.',
    emptyHistory: 'No incident records match the selected filters.',
    aiSuggestion: 'AI Suggested',
    aiSummary: 'AI Summary',
    reporter: 'Reporter',
    responder: 'Assigned Responder',
    unassigned: 'Unassigned',
    responseTime: 'Response Time',
    seconds: 'sec',
    coordinates: 'Coordinates',
    openMap: 'Open in Google Maps',
    liveLocationTitle: 'Live Reporter Location & Route',
    routeLoading: 'Calculating route...',
    routeUnavailable: 'Enable location to view route from your position.',
    distanceLabel: 'Distance',
    etaLabel: 'ETA',
    minutesUnit: 'min',
    metersUnit: 'm',
    kmUnit: 'km',
    timeline: 'Activity Log',
    notesPlaceholder: 'Add responder or resolution notes (optional)...',
    btnRespond: 'Respond Now',
    btnInvestigate: 'Mark Investigating',
    btnResolve: 'Mark Resolved',
    btnFalseAlarm: 'False Alarm',
    toastNewAlert: 'New SOS emergency alert received!',
    toastUpdated: 'Incident status updated.',
    toastError: 'Failed to update incident status.',
    categories: {
      1: 'Medical',
      2: 'Fire',
      3: 'Security',
      4: 'Personal Danger',
      5: 'Facility',
      6: 'Other',
      Medical: 'Medical',
      Fire: 'Fire',
      Security: 'Security',
      PersonalDanger: 'Personal Danger',
      Facility: 'Facility',
      Other: 'Other',
    },
    statuses: {
      1: 'Created',
      2: 'Responding',
      3: 'Investigating',
      4: 'Resolved',
      5: 'False Alarm',
      Created: 'Created',
      Responding: 'Responding',
      Investigating: 'Investigating',
      Resolved: 'Resolved',
      FalseAlarm: 'False Alarm',
    },
  },
  ar: {
    dir: 'rtl',
    title: 'غرفة عمليات الطوارئ والأمن',
    subtitle:
      'متابعة بلاغات SOS الحية لحظياً، مراجعة تصنيف الذكاء الاصطناعي، وتوجيه فرق الاستجابة.',
    liveConnected: 'متصل لحظياً (SignalR)',
    liveDisconnected: 'جاري إعادة الاتصال...',
    refreshBtn: 'تحديث',
    tabActive: 'البلاغات النشطة',
    tabHistory: 'سجل البلاغات',
    filterCategory: 'كل التصنيفات',
    filterStatus: 'كل الحالات',
    emptyActive: 'لا توجد بلاغات طوارئ نشطة حالياً.',
    emptyHistory: 'لا توجد بلاغات مطابقة لخيارات التصفية.',
    aiSuggestion: 'تصنيف AI المقترح',
    aiSummary: 'ملخص الذكاء الاصطناعي',
    reporter: 'المُبلّغ',
    responder: 'المستجيب المعيّن',
    unassigned: 'غير معيّن بعد',
    responseTime: 'زمن الاستجابة',
    seconds: 'ثانية',
    coordinates: 'الإحداثيات',
    openMap: 'فتح في خرائط جوجل',
    liveLocationTitle: 'الموقع المباشر ومسار الوصول للطالب',
    routeLoading: 'جاري رسم الطريق...',
    routeUnavailable: 'فعّل موقعك لتحديد الطريق من مكانك إلى الطالب.',
    distanceLabel: 'المسافة',
    etaLabel: 'الوقت المتوقع',
    minutesUnit: 'دقيقة',
    metersUnit: 'م',
    kmUnit: 'كم',
    timeline: 'سجل التحديثات',
    notesPlaceholder: 'أضف ملاحظات الاستجابة أو الإغلاق (اختياري)...',
    btnRespond: 'بدء الاستجابة',
    btnInvestigate: 'قيد الفحص',
    btnResolve: 'تم الحل',
    btnFalseAlarm: 'بلاغ خاطئ',
    toastNewAlert: 'تم استلام بلاغ طوارئ SOS جديد!',
    toastUpdated: 'تم تحديث حالة البلاغ بنجاح.',
    toastError: 'تعذر تحديث حالة البلاغ.',
    categories: {
      1: 'طوارئ طبية',
      2: 'حريق',
      3: 'أمن وسلامة',
      4: 'خطر شخصي',
      5: 'مرافق',
      6: 'أخرى',
      Medical: 'طوارئ طبية',
      Fire: 'حريق',
      Security: 'أمن وسلامة',
      PersonalDanger: 'خطر شخصي',
      Facility: 'مرافق',
      Other: 'أخرى',
    },
    statuses: {
      1: 'تم الإنشاء',
      2: 'جاري الاستجابة',
      3: 'قيد الفحص',
      4: 'تم الحل',
      5: 'بلاغ خاطئ',
      Created: 'تم الإنشاء',
      Responding: 'جاري الاستجابة',
      Investigating: 'قيد الفحص',
      Resolved: 'تم الحل',
      FalseAlarm: 'بلاغ خاطئ',
    },
  },
};

function IncidentLiveMap({
  latitude,
  longitude,
  accuracyMeters,
  isActive,
  responderLocation,
  t,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const studentMarkerRef = useRef(null);
  const circleRef = useRef(null);
  const responderMarkerRef = useRef(null);
  const routeLineRef = useRef(null);

  const [routeStats, setRouteStats] = useState(null);
  const [routeLoading, setRouteLoading] = useState(false);

  const lat = Number(latitude);
  const lng = Number(longitude);
  const hasValidCoords = Number.isFinite(lat) && Number.isFinite(lng);

  const respLat = responderLocation ? Number(responderLocation.latitude) : NaN;
  const respLng = responderLocation ? Number(responderLocation.longitude) : NaN;
  const hasResponderCoords =
    Number.isFinite(respLat) && Number.isFinite(respLng);

  useEffect(() => {
    if (!hasValidCoords || !containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 16,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    const studentIcon = L.divIcon({
      className: 'emg-live-pin-wrapper',
      html: `<span class="emg-live-pin student ${isActive ? 'pulsing' : ''}"></span>`,
      iconSize: [22, 22],
      iconAnchor: [11, 11],
    });

    const marker = L.marker([lat, lng], { icon: studentIcon }).addTo(map);
    const circle = L.circle([lat, lng], {
      radius: Math.max(10, Number(accuracyMeters) || 20),
      color: '#D92D20',
      fillColor: '#F04438',
      fillOpacity: 0.14,
      weight: 1.5,
    }).addTo(map);

    mapRef.current = map;
    studentMarkerRef.current = marker;
    circleRef.current = circle;

    const resizeTimer = setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      studentMarkerRef.current = null;
      circleRef.current = null;
      responderMarkerRef.current = null;
      routeLineRef.current = null;
    };
  }, [hasValidCoords]);

  useEffect(() => {
    if (!hasValidCoords || !mapRef.current || !studentMarkerRef.current) return;

    const nextStudent = [lat, lng];
    studentMarkerRef.current.setLatLng(nextStudent);

    if (circleRef.current) {
      circleRef.current.setLatLng(nextStudent);
      circleRef.current.setRadius(Math.max(10, Number(accuracyMeters) || 20));
    }

    if (!hasResponderCoords) {
      mapRef.current.panTo(nextStudent, { animate: true, duration: 0.7 });
    }
  }, [lat, lng, accuracyMeters, hasValidCoords, hasResponderCoords]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !hasValidCoords) return;

    const studentLatLng = [lat, lng];

    if (!hasResponderCoords) {
      if (responderMarkerRef.current) {
        map.removeLayer(responderMarkerRef.current);
        responderMarkerRef.current = null;
      }
      if (routeLineRef.current) {
        map.removeLayer(routeLineRef.current);
        routeLineRef.current = null;
      }
      setRouteStats(null);
      return;
    }

    const responderLatLng = [respLat, respLng];

    if (!responderMarkerRef.current) {
      const responderIcon = L.divIcon({
        className: 'emg-live-pin-wrapper',
        html: `<span class="emg-live-pin responder"></span>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });
      responderMarkerRef.current = L.marker(responderLatLng, {
        icon: responderIcon,
      }).addTo(map);
    } else {
      responderMarkerRef.current.setLatLng(responderLatLng);
    }

    let cancelled = false;
    setRouteLoading(true);

    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${respLng},${respLat};${lng},${lat}?overview=full&geometries=geojson`;

    fetch(osrmUrl)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !mapRef.current) return;

        const route = data?.routes?.[0];
        let pathCoords = [responderLatLng, studentLatLng];
        let distMeters = map.distance(responderLatLng, studentLatLng);
        let durationSec = null;

        if (route?.geometry?.coordinates?.length > 1) {
          pathCoords = route.geometry.coordinates.map(([cLng, cLat]) => [
            cLat,
            cLng,
          ]);
          distMeters = route.distance ?? distMeters;
          durationSec = route.duration ?? null;
        }

        if (!routeLineRef.current) {
          routeLineRef.current = L.polyline(pathCoords, {
            color: '#2563EB',
            weight: 4.5,
            opacity: 0.9,
          }).addTo(map);
        } else {
          routeLineRef.current.setLatLngs(pathCoords);
        }

        const bounds = L.latLngBounds([responderLatLng, studentLatLng]);
        mapRef.current.fitBounds(bounds, { padding: [32, 32], maxZoom: 17 });

        setRouteStats({
          distanceMeters: distMeters,
          durationSeconds: durationSec,
        });
      })
      .catch(() => {
        if (cancelled || !mapRef.current) return;
        const fallbackCoords = [responderLatLng, studentLatLng];
        if (!routeLineRef.current) {
          routeLineRef.current = L.polyline(fallbackCoords, {
            color: '#2563EB',
            weight: 4,
            dashArray: '6, 6',
          }).addTo(map);
        } else {
          routeLineRef.current.setLatLngs(fallbackCoords);
        }
        setRouteStats({
          distanceMeters: map.distance(responderLatLng, studentLatLng),
          durationSeconds: null,
        });
      })
      .finally(() => {
        if (!cancelled) setRouteLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [lat, lng, respLat, respLng, hasValidCoords, hasResponderCoords]);

  if (!hasValidCoords) return null;

  const formattedDistance =
    routeStats?.distanceMeters != null
      ? routeStats.distanceMeters >= 1000
        ? `${(routeStats.distanceMeters / 1000).toFixed(2)} ${t.kmUnit}`
        : `${Math.round(routeStats.distanceMeters)} ${t.metersUnit}`
      : null;

  const formattedEta =
    routeStats?.durationSeconds != null
      ? `${Math.max(1, Math.round(routeStats.durationSeconds / 60))} ${t.minutesUnit}`
      : null;

  return (
    <div className="incident-map-body">
      <div className="incident-route-bar">
        {routeLoading ? (
          <span>{t.routeLoading}</span>
        ) : hasResponderCoords && formattedDistance ? (
          <div className="route-stats-inline">
            <span>
              <strong>{t.distanceLabel}:</strong> {formattedDistance}
            </span>
            {formattedEta && (
              <span>
                <strong>{t.etaLabel}:</strong> {formattedEta}
              </span>
            )}
            <span className="legend-dot student-dot">● {t.reporter}</span>
            <span className="legend-dot responder-dot">● {t.responder}</span>
          </div>
        ) : (
          <span>{t.routeUnavailable}</span>
        )}
      </div>
      <div ref={containerRef} className="incident-live-map" />
    </div>
  );
}

function EmergencyDashboard() {
  const { language } = useLanguage();
  const isArabic = language === 'ar';
  const t = DASHBOARD_TRANSLATIONS[isArabic ? 'ar' : 'en'];

  const [activeTab, setActiveTab] = useState('active');
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hubConnected, setHubConnected] = useState(false);
  const [responderLocation, setResponderLocation] = useState(null);

  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [notesById, setNotesById] = useState({});
  const [updatingId, setUpdatingId] = useState(null);

  const hubRef = useRef(null);

  useEffect(() => {
    if (!navigator.geolocation) return;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setResponderLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 10000 }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, []);

  const fetchIncidents = useCallback(async () => {
    try {
      setLoading(true);
      const data =
        activeTab === 'active'
          ? await emergencyApi.getActiveIncidents()
          : await emergencyApi.getHistory(categoryFilter, statusFilter);

      setIncidents(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err?.message || t.toastError);
    } finally {
      setLoading(false);
    }
  }, [activeTab, categoryFilter, statusFilter, t.toastError]);

  useEffect(() => {
    fetchIncidents();
  }, [fetchIncidents]);

  useEffect(() => {
    let isMounted = true;
    const connection = createEmergencyHubConnection();
    hubRef.current = connection;

    const handleNewIncident = (newIncident) => {
      if (!isMounted || !newIncident) return;
      toast(t.toastNewAlert, { icon: '🚨' });
      setIncidents((prev) => {
        const exists = prev.some((x) => x.id === newIncident.id);
        return exists
          ? prev.map((x) => (x.id === newIncident.id ? newIncident : x))
          : [newIncident, ...prev];
      });
    };

    const handleIncidentUpdated = (updatedIncident) => {
      if (!isMounted || !updatedIncident) return;

      setIncidents((prev) => {
        const isClosed =
          updatedIncident.status === 4 ||
          updatedIncident.status === 5 ||
          updatedIncident.status === 'Resolved' ||
          updatedIncident.status === 'FalseAlarm';

        if (activeTab === 'active' && isClosed) {
          return prev.filter((x) => x.id !== updatedIncident.id);
        }

        const exists = prev.some((x) => x.id === updatedIncident.id);
        return exists
          ? prev.map((x) => (x.id === updatedIncident.id ? updatedIncident : x))
          : prev;
      });
    };

    connection.on('ReceiveEmergencyIncident', handleNewIncident);
    connection.on('EmergencyIncidentUpdated', handleIncidentUpdated);
    connection.on('EmergencyLocationUpdated', handleIncidentUpdated);

    connection.onreconnected(() => {
      if (isMounted) setHubConnected(true);
      connection.invoke('JoinResponderGroup').catch(() => {});
    });

    connection.onclose(() => {
      if (isMounted) setHubConnected(false);
    });

    connection
      .start()
      .then(() => {
        if (!isMounted) return;
        setHubConnected(true);
        return connection.invoke('JoinResponderGroup').catch(() => {});
      })
      .catch(() => {
        if (isMounted) setHubConnected(false);
      });

    return () => {
      isMounted = false;
      connection.off('ReceiveEmergencyIncident', handleNewIncident);
      connection.off('EmergencyIncidentUpdated', handleIncidentUpdated);
      connection.off('EmergencyLocationUpdated', handleIncidentUpdated);
      connection.stop().catch(() => {});
    };
  }, [activeTab, t.toastNewAlert]);

  const handleStatusChange = async (incidentId, nextStatus) => {
    if (updatingId) return;
    setUpdatingId(incidentId);

    const note = (notesById[incidentId] || '').trim();

    try {
      const updated = await emergencyApi.updateStatus(incidentId, {
        status: nextStatus,
        message: note || null,
        resolutionNotes:
          nextStatus === 4 || nextStatus === 5 ? note || null : null,
      });

      toast.success(t.toastUpdated);

      setNotesById((prev) => ({ ...prev, [incidentId]: '' }));

      setIncidents((prev) => {
        if (activeTab === 'active' && (nextStatus === 4 || nextStatus === 5)) {
          return prev.filter((x) => x.id !== incidentId);
        }
        return prev.map((x) => (x.id === incidentId ? updated : x));
      });
    } catch (err) {
      toast.error(err?.message || t.toastError);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="emg-dash-page" dir={t.dir}>
      <Toaster position={isArabic ? 'top-left' : 'top-right'} />

      <div className="emg-dash-header">
        <div className="emg-dash-title">
          <ShieldAlert size={28} strokeWidth={1.8} />
          <div>
            <h1>{t.title}</h1>
            <p>{t.subtitle}</p>
          </div>
        </div>

        <div className="emg-dash-controls">
          <span
            className={`live-pill ${hubConnected ? 'connected' : 'offline'}`}
          >
            <Radio size={14} />
            {hubConnected ? t.liveConnected : t.liveDisconnected}
          </span>

          <button
            type="button"
            className="dash-refresh-btn"
            onClick={fetchIncidents}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? 'spin' : ''} />
            {t.refreshBtn}
          </button>
        </div>
      </div>

      <div className="emg-dash-toolbar">
        <div className="emg-dash-tabs">
          <button
            type="button"
            className={activeTab === 'active' ? 'active' : ''}
            onClick={() => setActiveTab('active')}
          >
            <AlertTriangle size={16} />
            {t.tabActive}
          </button>

          <button
            type="button"
            className={activeTab === 'history' ? 'active' : ''}
            onClick={() => setActiveTab('history')}
          >
            <History size={16} />
            {t.tabHistory}
          </button>
        </div>

        {activeTab === 'history' && (
          <div className="emg-dash-filters">
            <Filter size={15} />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">{t.filterCategory}</option>
              <option value="1">{t.categories[1]}</option>
              <option value="2">{t.categories[2]}</option>
              <option value="3">{t.categories[3]}</option>
              <option value="4">{t.categories[4]}</option>
              <option value="5">{t.categories[5]}</option>
              <option value="6">{t.categories[6]}</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">{t.filterStatus}</option>
              <option value="1">{t.statuses[1]}</option>
              <option value="2">{t.statuses[2]}</option>
              <option value="3">{t.statuses[3]}</option>
              <option value="4">{t.statuses[4]}</option>
              <option value="5">{t.statuses[5]}</option>
            </select>
          </div>
        )}
      </div>

      {loading ? (
        <div className="emg-dash-empty">Loading...</div>
      ) : incidents.length === 0 ? (
        <div className="emg-dash-empty">
          {activeTab === 'active' ? t.emptyActive : t.emptyHistory}
        </div>
      ) : (
        <div className="emg-dash-grid">
          {incidents.map((item) => {
            const categoryText =
              t.categories[item.category] || String(item.category);
            const statusText =
              t.statuses[item.status] || String(item.status);
            const aiCatText = item.aiSuggestedCategory
              ? t.categories[item.aiSuggestedCategory] ||
                item.aiSuggestedCategory
              : null;

            const isClosed =
              item.status === 4 ||
              item.status === 5 ||
              item.status === 'Resolved' ||
              item.status === 'FalseAlarm';

            const mapsUrl = `https://www.google.com/maps?q=${item.latitude},${item.longitude}`;
            const directionsUrl = responderLocation
              ? `https://www.google.com/maps/dir/?api=1&origin=${responderLocation.latitude},${responderLocation.longitude}&destination=${item.latitude},${item.longitude}`
              : mapsUrl;

            return (
              <div key={item.id} className="incident-card">
                <div className="incident-card-top">
                  <div className="incident-badges">
                    <span className="badge category">{categoryText}</span>
                    <span className={`badge status status-${item.status}`}>
                      {statusText}
                    </span>
                    {aiCatText && (
                      <span className="badge ai">
                        <Sparkles size={12} />
                        {t.aiSuggestion}: {aiCatText}
                      </span>
                    )}
                  </div>

                  <span className="incident-time">
                    <Clock size={13} />
                    {new Date(item.createdAt).toLocaleString()}
                  </span>
                </div>

                {item.description && (
                  <p className="incident-desc">{item.description}</p>
                )}

                {item.aiStructuredSummary && (
                  <div className="incident-ai-box">
                    <strong>{t.aiSummary}:</strong>
                    <span>{item.aiStructuredSummary}</span>
                  </div>
                )}

                <div className="incident-meta-grid">
                  <div>
                    <small>{t.reporter}</small>
                    <strong>{item.reporterName || item.reporterUserId}</strong>
                  </div>

                  <div>
                    <small>{t.responder}</small>
                    <strong>
                      <UserCheck size={13} />
                      {item.assignedResponderName ||
                        item.assignedResponderId ||
                        t.unassigned}
                    </strong>
                  </div>

                  <div>
                    <small>{t.coordinates}</small>
                    <a href={mapsUrl} target="_blank" rel="noreferrer">
                      <MapPin size={13} />
                      {Number(item.latitude).toFixed(5)},{' '}
                      {Number(item.longitude).toFixed(5)} ({t.openMap})
                    </a>
                  </div>

                  {item.responseTimeSeconds != null && (
                    <div>
                      <small>{t.responseTime}</small>
                      <strong>
                        {Math.round(item.responseTimeSeconds)} {t.seconds}
                      </strong>
                    </div>
                  )}
                </div>

                {activeTab === 'active' && !isClosed && (
                  <div className="incident-map-section">
                    <div className="incident-map-header">
                      <span>
                        <Navigation size={13} />
                        {t.liveLocationTitle}
                      </span>
                      <a href={directionsUrl} target="_blank" rel="noreferrer">
                        {t.openMap}
                      </a>
                    </div>

                    <IncidentLiveMap
                      latitude={item.latitude}
                      longitude={item.longitude}
                      accuracyMeters={item.accuracyMeters}
                      isActive={!isClosed}
                      responderLocation={responderLocation}
                      t={t}
                    />
                  </div>
                )}

                {!isClosed && (
                  <div className="incident-actions-bar">
                    <input
                      type="text"
                      placeholder={t.notesPlaceholder}
                      value={notesById[item.id] || ''}
                      onChange={(e) =>
                        setNotesById((prev) => ({
                          ...prev,
                          [item.id]: e.target.value,
                        }))
                      }
                    />

                    <div className="incident-action-buttons">
                      <button
                        type="button"
                        className="act-btn respond"
                        disabled={updatingId === item.id}
                        onClick={() => handleStatusChange(item.id, 2)}
                      >
                        {t.btnRespond}
                      </button>

                      <button
                        type="button"
                        className="act-btn investigate"
                        disabled={updatingId === item.id}
                        onClick={() => handleStatusChange(item.id, 3)}
                      >
                        <Search size={13} />
                        {t.btnInvestigate}
                      </button>

                      <button
                        type="button"
                        className="act-btn resolve"
                        disabled={updatingId === item.id}
                        onClick={() => handleStatusChange(item.id, 4)}
                      >
                        <CheckCircle2 size={13} />
                        {t.btnResolve}
                      </button>

                      <button
                        type="button"
                        className="act-btn false-alarm"
                        disabled={updatingId === item.id}
                        onClick={() => handleStatusChange(item.id, 5)}
                      >
                        {t.btnFalseAlarm}
                      </button>
                    </div>
                  </div>
                )}

                {Array.isArray(item.updates) && item.updates.length > 0 && (
                  <div className="incident-timeline">
                    <strong>{t.timeline}</strong>
                    <ul>
                      {item.updates.map((u) => (
                        <li key={u.id}>
                          <span>
                            {new Date(u.createdAt).toLocaleTimeString()}
                          </span>
                          <span>
                            <strong>{u.actorName || u.actorUserId}:</strong>{' '}
                            {u.message}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default EmergencyDashboard;
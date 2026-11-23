import { useCallback, useEffect, useRef, useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import {
  BellRing,
  ChevronRight,
  Flame,
  HeartPulse,
  LocateFixed,
  MapPin,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  Circle,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './Emergency.css';
import { useLanguage } from '../../context/LanguageContext';
import {
  createEmergencyHubConnection,
  emergencyApi,
} from '../../services/emergencyService';

const TRANSLATIONS = {
  en: {
    dir: 'ltr',
    pageTitle: 'Emergency SOS',
    pageSubtitle:
      "We're here to help. Choose the type of emergency and get immediate assistance.",
    sosIdle: 'SOS',
    sosActive: 'ACTIVE',
    activeAlertPrefix: 'Emergency alert active — Status:',
    whatTypeTitle: 'What type of emergency is it?',
    whatTypeSubtitle: 'Select the option that best describes your situation.',
    quickDetailsLabel: 'Quick details (optional)',
    quickDetailsPlaceholder:
      'e.g., Building name, floor, or brief situation...',
    aiSummaryLabel: 'AI Triage Summary',
    locationTitle: 'Live Location Sharing',
    locationEnabledDesc:
      'Your live location is being shared with the emergency team.',
    locationDisabledDesc: 'Your location is not being shared.',
    locationOn: 'Location sharing ON',
    locationOff: 'Location sharing OFF',
    latLabel: 'Lat:',
    lngLabel: 'Lng:',
    accLabel: 'Accuracy:',
    yourLocationCard: 'Your Current Location',
    locationUnavailableTitle: 'Location unavailable',
    locationUnavailableDesc:
      'Enable live location sharing to see your current position.',
    centerMapAria: 'Center map on my location',
    popupYourLocation: 'Your Current Location',
    popupLat: 'Latitude:',
    popupLng: 'Longitude:',
    popupAcc: 'Accuracy:',
    emergencyContactsCard: 'Emergency Contacts',
    campusSecurity: 'Campus Security',
    medicalCenter: 'Medical Center',
    universityHelpline: 'University Helpline',
    confirmCreateTitle: 'Create Emergency Alert?',
    confirmCreateDesc:
      'Your current location will be shared with the appropriate emergency responder.',
    modalEmergencyType: 'Emergency Type',
    modalCurrentLocation: 'Current Location',
    cancelBtn: 'Cancel',
    createAlertBtn: 'Create Alert',
    sendingBtn: 'Sending...',
    confirmCancelTitle: 'Cancel Emergency?',
    confirmCancelDesc:
      'Are you sure you want to cancel the active emergency alert?',
    keepEmergencyBtn: 'Keep Emergency',
    cancelEmergencyBtn: 'Cancel Emergency',
    updatingBtn: 'Updating...',
    closeAria: 'Close',
    toastSelectType: 'Please select the type of emergency first.',
    toastEnableLocation: 'Please enable location sharing first.',
    toastLocationRequired:
      'Your location is required to create an emergency alert.',
    toastAlertSent: 'Emergency alert sent to campus security.',
    toastCreateFailed: 'Failed to create emergency alert.',
    toastAlertCancelled: 'Emergency alert cancelled.',
    toastAlertClosed: 'Emergency alert closed.',
    toastUpdateFailed: 'Could not update emergency status.',
    toastStillActive: 'Emergency alert is still active.',
    toastLocationOff: 'Live location sharing turned off.',
    toastBrowserNoGeo: 'Geolocation is not supported by your browser.',
    toastBrowserNoGeoShort: 'Your browser does not support location access.',
    toastPermDenied: 'Location permission was denied.',
    toastAllowPerm: 'Please allow location access from your browser.',
    toastCouldNotDetermine: 'Your location could not be determined.',
    toastUnableDetermine: 'Unable to determine your location.',
    toastTimedOut: 'Location request timed out.',
    toastStatusPrefix: 'Incident status:',
    types: {
      medical: {
        title: 'Medical Emergency',
        description: 'Health issue, injury, or feeling unwell',
      },
      fire: {
        title: 'Fire',
        description: 'Fire, smoke, or fire alarm',
      },
      security: {
        title: 'Security',
        description: 'Suspicious activity, threat, or safety concern',
      },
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
    pageTitle: 'طوارئ SOS',
    pageSubtitle:
      'نحن هنا لمساعدتك. اختر نوع حالة الطوارئ للحصول على استجابة فورية.',
    sosIdle: 'SOS',
    sosActive: 'نشط',
    activeAlertPrefix: 'بلاغ الطوارئ نشط — الحالة:',
    whatTypeTitle: 'ما هو نوع حالة الطوارئ؟',
    whatTypeSubtitle: 'اختر الخيار الأنسب لوصف حالتك الحالية.',
    quickDetailsLabel: 'تفاصيل سريعة (اختياري)',
    quickDetailsPlaceholder:
      'مثال: اسم المبنى، الدور، أو وصف مختصر للموقف...',
    aiSummaryLabel: 'ملخص المساعد الذكي للتصنيف',
    locationTitle: 'مشاركة الموقع المباشر',
    locationEnabledDesc:
      'يتم مشاركة موقعك الحالي مباشرة مع فريق الطوارئ.',
    locationDisabledDesc: 'مشاركة الموقع متوقفة حالياً.',
    locationOn: 'مشاركة الموقع مفعّلة',
    locationOff: 'مشاركة الموقع متوقفة',
    latLabel: 'خط العرض:',
    lngLabel: 'خط الطول:',
    accLabel: 'الدقة:',
    yourLocationCard: 'موقعك الحالي',
    locationUnavailableTitle: 'الموقع غير متاح',
    locationUnavailableDesc:
      'فعّل مشاركة الموقع المباشر لعرض موقعك الحالي على الخريطة.',
    centerMapAria: 'توسيط الخريطة على موقعي',
    popupYourLocation: 'موقعك الحالي',
    popupLat: 'خط العرض:',
    popupLng: 'خط الطول:',
    popupAcc: 'الدقة:',
    emergencyContactsCard: 'أرقام الطوارئ',
    campusSecurity: 'أمن الحرم الجامعي',
    medicalCenter: 'المركز الطبي الجامعي',
    universityHelpline: 'الخط الساخن للجامعة',
    confirmCreateTitle: 'تأكيد إرسال بلاغ طوارئ؟',
    confirmCreateDesc:
      'سيتم إرسال موقعك الحالي فوراً إلى فريق الاستجابة المختص.',
    modalEmergencyType: 'نوع الطوارئ',
    modalCurrentLocation: 'الموقع الحالي',
    cancelBtn: 'إلغاء',
    createAlertBtn: 'إرسال البلاغ',
    sendingBtn: 'جاري الإرسال...',
    confirmCancelTitle: 'إلغاء بلاغ الطوارئ؟',
    confirmCancelDesc:
      'هل أنت متأكد من رغبتك في إلغاء بلاغ الطوارئ النشط؟',
    keepEmergencyBtn: 'الإبقاء على البلاغ',
    cancelEmergencyBtn: 'تأكيد الإلغاء',
    updatingBtn: 'جاري التحديث...',
    closeAria: 'إغلاق',
    toastSelectType: 'يرجى اختيار نوع حالة الطوارئ أولاً.',
    toastEnableLocation: 'يرجى تفعيل مشاركة الموقع أولاً.',
    toastLocationRequired: 'تحديد موقعك مطلوب لإنشاء بلاغ الطوارئ.',
    toastAlertSent: 'تم إرسال بلاغ الطوارئ إلى أمن الجامعة بنجاح.',
    toastCreateFailed: 'تعذر إرسال بلاغ الطوارئ.',
    toastAlertCancelled: 'تم إلغاء إنشاء بلاغ الطوارئ.',
    toastAlertClosed: 'تم إغلاق بلاغ الطوارئ.',
    toastUpdateFailed: 'تعذر تحديث حالة البلاغ.',
    toastStillActive: 'بلاغ الطوارئ لا يزال نشطاً.',
    toastLocationOff: 'تم إيقاف مشاركة الموقع المباشر.',
    toastBrowserNoGeo: 'متصفحك لا يدعم تحديد الموقع الجغرافي.',
    toastBrowserNoGeoShort: 'المتصفح لا يدعم الوصول للموقع.',
    toastPermDenied: 'تم رفض صلاحية الوصول للموقع.',
    toastAllowPerm: 'يرجى السماح بالوصول للموقع من إعدادات المتصفح.',
    toastCouldNotDetermine: 'تعذر تحديد موقعك الحالي.',
    toastUnableDetermine: 'غير قادر على تحديد موقعك.',
    toastTimedOut: 'انتهت مهلة طلب تحديد الموقع.',
    toastStatusPrefix: 'حالة البلاغ:',
    types: {
      medical: {
        title: 'طوارئ طبية',
        description: 'وعكة صحية، إصابة، أو شعور بالإعياء',
      },
      fire: {
        title: 'حريق',
        description: 'حريق، دخان، أو إنذار حريق',
      },
      security: {
        title: 'أمن وسلامة',
        description: 'نشاط مشبوه، تهديد، أو خطر أمني',
      },
    },
    statuses: {
      1: 'تم الإنشاء',
      2: 'جاري الاستجابة',
      3: 'قيد الفحص',
      4: 'تم الحل',
      5: 'بلاغ ملغى / خاطئ',
      Created: 'تم الإنشاء',
      Responding: 'جاري الاستجابة',
      Investigating: 'قيد الفحص',
      Resolved: 'تم الحل',
      FalseAlarm: 'بلاغ ملغى / خاطئ',
    },
  },
};

const markerIcon = L.divIcon({
  className: 'custom-location-marker',
  html: `
    <div class="location-marker">
      <div class="location-marker-pulse"></div>
      <div class="location-marker-center"></div>
    </div>
  `,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -24],
});

function RecenterMap({ location }) {
  const map = useMap();

  useEffect(() => {
    if (!location) {
      return;
    }

    map.flyTo([location.latitude, location.longitude], 18, {
      animate: true,
      duration: 1.2,
    });
  }, [location, map]);

  return null;
}

function LocateButton({ location, t }) {
  const map = useMap();

  const handleLocate = () => {
    if (!location) {
      return;
    }

    map.flyTo([location.latitude, location.longitude], 19, {
      animate: true,
      duration: 0.8,
    });
  };

  return (
    <button
      type="button"
      className="map-locate-button"
      onClick={handleLocate}
      disabled={!location}
      aria-label={t.centerMapAria}
    >
      <LocateFixed size={18} strokeWidth={2} />
    </button>
  );
}

function EmergencyMap({ location, t }) {
  if (!location) {
    return (
      <div className="location-map-empty">
        <MapPin size={38} strokeWidth={1.6} />
        <strong>{t.locationUnavailableTitle}</strong>
        <span>{t.locationUnavailableDesc}</span>
      </div>
    );
  }

  const position = [location.latitude, location.longitude];
  const accuracy = Math.max(location.accuracy || 0, 20);
  const cartoKey = import.meta.env.VITE_CARTO_KEY;
  const tileUrl = cartoKey
    ? `https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=${cartoKey}`
    : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

  return (
    <MapContainer
      center={position}
      zoom={18}
      minZoom={3}
      maxZoom={19}
      scrollWheelZoom={true}
      doubleClickZoom={true}
      touchZoom={true}
      zoomControl={true}
      dragging={true}
      className="emergency-map"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors'
        url={tileUrl}
        maxZoom={19}
      />

      <RecenterMap location={location} />
      <LocateButton location={location} t={t} />

      <Circle
        center={position}
        radius={accuracy}
        pathOptions={{
          color: '#4F7CFF',
          fillColor: '#4F7CFF',
          fillOpacity: 0.12,
          weight: 1.5,
        }}
      />

      <Marker position={position} icon={markerIcon}>
        <Popup>
          <div className="map-popup">
            <strong>{t.popupYourLocation}</strong>
            <span>
              {t.popupLat} {location.latitude.toFixed(6)}
            </span>
            <span>
              {t.popupLng} {location.longitude.toFixed(6)}
            </span>
            <span>
              {t.popupAcc} ±{Math.round(location.accuracy || 0)}m
            </span>
          </div>
        </Popup>
      </Marker>
    </MapContainer>
  );
}

function Emergency() {
  const { language } = useLanguage();
  const isArabic = language === 'ar';
  const t = TRANSLATIONS[isArabic ? 'ar' : 'en'];

  const [selectedType, setSelectedType] = useState(null);
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showCancelConfirmation, setShowCancelConfirmation] = useState(false);

  const [activeIncident, setActiveIncident] = useState(null);
  const [locationSharing, setLocationSharing] = useState(false);
  const [location, setLocation] = useState(null);
  const [locationError, setLocationError] = useState('');

  const watchIdRef = useRef(null);
  const hubConnectionRef = useRef(null);
  const lastPingTimeRef = useRef(0);

  const emergencyTypes = {
    medical: {
      code: 1,
      title: t.types.medical.title,
      description: t.types.medical.description,
      icon: HeartPulse,
    },
    fire: {
      code: 2,
      title: t.types.fire.title,
      description: t.types.fire.description,
      icon: Flame,
    },
    security: {
      code: 3,
      title: t.types.security.title,
      description: t.types.security.description,
      icon: ShieldCheck,
    },
  };

  const alertCreated = Boolean(activeIncident);

  const startLocationSharing = () => {
    if (!navigator.geolocation) {
      setLocationError(t.toastBrowserNoGeo);
      toast.error(t.toastBrowserNoGeoShort);
      return;
    }

    setLocationError('');

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;

        setLocation({
          latitude,
          longitude,
          accuracy,
        });

        setLocationSharing(true);
        setLocationError('');
      },
      (error) => {
        setLocationSharing(false);

        if (error.code === 1) {
          setLocationError(t.toastPermDenied);
          toast.error(t.toastAllowPerm);
        } else if (error.code === 2) {
          setLocationError(t.toastCouldNotDetermine);
          toast.error(t.toastUnableDetermine);
        } else if (error.code === 3) {
          setLocationError(t.toastTimedOut);
          toast.error(t.toastTimedOut);
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 10000,
      }
    );
  };

  const stopLocationSharing = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    setLocationSharing(false);
    setLocationError('');

    toast(t.toastLocationOff, {
      icon: '📍',
    });
  };

  const toggleLocationSharing = () => {
    if (locationSharing) {
      stopLocationSharing();
    } else {
      startLocationSharing();
    }
  };

  const loadActiveIncident = useCallback(async () => {
    try {
      const current = await emergencyApi.getMyActive();
      if (current && current.id) {
        setActiveIncident(current);
      } else {
        setActiveIncident(null);
      }
    } catch {
      // تجاهل بهدوء لو مفيش بلاغ نشط
    }
  }, []);

  useEffect(() => {
    loadActiveIncident();
  }, [loadActiveIncident]);

  useEffect(() => {
    let isMounted = true;
    const connection = createEmergencyHubConnection();
    hubConnectionRef.current = connection;

    const handleIncidentUpdated = (updatedIncident) => {
      if (!isMounted || !updatedIncident) return;

      setActiveIncident((prev) => {
        if (!prev || prev.id !== updatedIncident.id) {
          return prev;
        }
        return updatedIncident;
      });

      const statusName =
        t.statuses[updatedIncident.status] || updatedIncident.status;

      toast(`${t.toastStatusPrefix} ${statusName}`, {
        icon: '🚨',
      });
    };

    connection.on('EmergencyIncidentCreated', handleIncidentUpdated);
    connection.on('EmergencyIncidentUpdated', handleIncidentUpdated);
    connection.on('EmergencyLocationUpdated', handleIncidentUpdated);

    connection
      .start()
      .then(() => {
        if (activeIncident?.id) {
          return connection.invoke('JoinIncidentGroup', activeIncident.id);
        }
        return null;
      })
      .catch(() => {});

    return () => {
      isMounted = false;
      connection.off('EmergencyIncidentCreated', handleIncidentUpdated);
      connection.off('EmergencyIncidentUpdated', handleIncidentUpdated);
      connection.off('EmergencyLocationUpdated', handleIncidentUpdated);
      connection.stop().catch(() => {});
    };
  }, [activeIncident?.id, t]);

  useEffect(() => {
    if (!activeIncident?.id || !locationSharing || !location) {
      return;
    }

    const now = Date.now();
    if (now - lastPingTimeRef.current < 14000) {
      return;
    }
    lastPingTimeRef.current = now;

    emergencyApi
      .updateLocation({
        incidentId: activeIncident.id,
        latitude: location.latitude,
        longitude: location.longitude,
        accuracyMeters: location.accuracy,
        locationLabel: activeIncident.locationLabel || null,
      })
      .then((updated) => {
        if (updated) {
          setActiveIncident(updated);
        }
      })
      .catch(() => {});
  }, [activeIncident?.id, activeIncident?.locationLabel, locationSharing, location]);

  const handleSOS = () => {
    if (!selectedType) {
      toast.error(t.toastSelectType);
      return;
    }

    if (!location) {
      toast.error(t.toastEnableLocation);
      return;
    }

    setShowConfirmation(true);
  };

  const handleSOSButtonClick = () => {
    if (alertCreated) {
      setShowCancelConfirmation(true);
      return;
    }

    handleSOS();
  };

  const handleCreateAlert = async () => {
    if (!location || !selectedType || isSubmitting) {
      if (!location) {
        toast.error(t.toastLocationRequired);
      }
      return;
    }

    const categoryCode = emergencyTypes[selectedType]?.code ?? 6;
    setIsSubmitting(true);

    try {
      const created = await emergencyApi.trigger({
        category: categoryCode,
        description: description.trim() || null,
        latitude: location.latitude,
        longitude: location.longitude,
        accuracyMeters: location.accuracy,
        locationLabel: `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`,
      });

      setActiveIncident(created);
      setDescription('');
      setShowConfirmation(false);
      lastPingTimeRef.current = Date.now();

      if (hubConnectionRef.current?.state === 'Connected') {
        await hubConnectionRef.current
          .invoke('JoinIncidentGroup', created.id)
          .catch(() => {});
      }

      toast.success(t.toastAlertSent);
    } catch (err) {
      toast.error(err?.message || t.toastCreateFailed);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelAlertCreation = () => {
    setShowConfirmation(false);
    toast(t.toastAlertCancelled, {
      icon: '✓',
    });
  };

  const handleCancelEmergency = async () => {
    if (!activeIncident?.id || isSubmitting) {
      setShowCancelConfirmation(false);
      return;
    }

    setIsSubmitting(true);
    try {
      await emergencyApi.updateStatus(activeIncident.id, {
        status: 5,
        message: 'Cancelled by reporter.',
        resolutionNotes: 'Cancelled from student SOS screen.',
      });

      setActiveIncident(null);
      setShowCancelConfirmation(false);
      toast.success(t.toastAlertClosed);
    } catch (err) {
      toast.error(err?.message || t.toastUpdateFailed);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeepEmergency = () => {
    setShowCancelConfirmation(false);
    toast(t.toastStillActive, {
      icon: '✓',
    });
  };

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const currentStatusLabel = activeIncident
    ? t.statuses[activeIncident.status] || activeIncident.status
    : null;

  return (
    <div className="emergency-page" dir={t.dir}>
      <Toaster
        position={isArabic ? 'top-left' : 'top-right'}
        toastOptions={{
          duration: 3000,
        }}
      />

      <div className="emergency-header">
        <div className="emergency-title">
          <ShieldCheck size={28} strokeWidth={1.8} />

          <div>
            <h1>{t.pageTitle}</h1>
            <p>{t.pageSubtitle}</p>
          </div>
        </div>
      </div>

      <div className="emergency-layout">
        <div className="emergency-main">
          <div className="sos-section">
            <button
              type="button"
              className={`sos-button ${alertCreated ? 'created' : ''}`}
              onClick={handleSOSButtonClick}
              disabled={isSubmitting}
            >
              <BellRing size={34} strokeWidth={1.8} />
              <span>{alertCreated ? t.sosActive : t.sosIdle}</span>
            </button>

            {alertCreated && (
              <div className="active-alert">
                <span className="active-alert-dot"></span>
                {t.activeAlertPrefix} {currentStatusLabel}
              </div>
            )}

            {activeIncident?.aiStructuredSummary && (
              <div className="ai-summary-banner">
                <strong>{t.aiSummaryLabel}:</strong>
                <span>{activeIncident.aiStructuredSummary}</span>
              </div>
            )}
          </div>

          <div className="emergency-types-card">
            <div className="emergency-card-header">
              <div>
                <h2>{t.whatTypeTitle}</h2>
                <p>{t.whatTypeSubtitle}</p>
              </div>

              <ChevronRight size={18} strokeWidth={1.8} />
            </div>

            <div className="emergency-types">
              {Object.entries(emergencyTypes).map(([type, emergency]) => {
                const Icon = emergency.icon;

                return (
                  <button
                    key={type}
                    type="button"
                    className={`emergency-type ${type} ${
                      selectedType === type ? 'selected' : ''
                    }`}
                    onClick={() => setSelectedType(type)}
                  >
                    <Icon size={27} strokeWidth={1.8} />
                    <strong>{emergency.title}</strong>
                    <span>{emergency.description}</span>
                  </button>
                );
              })}
            </div>

            <div className="emergency-note-box">
              <label htmlFor="emergency-description">
                {t.quickDetailsLabel}
              </label>
              <input
                id="emergency-description"
                type="text"
                maxLength={500}
                placeholder={t.quickDetailsPlaceholder}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          <div
            className={`location-sharing-card ${
              locationSharing ? 'enabled' : 'disabled'
            }`}
          >
            <div className="location-sharing-info">
              <MapPin size={25} strokeWidth={1.8} />

              <div>
                <strong>{t.locationTitle}</strong>
                <span>
                  {locationSharing
                    ? t.locationEnabledDesc
                    : t.locationDisabledDesc}
                </span>

                {location && locationSharing && (
                  <div className="location-coordinates">
                    <span>
                      {t.latLabel} {location.latitude.toFixed(6)}
                    </span>
                    <span>
                      {t.lngLabel} {location.longitude.toFixed(6)}
                    </span>
                    <span>
                      {t.accLabel} ±{Math.round(location.accuracy)}m
                    </span>
                  </div>
                )}

                {locationError && (
                  <span className="location-error">{locationError}</span>
                )}
              </div>
            </div>

            <button
              type="button"
              className={`location-toggle ${locationSharing ? 'active' : ''}`}
              onClick={toggleLocationSharing}
              aria-pressed={locationSharing}
            >
              <span className="toggle-track">
                <span className="toggle-thumb"></span>
              </span>

              <span>
                {locationSharing ? t.locationOn : t.locationOff}
              </span>
            </button>
          </div>
        </div>

        <div className="emergency-side">
          <div className="current-location-card">
            <div className="side-card-header">
              <span>{t.yourLocationCard}</span>
              <ChevronRight size={17} strokeWidth={1.8} />
            </div>

            <div className="location-map-wrapper">
              <EmergencyMap location={location} t={t} />
            </div>
          </div>

          <div className="contacts-card">
            <div className="side-card-header">
              <span>{t.emergencyContactsCard}</span>
              <ChevronRight size={17} strokeWidth={1.8} />
            </div>

            <div className="emergency-contact">
              <Phone size={19} strokeWidth={1.8} />
              <div>
                <strong>{t.campusSecurity}</strong>
                <span>+20 123 456 789</span>
              </div>
              <ChevronRight size={16} strokeWidth={1.8} />
            </div>

            <div className="emergency-contact">
              <Phone size={19} strokeWidth={1.8} />
              <div>
                <strong>{t.medicalCenter}</strong>
                <span>+20 123 456 780</span>
              </div>
              <ChevronRight size={16} strokeWidth={1.8} />
            </div>

            <div className="emergency-contact">
              <Phone size={19} strokeWidth={1.8} />
              <div>
                <strong>{t.universityHelpline}</strong>
                <span>+20 123 456 781</span>
              </div>
              <ChevronRight size={16} strokeWidth={1.8} />
            </div>
          </div>
        </div>
      </div>

      {showConfirmation && selectedType && (
        <div className="emergency-modal-overlay">
          <div className="emergency-modal" dir={t.dir}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setShowConfirmation(false)}
              aria-label={t.closeAria}
            >
              <X size={19} />
            </button>

            <div className="modal-icon">
              <BellRing size={30} strokeWidth={1.8} />
            </div>

            <h2>{t.confirmCreateTitle}</h2>
            <p>{t.confirmCreateDesc}</p>

            <div className="modal-emergency-type">
              <span>{t.modalEmergencyType}</span>
              <strong>{emergencyTypes[selectedType].title}</strong>
            </div>

            <div className="modal-location">
              <MapPin size={17} strokeWidth={1.8} />
              <div>
                <strong>{t.modalCurrentLocation}</strong>
                <span>
                  {location.latitude.toFixed(6)},{' '}
                  {location.longitude.toFixed(6)}
                </span>
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-alert"
                onClick={handleCancelAlertCreation}
                disabled={isSubmitting}
              >
                {t.cancelBtn}
              </button>

              <button
                type="button"
                className="create-alert"
                onClick={handleCreateAlert}
                disabled={isSubmitting}
              >
                {isSubmitting ? t.sendingBtn : t.createAlertBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {showCancelConfirmation && (
        <div className="emergency-modal-overlay">
          <div className="emergency-modal" dir={t.dir}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setShowCancelConfirmation(false)}
              aria-label={t.closeAria}
            >
              <X size={19} />
            </button>

            <div className="modal-icon cancel">
              <BellRing size={30} strokeWidth={1.8} />
            </div>

            <h2>{t.confirmCancelTitle}</h2>
            <p>{t.confirmCancelDesc}</p>

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-alert"
                onClick={handleKeepEmergency}
                disabled={isSubmitting}
              >
                {t.keepEmergencyBtn}
              </button>

              <button
                type="button"
                className="create-alert cancel-emergency"
                onClick={handleCancelEmergency}
                disabled={isSubmitting}
              >
                {isSubmitting ? t.updatingBtn : t.cancelEmergencyBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Emergency;
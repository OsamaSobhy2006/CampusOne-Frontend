import { useEffect, useRef, useState } from 'react';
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

    map.flyTo(
      [
        location.latitude,
        location.longitude,
      ],
      18,
      {
        animate: true,
        duration: 1.2,
      }
    );
  }, [location, map]);

  return null;
}

function LocateButton({ location }) {
  const map = useMap();

  const handleLocate = () => {
    if (!location) {
      return;
    }

    map.flyTo(
      [
        location.latitude,
        location.longitude,
      ],
      19,
      {
        animate: true,
        duration: 0.8,
      }
    );
  };

  return (
    <button
      type="button"
      className="map-locate-button"
      onClick={handleLocate}
      disabled={!location}
      aria-label="Center map on my location"
    >
      <LocateFixed
        size={18}
        strokeWidth={2}
      />
    </button>
  );
}

function EmergencyMap({ location }) {
  if (!location) {
    return (
      <div className="location-map-empty">
        <MapPin
          size={38}
          strokeWidth={1.6}
        />

        <strong>
          Location unavailable
        </strong>

        <span>
          Enable live location sharing to see
          your current position.
        </span>
      </div>
    );
  }

  const position = [
    location.latitude,
    location.longitude,
  ];

  const accuracy = Math.max(
    location.accuracy || 0,
    20
  );

  return (
    <MapContainer
      center={position}
      zoom={18}
      minZoom={3}
      maxZoom={20}
      scrollWheelZoom={true}
      doubleClickZoom={true}
      touchZoom={true}
      zoomControl={true}
      dragging={true}
      className="emergency-map"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors, &copy; <a href="https://carto.com/attribution/" target="_blank" rel="noreferrer">CARTO</a>'
        url={`https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=${import.meta.env.VITE_CARTO_KEY}`}
        maxZoom={20}
      />

      <RecenterMap
        location={location}
      />

      <LocateButton
        location={location}
      />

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

      <Marker
        position={position}
        icon={markerIcon}
      >
        <Popup>
          <div className="map-popup">
            <strong>
              Your Current Location
            </strong>

            <span>
              Latitude:{' '}
              {location.latitude.toFixed(6)}
            </span>

            <span>
              Longitude:{' '}
              {location.longitude.toFixed(6)}
            </span>

            <span>
              Accuracy: ±
              {Math.round(location.accuracy)}
              m
            </span>
          </div>
        </Popup>
      </Marker>
    </MapContainer>
  );
}

function Emergency() {
  const [selectedType, setSelectedType] =
    useState(null);

  const [showConfirmation, setShowConfirmation] =
    useState(false);

  const [
    showCancelConfirmation,
    setShowCancelConfirmation,
  ] = useState(false);

  const [alertCreated, setAlertCreated] =
    useState(false);

  const [locationSharing, setLocationSharing] =
    useState(false);

  const [location, setLocation] =
    useState(null);

  const [locationError, setLocationError] =
    useState('');

  const watchIdRef = useRef(null);

  const emergencyTypes = {
    medical: {
      title: 'Medical Emergency',
      description:
        'Health issue, injury, or feeling unwell',
      icon: HeartPulse,
    },
    fire: {
      title: 'Fire',
      description:
        'Fire, smoke, or fire alarm',
      icon: Flame,
    },
    security: {
      title: 'Security',
      description:
        'Suspicious activity, threat, or safety concern',
      icon: ShieldCheck,
    },
  };

  const startLocationSharing = () => {
    if (!navigator.geolocation) {
      setLocationError(
        'Geolocation is not supported by your browser.'
      );

      toast.error(
        'Your browser does not support location access.'
      );

      return;
    }

    setLocationError('');

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(
        watchIdRef.current
      );
    }

    watchIdRef.current =
      navigator.geolocation.watchPosition(
        (position) => {
          const {
            latitude,
            longitude,
            accuracy,
          } = position.coords;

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
            setLocationError(
              'Location permission was denied.'
            );

            toast.error(
              'Please allow location access from your browser.'
            );
          } else if (error.code === 2) {
            setLocationError(
              'Your location could not be determined.'
            );

            toast.error(
              'Unable to determine your location.'
            );
          } else if (error.code === 3) {
            setLocationError(
              'Location request timed out.'
            );

            toast.error(
              'Location request timed out.'
            );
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
      navigator.geolocation.clearWatch(
        watchIdRef.current
      );

      watchIdRef.current = null;
    }

    setLocationSharing(false);
    setLocationError('');

    toast(
      'Live location sharing turned off.',
      {
        icon: '📍',
      }
    );
  };

  const toggleLocationSharing = () => {
    if (locationSharing) {
      stopLocationSharing();
    } else {
      startLocationSharing();
    }
  };

  const handleSOS = () => {
    if (!selectedType) {
      toast.error(
        'Please select the type of emergency first.'
      );

      return;
    }

    if (!location) {
      toast.error(
        'Please enable location sharing first.'
      );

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

  const handleCreateAlert = () => {
    if (!location) {
      toast.error(
        'Your location is required to create an emergency alert.'
      );

      return;
    }

    setShowConfirmation(false);
    setAlertCreated(true);

    console.log('Dummy Emergency Alert:', {
      type: selectedType,
      latitude: location.latitude,
      longitude: location.longitude,
      accuracy: location.accuracy,
    });

    toast.success(
      'Emergency alert created successfully.'
    );

    setTimeout(() => {
      toast(
        'Finding the nearest available responder...',
        {
          icon: '📍',
        }
      );
    }, 800);
  };

  const handleCancelAlertCreation = () => {
    setShowConfirmation(false);

    toast(
      'Emergency alert cancelled.',
      {
        icon: '✓',
      }
    );
  };

  const handleCancelEmergency = () => {
    setAlertCreated(false);
    setShowCancelConfirmation(false);

    toast.success(
      'Emergency alert cancelled.'
    );
  };

  const handleKeepEmergency = () => {
    setShowCancelConfirmation(false);

    toast(
      'Emergency alert is still active.',
      {
        icon: '✓',
      }
    );
  };

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(
          watchIdRef.current
        );
      }
    };
  }, []);

  return (
    <div className="emergency-page">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
        }}
      />

      <div className="emergency-header">
        <div className="emergency-title">
          <ShieldCheck
            size={28}
            strokeWidth={1.8}
          />

          <div>
            <h1>
              Emergency SOS
            </h1>

            <p>
              We're here to help. Choose the type of
              emergency and get immediate assistance.
            </p>
          </div>
        </div>
      </div>

      <div className="emergency-layout">
        <div className="emergency-main">
          <div className="sos-section">
            <button
              type="button"
              className={`sos-button ${
                alertCreated
                  ? 'created'
                  : ''
              }`}
              onClick={
                handleSOSButtonClick
              }
            >
              <BellRing
                size={34}
                strokeWidth={1.8}
              />

              <span>
                {alertCreated
                  ? 'ACTIVE'
                  : 'SOS'}
              </span>
            </button>

            {alertCreated && (
              <div className="active-alert">
                <span className="active-alert-dot"></span>

                Emergency alert is active
              </div>
            )}
          </div>

          <div className="emergency-types-card">
            <div className="emergency-card-header">
              <div>
                <h2>
                  What type of emergency is it?
                </h2>

                <p>
                  Select the option that best
                  describes your situation.
                </p>
              </div>

              <ChevronRight
                size={18}
                strokeWidth={1.8}
              />
            </div>

            <div className="emergency-types">
              {Object.entries(
                emergencyTypes
              ).map(
                ([type, emergency]) => {
                  const Icon =
                    emergency.icon;

                  return (
                    <button
                      key={type}
                      type="button"
                      className={`emergency-type ${type} ${
                        selectedType === type
                          ? 'selected'
                          : ''
                      }`}
                      onClick={() =>
                        setSelectedType(type)
                      }
                    >
                      <Icon
                        size={27}
                        strokeWidth={1.8}
                      />

                      <strong>
                        {emergency.title}
                      </strong>

                      <span>
                        {emergency.description}
                      </span>
                    </button>
                  );
                }
              )}
            </div>
          </div>

          <div
            className={`location-sharing-card ${
              locationSharing
                ? 'enabled'
                : 'disabled'
            }`}
          >
            <div className="location-sharing-info">
              <MapPin
                size={25}
                strokeWidth={1.8}
              />

              <div>
                <strong>
                  Live Location Sharing
                </strong>

                <span>
                  {locationSharing
                    ? 'Your live location is being shared with the emergency team.'
                    : 'Your location is not being shared.'}
                </span>

                {location &&
                  locationSharing && (
                    <div className="location-coordinates">
                      <span>
                        Lat:{' '}
                        {location.latitude.toFixed(
                          6
                        )}
                      </span>

                      <span>
                        Lng:{' '}
                        {location.longitude.toFixed(
                          6
                        )}
                      </span>

                      <span>
                        Accuracy: ±
                        {Math.round(
                          location.accuracy
                        )}
                        m
                      </span>
                    </div>
                  )}

                {locationError && (
                  <span className="location-error">
                    {locationError}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              className={`location-toggle ${
                locationSharing
                  ? 'active'
                  : ''
              }`}
              onClick={
                toggleLocationSharing
              }
              aria-pressed={
                locationSharing
              }
            >
              <span className="toggle-track">
                <span className="toggle-thumb"></span>
              </span>

              <span>
                {locationSharing
                  ? 'Location sharing ON'
                  : 'Location sharing OFF'}
              </span>
            </button>
          </div>
        </div>

        <div className="emergency-side">
          <div className="current-location-card">
            <div className="side-card-header">
              <span>
                Your Current Location
              </span>

              <ChevronRight
                size={17}
                strokeWidth={1.8}
              />
            </div>

            <div className="location-map-wrapper">
              <EmergencyMap
                location={location}
              />
            </div>
          </div>

          <div className="contacts-card">
            <div className="side-card-header">
              <span>
                Emergency Contacts
              </span>

              <ChevronRight
                size={17}
                strokeWidth={1.8}
              />
            </div>

            <div className="emergency-contact">
              <Phone
                size={19}
                strokeWidth={1.8}
              />

              <div>
                <strong>
                  Campus Security
                </strong>

                <span>
                  +20 123 456 789
                </span>
              </div>

              <ChevronRight
                size={16}
                strokeWidth={1.8}
              />
            </div>

            <div className="emergency-contact">
              <Phone
                size={19}
                strokeWidth={1.8}
              />

              <div>
                <strong>
                  Medical Center
                </strong>

                <span>
                  +20 123 456 780
                </span>
              </div>

              <ChevronRight
                size={16}
                strokeWidth={1.8}
              />
            </div>

            <div className="emergency-contact">
              <Phone
                size={19}
                strokeWidth={1.8}
              />

              <div>
                <strong>
                  University Helpline
                </strong>

                <span>
                  +20 123 456 781
                </span>
              </div>

              <ChevronRight
                size={16}
                strokeWidth={1.8}
              />
            </div>
          </div>
        </div>
      </div>

      {showConfirmation &&
        selectedType && (
          <div className="emergency-modal-overlay">
            <div className="emergency-modal">
              <button
                type="button"
                className="modal-close"
                onClick={() =>
                  setShowConfirmation(
                    false
                  )
                }
                aria-label="Close"
              >
                <X size={19} />
              </button>

              <div className="modal-icon">
                <BellRing
                  size={30}
                  strokeWidth={1.8}
                />
              </div>

              <h2>
                Create Emergency Alert?
              </h2>

              <p>
                Your current location will be
                shared with the appropriate
                emergency responder.
              </p>

              <div className="modal-emergency-type">
                <span>
                  Emergency Type
                </span>

                <strong>
                  {
                    emergencyTypes[
                      selectedType
                    ].title
                  }
                </strong>
              </div>

              <div className="modal-location">
                <MapPin
                  size={17}
                  strokeWidth={1.8}
                />

                <div>
                  <strong>
                    Current Location
                  </strong>

                  <span>
                    {location.latitude.toFixed(
                      6
                    )}
                    ,{' '}
                    {location.longitude.toFixed(
                      6
                    )}
                  </span>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-alert"
                  onClick={
                    handleCancelAlertCreation
                  }
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="create-alert"
                  onClick={
                    handleCreateAlert
                  }
                >
                  Create Alert
                </button>
              </div>
            </div>
          </div>
        )}

      {showCancelConfirmation && (
        <div className="emergency-modal-overlay">
          <div className="emergency-modal">
            <button
              type="button"
              className="modal-close"
              onClick={() =>
                setShowCancelConfirmation(
                  false
                )
              }
              aria-label="Close"
            >
              <X size={19} />
            </button>

            <div className="modal-icon cancel">
              <BellRing
                size={30}
                strokeWidth={1.8}
              />
            </div>

            <h2>
              Cancel Emergency?
            </h2>

            <p>
              Are you sure you want to cancel
              the active emergency alert?
            </p>

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-alert"
                onClick={
                  handleKeepEmergency
                }
              >
                Keep Emergency
              </button>

              <button
                type="button"
                className="create-alert cancel-emergency"
                onClick={
                  handleCancelEmergency
                }
              >
                Cancel Emergency
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Emergency;
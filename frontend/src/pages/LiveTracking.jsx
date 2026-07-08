import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import InteractiveMap from '../components/Map/InteractiveMap';
import { Phone, MessageSquare, MapPin, Clock, Star, ChevronUp, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Real-world distance calculation using Haversine formula
const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c).toFixed(2);
};

const calculateETA = (distance) => {
  const avgSpeed = 25; // km/h average speed
  return Math.ceil((distance / avgSpeed) * 60); // in minutes
};

const LiveTracking = () => {
  const navigate = useNavigate();
  const { comboEnabled, currentDriver, currentOrder } = useStore();
  const [showDetails, setShowDetails] = useState(true);
  const [showCall, setShowCall] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  // Real geolocation state (fallbacks)
  const [userLocation, setUserLocation] = useState([28.6139, 77.2090]);
  const [driverLocation, setDriverLocation] = useState(currentDriver?.location ? [currentDriver.location.lat, currentDriver.location.lng] : [28.6139, 77.2090]);
  const [pickupLocation] = useState(currentOrder?.pickup ? [currentOrder.pickup.lat, currentOrder.pickup.lng] : [28.6139, 77.2090]);
  const [dropoffLocation] = useState(currentOrder?.dropoff ? [currentOrder.dropoff.lat, currentOrder.dropoff.lng] : [28.6250, 77.2100]);
  const [distance, setDistance] = useState('0.0');
  const [eta, setEta] = useState(0);
  const [locationError, setLocationError] = useState(null);

  const driver = currentDriver || { name: 'Driver', rating: 0, reviews: 0, vehicle: '—', photo: '👨‍🔧' };

  // Real geolocation - get user's current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation([latitude, longitude]);
          setLocationError(null);
        },
        (error) => {
          console.log('Geolocation error:', error.message);
          setLocationError('Using default location');
          // Use default location if geolocation fails
        },
        { 
          enableHighAccuracy: true, 
          timeout: 10000,
          maximumAge: 0 
        }
      );
    }
  }, []);

  // If store driver updates, reflect location
  useEffect(() => {
    if (currentDriver?.location) {
      setDriverLocation([currentDriver.location.lat, currentDriver.location.lng]);
    }
  }, [currentDriver]);

  // Calculate distance/ETA whenever driver or pickup changes
  useEffect(() => {
    const d = calculateDistance(driverLocation[0], driverLocation[1], pickupLocation[0], pickupLocation[1]);
    setDistance(d);
    setEta(calculateETA(Number(d)));
  }, [driverLocation, pickupLocation]);

  const routePath = [pickupLocation, [(driverLocation[0] + dropoffLocation[0]) / 2, (driverLocation[1] + dropoffLocation[1]) / 2], dropoffLocation];

  return (
    <div className="fixed inset-0 bg-white overflow-hidden">
      {/* Enhanced Leaflet Map with Real Geolocation */}
      <InteractiveMap 
        pickupLocation={pickupLocation}
        dropoffLocation={dropoffLocation}
        driverLocation={driverLocation}
        routePath={routePath}
        onDistanceUpdate={(data) => {
          setDistance(data.distance);
          setEta(data.eta);
        }}
      />

      {/* Geolocation Error Notice */}
      {locationError && (
        <motion.div
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          className="absolute top-20 left-4 right-4 bg-amber-50 border-l-4 border-amber-500 p-3 rounded-lg shadow-lg z-30 flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-900">{locationError}</p>
            <p className="text-xs text-amber-700">Enable location for better tracking</p>
          </div>
        </motion.div>
      )}

      {/* Action notifications */}
      {showCall && (
        <motion.div initial={{ y: -80 }} animate={{ y: 0 }} className="absolute top-20 left-4 right-4 bg-blue-50 border-l-4 border-blue-400 p-3 rounded-lg shadow-lg z-30 flex items-start gap-3">
          <Phone className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-blue-900">Calling driver...</p>
            <p className="text-xs text-blue-700">Connecting — this is a demo action.</p>
          </div>
        </motion.div>
      )}
      {showMessage && (
        <motion.div initial={{ y: -80 }} animate={{ y: 0 }} className="absolute top-20 left-4 right-4 bg-emerald-50 border-l-4 border-emerald-400 p-3 rounded-lg shadow-lg z-30 flex items-start gap-3">
          <MessageSquare className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-emerald-900">Message sent</p>
            <p className="text-xs text-emerald-700">Driver has been notified (demo).</p>
          </div>
        </motion.div>
      )}
      {showHelp && (
        <motion.div initial={{ y: -80 }} animate={{ y: 0 }} className="absolute top-20 left-4 right-4 bg-amber-50 border-l-4 border-amber-400 p-3 rounded-lg shadow-lg z-30 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-900">Help requested</p>
            <p className="text-xs text-amber-700">Support has been alerted (demo).</p>
          </div>
        </motion.div>
      )}

      {/* Top Info Bar */}
      <motion.div 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="absolute top-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-b border-slate-200 z-40"
      >
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-600 font-medium">Driver Arriving in</p>
            <p className="text-3xl font-bold text-transparent bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text">
              {Math.ceil(eta)} min
            </p>
          </div>
          <motion.button 
            whileHover={{ scale: 1.05 }}
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-slate-100 rounded-lg transition"
          >
            <span className="text-2xl">✕</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Bottom Sheet - Driver Details & Progress */}
      <AnimatePresence>
        {showDetails && (
          <motion.div
            initial={{ y: 500 }}
            animate={{ y: 0 }}
            exit={{ y: 500 }}
            className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl z-50 max-h-[70vh] overflow-y-auto"
          >
            {/* Drag Handle */}
            <div className="flex justify-center py-3">
              <motion.button
                onClick={() => setShowDetails(false)}
                className="p-2 hover:bg-slate-100 rounded-lg transition"
              >
                <ChevronUp className="w-6 h-6 text-slate-400" />
              </motion.button>
            </div>

            {/* Driver Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="px-6 pb-6"
            >
              <div className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-3xl p-6 border border-slate-200 mb-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex gap-4">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-2xl shadow-lg">
                      {driver.photo}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-lg">{driver.name}</h3>
                      <p className="text-sm text-slate-600">{driver.vehicle}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <span className="text-yellow-500">★</span>
                        <span className="font-semibold text-slate-900">{driver.rating}</span>
                        <span className="text-xs text-slate-600">({driver.reviews} reviews)</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        setShowCall(true);
                        setTimeout(() => setShowCall(false), 3000);
                      }}
                      className="p-3 bg-blue-100 hover:bg-blue-200 rounded-full transition"
                    >
                      <Phone className="w-5 h-5 text-blue-600" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        setShowMessage(true);
                        setTimeout(() => setShowMessage(false), 3000);
                      }}
                      className="p-3 bg-emerald-100 hover:bg-emerald-200 rounded-full transition"
                    >
                      <MessageSquare className="w-5 h-5 text-emerald-600" />
                    </motion.button>
                  </div>
                </div>
              </div>

              {/* Trip Progress */}
              <div className="mb-6">
                <h3 className="font-bold text-slate-900 mb-4">Trip Progress</h3>
                <div className="space-y-4">
                  {(currentOrder?.timeline || []).map((item, idx) => (
                    <motion.div key={idx} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.06 }} className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold ${item.status === 'active' ? 'bg-gradient-to-br from-blue-400 to-blue-600 text-white animate-pulse' : item.status === 'completed' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                        {item.icon || (item.label?.toLowerCase().includes('pickup') ? '🔄' : '📍')}
                      </div>
                      <div className="flex-1">
                        <p className={`font-semibold ${item.status === 'active' ? 'text-slate-900' : 'text-slate-600'}`}>{item.label}</p>
                        {item.status === 'active' && <p className="text-xs text-blue-600 mt-1">Currently happening...</p>}
                      </div>
                      {item.status === 'completed' && <span className="text-emerald-600 font-bold">✓</span>}
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Live Stats */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-blue-50 rounded-2xl p-4 border border-blue-200">
                  <p className="text-xs text-slate-600 mb-1">Distance to Pickup</p>
                  <p className="text-2xl font-bold text-slate-900">{distance} km</p>
                </div>
                <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-200">
                  <p className="text-xs text-slate-600 mb-1">Est. Trip Time</p>
                  <p className="text-2xl font-bold text-slate-900">{eta} min</p>
                </div>
              </div>

              {/* Safety Features */}
              <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 flex items-start gap-3 mb-6">
                <span className="text-xl">🚨</span>
                <div>
                  <p className="font-semibold text-amber-900 text-sm">Emergency Assistance</p>
                  <p className="text-xs text-amber-700 mt-1">Your ride is being tracked for safety</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => { setShowHelp(true); setTimeout(() => setShowHelp(false), 3000); }}
                  className="flex-1 py-4 rounded-2xl border-2 border-slate-300 text-slate-700 font-semibold hover:border-slate-400 transition"
                >
                  Need Help?
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/handoff')}
                  className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-emerald-600 text-white font-semibold shadow-lg hover:shadow-xl transition"
                >
                  View QR
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapsed Tab */}
      {!showDetails && (
        <motion.button
          initial={{ y: 200 }}
          animate={{ y: 0 }}
          onClick={() => setShowDetails(true)}
          className="absolute bottom-6 left-6 right-6 bg-white rounded-2xl shadow-lg p-4 flex items-center justify-between border border-slate-200 z-40"
        >
          <div className="text-left">
            <p className="text-sm text-slate-600">Driver arriving in</p>
            <p className="text-xl font-bold text-slate-900">{Math.ceil(eta)} min</p>
          </div>
          <ChevronUp className="w-5 h-5 text-slate-600" />
        </motion.button>
      )}
    </div>
  );
};

export default LiveTracking;

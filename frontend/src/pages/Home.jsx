import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bike, Car, Database, Leaf, LogOut, MapPin, Navigation, Search, Sparkles, Star, Utensils } from 'lucide-react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import { motion } from 'framer-motion';
import ThemeToggle from '../components/ThemeToggle';
import { api } from '../lib/api';
import { useStore } from '../store/useStore';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const MapUpdater = ({ pickup, dropoff }) => {
  const map = useMap();
  useEffect(() => {
    if (pickup && dropoff) {
      map.fitBounds(L.latLngBounds([[pickup.lat, pickup.lng], [dropoff.lat, dropoff.lng]]), { padding: [80, 80] });
    }
  }, [pickup, dropoff, map]);
  return null;
};

const Home = () => {
  const navigate = useNavigate();
  const {
    user,
    logout,
    comboEnabled,
    setComboEnabled,
    pickup,
    dropoff,
    setRouteDetails,
    savingsTracker,
    restaurants,
    setRestaurants,
    selectedRestaurant,
    setSelectedRestaurant,
    setCurrentBooking,
  } = useStore();
  const [destination, setDestination] = useState(dropoff?.address || 'India Gate');
  const [health, setHealth] = useState(null);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    Promise.all([api('/restaurants'), api('/health')])
      .then(([restaurantData, healthData]) => {
        setRestaurants(restaurantData);
        setSelectedRestaurant(restaurantData[0]);
        setHealth(healthData);
      })
      .catch((err) => setError(err.message));
  }, [setRestaurants, setSelectedRestaurant]);

  const routeDropoff = useMemo(() => dropoff || { lat: 28.625, lng: 77.21, address: destination }, [dropoff, destination]);
  const fare = savingsTracker.totalFare || 150;

  const handleSearch = () => {
    const offset = Math.min(destination.length, 18) * 0.0007;
    const nextDropoff = { lat: 28.621 + offset, lng: 77.206 + offset / 2, address: destination || 'India Gate' };
    setRouteDetails({
      pickup,
      dropoff: nextDropoff,
      savingsTracker: {
        baseFare: 150,
        deliveryFee: comboEnabled ? 40 : 0,
        comboDiscount: comboEnabled ? 25 : 0,
        ecoPoints: comboEnabled ? 50 : 0,
        totalFare: comboEnabled ? 165 : 150,
      },
    });
  };

  const handleBook = async () => {
    setBooking(true);
    setError('');
    try {
      const data = await api('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          userId: user?._id,
          type: comboEnabled ? 'combo' : 'ride',
          pickup,
          dropoff: routeDropoff,
          restaurantId: comboEnabled ? selectedRestaurant?._id : null,
          transaction: {
            baseFare: 150,
            deliveryFee: comboEnabled ? 40 : 0,
            comboDiscount: comboEnabled ? 25 : 0,
            totalFare: fare,
            ecoPointsEarned: comboEnabled ? 50 : 0,
          },
        }),
      });
      setCurrentBooking(data);
      navigate('/payment');
    } catch (err) {
      setError(err.message);
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950 transition-colors dark:bg-slate-950 dark:text-white">
      <div className="grid min-h-screen lg:grid-cols-[460px_1fr]">
        <aside className="relative z-10 flex flex-col border-r border-slate-200 bg-white/95 shadow-2xl backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
          <header className="border-b border-slate-200 p-5 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-600 text-white"><Navigation className="h-5 w-5" /></span>
                  <div>
                    <h1 className="text-xl font-black">Routesync</h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Hi, {user?.name || 'Rider'}</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <ThemeToggle />
                <button onClick={() => { logout(); navigate('/login'); }} className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800" title="Logout"><LogOut className="h-5 w-5" /></button>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-2xl bg-slate-100 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <Database className="h-4 w-4 text-cyan-600" />
              API: {health?.database || 'connecting'} on port {health?.port || 5000}
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-5">
            {error && <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">{error}</div>}

            <section className="rounded-[24px] bg-slate-950 p-5 text-white shadow-xl dark:bg-cyan-500 dark:text-slate-950">
              <p className="mb-3 flex items-center gap-2 text-sm font-bold"><Sparkles className="h-4 w-4" /> Smart route planner</p>
              <div className="relative">
                <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400 dark:text-slate-700" />
                <input value={destination} onChange={(event) => setDestination(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && handleSearch()} className="w-full rounded-2xl border border-white/10 bg-white py-3 pl-12 pr-4 text-slate-950 outline-none" placeholder="Where to?" />
              </div>
              <button onClick={handleSearch} className="mt-3 w-full rounded-2xl bg-cyan-400 px-4 py-3 font-black text-slate-950 transition hover:scale-[1.01] dark:bg-slate-950 dark:text-white">Build route</button>
            </section>

            <section className="mt-5 grid grid-cols-3 gap-3">
              {[
                { label: 'Ride', icon: Car },
                { label: 'Food', icon: Utensils },
                { label: 'Combo', icon: Bike },
              ].map((item) => (
                <button key={item.label} onClick={() => setComboEnabled(item.label === 'Combo')} className={`rounded-2xl border p-4 text-left transition hover:-translate-y-1 ${item.label === 'Combo' && comboEnabled ? 'border-cyan-500 bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-200' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}`}>
                  <item.icon className="mb-3 h-5 w-5" />
                  <span className="text-sm font-bold">{item.label}</span>
                </button>
              ))}
            </section>

            <section className="mt-5 rounded-[24px] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-black">Smart combo</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Ride + food route in one booking</p>
                </div>
                <button onClick={() => setComboEnabled(!comboEnabled)} className={`relative h-8 w-14 rounded-full transition ${comboEnabled ? 'bg-cyan-500' : 'bg-slate-300 dark:bg-slate-700'}`}>
                  <span className={`absolute top-1 h-6 w-6 rounded-full bg-white transition ${comboEnabled ? 'left-7' : 'left-1'}`} />
                </button>
              </div>
              {comboEnabled && (
                <div className="space-y-3">
                  {restaurants.map((restaurant) => (
                    <button key={restaurant._id} onClick={() => setSelectedRestaurant(restaurant)} className={`flex w-full gap-3 rounded-2xl border p-3 text-left transition hover:border-cyan-400 ${selectedRestaurant?._id === restaurant._id ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-950/40' : 'border-slate-200 dark:border-slate-800'}`}>
                      <img src={restaurant.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80'} alt="" className="h-16 w-16 rounded-2xl object-cover" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold">{restaurant.name}</span>
                        <span className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400"><Star className="h-3 w-3 fill-yellow-400 text-yellow-400" /> {restaurant.rating} · {restaurant.prepTimeMinutes} min · {restaurant.cuisine}</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className="mt-5 rounded-[24px] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-4 font-black">Fare summary</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span>Ride fare</span><strong>₹{savingsTracker.baseFare}</strong></div>
                {comboEnabled && <div className="flex justify-between"><span>Delivery fee</span><strong>₹{savingsTracker.deliveryFee}</strong></div>}
                {comboEnabled && <div className="flex justify-between text-emerald-600 dark:text-emerald-300"><span className="flex items-center gap-1"><Leaf className="h-4 w-4" /> Combo discount</span><strong>-₹{savingsTracker.comboDiscount}</strong></div>}
                <div className="border-t border-slate-200 pt-3 text-lg dark:border-slate-800"><div className="flex justify-between"><span className="font-black">Total</span><strong>₹{fare}</strong></div></div>
              </div>
              <button onClick={handleBook} disabled={booking} className="mt-5 w-full rounded-2xl bg-cyan-600 px-5 py-4 font-black text-white shadow-lg transition hover:scale-[1.01] disabled:opacity-60">
                {booking ? 'Booking...' : 'Confirm booking'}
              </button>
              <button onClick={() => navigate('/driver')} className="mt-3 w-full rounded-2xl border border-slate-200 px-5 py-3 font-bold transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">Open driver hub</button>
            </section>
          </main>
        </aside>

        <section className="relative min-h-[520px] bg-slate-200 dark:bg-slate-900">
          <MapContainer center={[pickup.lat, pickup.lng]} zoom={13} zoomControl={false} className="h-full min-h-screen w-full">
            <TileLayer attribution="OpenStreetMap" url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />
            <Marker position={[pickup.lat, pickup.lng]}><Popup>Pickup: {pickup.address}</Popup></Marker>
            <Marker position={[routeDropoff.lat, routeDropoff.lng]}><Popup>Dropoff: {routeDropoff.address}</Popup></Marker>
            {comboEnabled && selectedRestaurant && <Marker position={[selectedRestaurant.location.lat, selectedRestaurant.location.lng]}><Popup>{selectedRestaurant.name}</Popup></Marker>}
            <MapUpdater pickup={pickup} dropoff={routeDropoff} />
          </MapContainer>
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="absolute bottom-5 left-5 right-5 rounded-[24px] border border-white/70 bg-white/90 p-4 shadow-2xl backdrop-blur dark:border-slate-700 dark:bg-slate-950/90 md:left-auto md:w-[380px]">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-100 text-cyan-700 dark:bg-cyan-500 dark:text-slate-950"><MapPin /></span>
              <div>
                <p className="font-black">Optimized route ready</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{pickup.address} to {routeDropoff.address}{comboEnabled && selectedRestaurant ? ` via ${selectedRestaurant.name}` : ''}</p>
              </div>
            </div>
          </motion.div>
        </section>
      </div>
    </div>
  );
};

export default Home;

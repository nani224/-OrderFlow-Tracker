import React, { useState, useEffect } from 'react';
import { MapPin, Package, User, CheckCircle, TrendingUp, Wallet, Clock, Zap, AlertCircle } from 'lucide-react';
import { MapContainer, TileLayer, Marker, CircleMarker } from 'react-leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { api } from '../lib/api';

const DriverDashboard = () => {
    const navigate = useNavigate();
    const { user, currentDriver: storeDriver } = useStore();
    const [dualMode, setDualMode] = useState(false);
    const [isActive, setIsActive] = useState(false);
    const [stepIndex, setStepIndex] = useState(0);
    const [driver, setDriver] = useState(storeDriver || null);
    const [earnings, setEarnings] = useState(driver?.earningsToday || 0);
    const [trips, setTrips] = useState(driver?.tripsToday || 0);
    const [restaurants, setRestaurants] = useState([]);

    const queue = driver?.currentQueue?.map((q, idx) => ({ title: q.title || q.type?.replace('_', ' '), icon: q.icon || (q.type?.includes('food') ? '🍽️' : '👤'), status: q.status || (idx === stepIndex ? 'current' : 'pending') }))
        || (dualMode ? [
        { title: 'Food Pickup', icon: '🍽️', status: stepIndex > 0 ? 'completed' : 'current' },
        { title: 'Rider Pickup', icon: '👤', status: stepIndex > 1 ? 'completed' : stepIndex === 1 ? 'current' : 'pending' },
        { title: 'Rider Drop', icon: '🏁', status: stepIndex > 2 ? 'completed' : stepIndex === 2 ? 'current' : 'pending' },
        { title: 'Food Drop', icon: '📦', status: stepIndex > 3 ? 'completed' : stepIndex === 3 ? 'current' : 'pending' }
    ] : [
        { title: 'Rider Pickup', icon: '👤', status: stepIndex > 0 ? 'completed' : 'current' },
        { title: 'Rider Drop', icon: '🏁', status: stepIndex > 1 ? 'completed' : stepIndex === 1 ? 'current' : 'pending' }
    ]);

    const heatmapData = restaurants.length ? restaurants.slice(0,4).map((r, idx) => ({ zone: r.name, demand: Math.round((r.rating || 3) * 20), color: ['from-red-500 to-orange-500','from-orange-500 to-yellow-500','from-yellow-500 to-green-500','from-green-500 to-blue-500'][idx] || 'from-slate-500 to-slate-600', earnings: `₹${Math.round((r.rating || 3) * 90)}/hr` })) : [
        { zone: 'Downtown (demo)', demand: 95, color: 'from-red-500 to-orange-500', earnings: '₹450/hr' },
        { zone: 'IT Park (demo)', demand: 78, color: 'from-orange-500 to-yellow-500', earnings: '₹380/hr' },
        { zone: 'Mall District (demo)', demand: 62, color: 'from-yellow-500 to-green-500', earnings: '₹320/hr' },
        { zone: 'Residential (demo)', demand: 38, color: 'from-green-500 to-blue-500', earnings: '₹220/hr' },
    ];

    const handleCompleteStep = async () => {
        if (!driver) return;
        if (stepIndex < queue.length - 1) {
            try {
                // mark current step as completed on backend
                const updated = await api(`/driver-status/${driver._id}`, {
                    method: 'PATCH',
                    body: JSON.stringify({ stepIndex }),
                });
                setDriver(updated);
                setStepIndex(prev => prev + 1);
                setEarnings(updated.earningsToday || earnings + (dualMode ? 180 : 90));
                setTrips(updated.tripsToday || trips + 1);
            } catch (err) {
                console.error('Failed to update driver status', err);
            }
        }
    };

    useEffect(() => {
        // fetch dashboard data
        let mounted = true;
        api('/dashboard').then((data) => {
            if (!mounted) return;
            setRestaurants(data.restaurants || []);
            // pick driver: storeDriver > first from api
            const pick = storeDriver || (data.drivers && data.drivers[0]) || null;
            setDriver(pick);
            setEarnings(pick?.earningsToday || 0);
            setTrips(pick?.tripsToday || 0);
        }).catch((e) => console.warn('dashboard fetch', e.message));
        return () => { mounted = false; };
    }, [storeDriver]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
            {/* Header */}
            <div className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-sm border-b border-slate-700/50 shadow-lg">
                <div className="max-w-4xl mx-auto px-6 py-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h1 className="text-3xl font-bold text-white">Driver Hub</h1>
                            <p className="text-slate-400 text-sm mt-1">Welcome back, Rajesh! 👋</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/')}
                                className="p-2 hover:bg-slate-700 rounded-lg transition"
                            >
                                <span className="text-2xl">⟲</span>
                            </motion.button>
                        </div>
                    </div>

                    {/* Mode Toggle */}
                    <div className="flex items-center justify-between bg-slate-800 rounded-2xl p-4 border border-slate-700">
                        <div>
                            <p className="text-sm text-slate-400 font-medium">Operating Mode</p>
                            <div className="mt-2 flex gap-2">
                                {[
                                    { mode: 'ride', label: '🚗 Ride Only', selected: !dualMode && isActive },
                                    { mode: 'dual', label: '🔄 Dual Mode', selected: dualMode && isActive },
                                ].map((item) => (
                                    <motion.button
                                        key={item.mode}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => {
                                            setDualMode(item.mode === 'dual');
                                            setIsActive(true);
                                        }}
                                        className={`px-4 py-2 rounded-lg font-semibold transition text-sm ${
                                            item.selected
                                                ? 'bg-gradient-to-r from-blue-600 to-emerald-600 text-white shadow-lg'
                                                : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                                        }`}
                                    >
                                        {item.label}
                                    </motion.button>
                                ))}
                            </div>
                        </div>

                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setIsActive(!isActive)}
                            className={`relative inline-flex h-10 w-20 items-center rounded-full transition-all duration-300 shadow-lg ${
                                isActive ? 'bg-gradient-to-r from-emerald-500 to-green-600' : 'bg-slate-700'
                            }`}
                        >
                            <motion.span
                                layout
                                className={`inline-block h-8 w-8 transform rounded-full bg-white transition-transform ${
                                    isActive ? 'translate-x-10' : 'translate-x-1'
                                }`}
                            />
                        </motion.button>
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-6 py-8">
                {isActive ? (
                    <>
                        {/* Active Trip View */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                            {/* Task List */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="lg:col-span-1 bg-slate-800 rounded-3xl p-6 border border-slate-700 shadow-xl"
                            >
                                <h2 className="text-lg font-bold text-white mb-6">Current Trip</h2>
                                
                                <div className="space-y-4 relative">
                                    <div className="absolute left-5 top-8 bottom-8 w-0.5 bg-gradient-to-b from-blue-500 to-emerald-500" />
                                    
                                    {queue.map((step, idx) => (
                                        <motion.div
                                            key={idx}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: idx * 0.1 }}
                                            className="relative flex items-start gap-4"
                                        >
                                            <div className={`w-12 h-12 rounded-full flex items-center justify-center relative z-10 text-lg font-bold flex-shrink-0 ${
                                                step.status === 'completed' 
                                                    ? 'bg-emerald-500/20 text-emerald-400 border-2 border-emerald-500' 
                                                    : step.status === 'current' 
                                                    ? 'bg-gradient-to-br from-blue-500 to-cyan-500 text-white ring-4 ring-blue-500/30 animate-pulse' 
                                                    : 'bg-slate-700 text-slate-500 border-2 border-slate-600'
                                            }`}>
                                                {step.icon}
                                            </div>
                                            <div className="flex-1 pt-2">
                                                <h3 className={`font-semibold transition ${
                                                    step.status === 'completed' 
                                                        ? 'text-emerald-400 line-through' 
                                                        : step.status === 'current' 
                                                        ? 'text-white' 
                                                        : 'text-slate-500'
                                                }`}>
                                                    {step.title}
                                                </h3>
                                                {step.status === 'current' && (
                                                    <motion.button
                                                        whileTap={{ scale: 0.95 }}
                                                        onClick={handleCompleteStep}
                                                        className="mt-3 text-sm bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white px-3 py-1.5 rounded-lg transition-all font-medium shadow-lg"
                                                    >
                                                        ✓ Mark Done
                                                    </motion.button>
                                                )}
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>

                                {/* Trip Stats */}
                                <div className="mt-8 pt-6 border-t border-slate-700 space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-400 text-sm">Passenger ETA</span>
                                        <span className="font-mono text-lg font-bold text-blue-400">4:20</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-400 text-sm">Earned This Trip</span>
                                        <span className="font-mono text-lg font-bold text-emerald-400">₹{dualMode ? '250' : '150'}</span>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Quick Stats */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="lg:col-span-2 grid grid-cols-2 gap-4"
                            >
                                {[
                                    { icon: Wallet, label: 'Today\'s Earnings', value: '₹' + earnings, color: 'from-emerald-600 to-green-600' },
                                    { icon: TrendingUp, label: 'Trips Completed', value: trips, color: 'from-blue-600 to-cyan-600' },
                                    { icon: Clock, label: 'Active Time', value: '4h 23m', color: 'from-purple-600 to-pink-600' },
                                    { icon: Zap, label: 'Efficiency Score', value: '94%', color: 'from-orange-600 to-red-600' },
                                ].map((stat, idx) => (
                                    <motion.div
                                        key={idx}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: 0.2 + idx * 0.05 }}
                                        className={`bg-gradient-to-br ${stat.color} rounded-2xl p-5 shadow-lg border border-slate-700 hover:border-slate-600 transition cursor-pointer`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-white/70 text-sm font-medium">{stat.label}</p>
                                                <p className="text-white font-bold text-xl mt-2">{stat.value}</p>
                                            </div>
                                            <stat.icon className="w-8 h-8 text-white/40" />
                                        </div>
                                    </motion.div>
                                ))}
                            </motion.div>
                        </div>

                        {/* Earnings Heatmap */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-slate-800 rounded-3xl p-6 mb-8 border border-slate-700 shadow-xl"
                        >
                            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                                <span>🔥 Demand Heatmap</span>
                                <span className="text-xs bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full font-medium">Live</span>
                            </h3>

                            <div className="space-y-4">
                                {heatmapData.map((zone, idx) => (
                                    <motion.div
                                        key={idx}
                                        whileHover={{ scale: 1.02, x: 4 }}
                                        className="group cursor-pointer"
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-3">
                                                <span className="text-2xl">{['🏙️', '🏢', '🛍️', '🏘️'][idx]}</span>
                                                <div>
                                                    <p className="font-semibold text-white">{zone.zone}</p>
                                                    <p className="text-sm text-slate-400">Estimated {zone.earnings}</p>
                                                </div>
                                            </div>
                                            <p className="text-2xl font-bold text-white">{zone.demand}%</p>
                                        </div>
                                        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${zone.demand}%` }}
                                                transition={{ duration: 0.8, ease: 'easeOut' }}
                                                className={`h-full bg-gradient-to-r ${zone.color} rounded-full group-hover:shadow-lg transition`}
                                            />
                                        </div>
                                    </motion.div>
                                ))}
                            </div>

                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.5 }}
                                className="mt-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-2xl flex items-start gap-3"
                            >
                                <Zap className="w-5 h-5 text-blue-400 mt-0.5" />
                                <div>
                                    <p className="font-semibold text-blue-300 text-sm">Pro Tip</p>
                                    <p className="text-xs text-blue-300/70 mt-1">Head to Downtown for peak demand! Dual-mode trips earn 2x more.</p>
                                </div>
                            </motion.div>
                        </motion.div>

                        {/* Performance Summary */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-slate-800 rounded-3xl p-6 border border-slate-700 shadow-xl"
                        >
                            <h3 className="text-lg font-bold text-white mb-4">Today's Summary</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-slate-700/50 rounded-xl p-4">
                                    <p className="text-slate-400 text-sm mb-1">Avg Rating</p>
                                    <p className="text-2xl font-bold text-yellow-400">4.9 ★</p>
                                </div>
                                <div className="bg-slate-700/50 rounded-xl p-4">
                                    <p className="text-slate-400 text-sm mb-1">Acceptance Rate</p>
                                    <p className="text-2xl font-bold text-emerald-400">96%</p>
                                </div>
                                <div className="bg-slate-700/50 rounded-xl p-4">
                                    <p className="text-slate-400 text-sm mb-1">On-Time Deliveries</p>
                                    <p className="text-2xl font-bold text-blue-400">11/11</p>
                                </div>
                                <div className="bg-slate-700/50 rounded-xl p-4">
                                    <p className="text-slate-400 text-sm mb-1">Bonus Earned</p>
                                    <p className="text-2xl font-bold text-purple-400">₹150</p>
                                </div>
                            </div>
                        </motion.div>
                    </>
                ) : (
                    /* Offline State */
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center justify-center min-h-[60vh]"
                    >
                        <div className="text-7xl mb-6">😴</div>
                        <h2 className="text-3xl font-bold text-white mb-2 text-center">You're Offline</h2>
                        <p className="text-slate-400 text-center mb-8 max-w-sm">Go online to start receiving ride and delivery requests!</p>

                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setIsActive(true)}
                            className="bg-gradient-to-r from-emerald-500 to-green-600 text-white font-bold py-4 px-8 rounded-2xl shadow-lg hover:shadow-xl transition text-lg"
                        >
                            Go Online Now 🚀
                        </motion.button>

                        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-2xl">
                            {[
                                { icon: '📈', title: 'Earn More', desc: 'Dual-mode trips pay 2x' },
                                { icon: '🎯', title: 'Smart Routes', desc: 'AI-optimized routing' },
                                { icon: '🏆', title: 'Bonuses', desc: 'Earn completion bonuses' },
                            ].map((item, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="bg-slate-800 rounded-2xl p-5 border border-slate-700 text-center"
                                >
                                    <p className="text-4xl mb-2">{item.icon}</p>
                                    <p className="font-bold text-white">{item.title}</p>
                                    <p className="text-xs text-slate-400 mt-1">{item.desc}</p>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default DriverDashboard;

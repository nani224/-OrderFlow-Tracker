import React, { useEffect, useState } from 'react';
import QRCode from 'react-qr-code';
import { ArrowLeft, Lock, Radio, ShieldCheck, Unlock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import ThemeToggle from '../components/ThemeToggle';
import { useStore } from '../store/useStore';

const Handoff = () => {
  const { currentOrder, selectedRestaurant, currentDriver } = useStore();
  const navigate = useNavigate();
  const [driverDistance, setDriverDistance] = useState(45);
  const unlocked = driverDistance === 0;
  const qrValue = currentOrder?.qrCodeString || 'ROUTESYNC-DEMO-HANDOFF';

  // Haversine distance (meters)
  const haversineMeters = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c * 1000);
  };

  useEffect(() => {
    let mounted = true;
    const updateDistance = () => {
      const locker = currentOrder?.dropoff || selectedRestaurant?.location || { lat: 28.625, lng: 77.21 };
      const driverLoc = currentDriver?.location || null;
      if (driverLoc) {
        const m = haversineMeters(driverLoc.lat, driverLoc.lng, locker.lat, locker.lng);
        if (mounted) setDriverDistance(m);
      }
    };
    updateDistance();
    const iv = setInterval(updateDistance, 2000);
    return () => { mounted = false; clearInterval(iv); };
  }, [currentDriver, currentOrder, selectedRestaurant]);

  return (
    <div className="min-h-screen bg-slate-100 pb-20 text-slate-950 transition-colors dark:bg-slate-950 dark:text-white">
      <div className="sticky top-0 z-40 border-b border-slate-200 bg-white/85 backdrop-blur dark:border-slate-800 dark:bg-slate-900/85">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="rounded-full p-2 transition hover:bg-slate-100 dark:hover:bg-slate-800"><ArrowLeft className="h-5 w-5" /></button>
            <div>
              <h1 className="text-xl font-black">Smart Locker Handoff</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">Secure QR delivery flow</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </div>

      <main className="mx-auto max-w-2xl px-4 py-8">
        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className={`rounded-[28px] border p-6 shadow-xl ${unlocked ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30' : 'border-cyan-300 bg-cyan-50 dark:border-cyan-900 dark:bg-cyan-950/30'}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-slate-500 dark:text-slate-400">Locker status</p>
              <div className="mt-2 flex items-center gap-2">
                {unlocked ? <Unlock className="h-7 w-7 text-emerald-600" /> : <Lock className="h-7 w-7 text-cyan-600" />}
                <span className="text-3xl font-black">{unlocked ? 'Unlocked' : 'Locked'}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-500 dark:text-slate-400">Driver distance</p>
              <p className="text-4xl font-black text-cyan-600 dark:text-cyan-300">{driverDistance}m</p>
            </div>
          </div>
          <div className="mt-5 flex items-center gap-2 rounded-2xl bg-white/70 p-3 text-sm text-emerald-700 dark:bg-slate-900/60 dark:text-emerald-300">
            <Radio className="h-4 w-4 animate-pulse" /> Auto-unlock triggers when the driver reaches the locker.
          </div>
        </motion.section>

        <section className="mt-6 rounded-[28px] border border-slate-200 bg-white p-6 text-center shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-black">Access QR</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Driver scans this code to complete food handoff.</p>
          <div className="my-6 inline-block rounded-3xl border border-slate-200 bg-white p-6 shadow-inner">
            <QRCode value={qrValue} size={190} level="H" includeMargin />
          </div>
          <div className="rounded-2xl bg-slate-100 px-4 py-3 font-mono text-sm font-black tracking-widest dark:bg-slate-800">{qrValue}</div>
        </section>

        <section className="mt-6 rounded-[28px] border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-4 font-black">Delivery details</h3>
          {[
            ['Food pickup', selectedRestaurant?.name || 'Selected restaurant'],
            ['Locker location', 'Building Gate - Smart Hub SL-G7-032'],
            ['Order status', currentOrder?.transaction?.paymentStatus === 'paid' ? 'Paid and ready' : 'Awaiting payment'],
          ].map(([label, value]) => (
            <div key={label} className="border-b border-slate-100 py-4 last:border-0 dark:border-slate-800">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">{label}</p>
              <p className="mt-1 font-bold">{value}</p>
            </div>
          ))}
        </section>

        <section className="mt-6 grid grid-cols-2 gap-3">
          {['Encrypted QR', 'CCTV monitored', '24h collection', 'Instant alerts'].map((feature) => (
            <div key={feature} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <ShieldCheck className="mb-2 h-5 w-5 text-cyan-600" />
              <p className="text-sm font-bold">{feature}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
};

export default Handoff;

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, CreditCard, IndianRupee, ShieldCheck, Smartphone, Wallet } from 'lucide-react';
import { motion } from 'framer-motion';
import ThemeToggle from '../components/ThemeToggle';
import { api } from '../lib/api';
import { useStore } from '../store/useStore';

const Payment = () => {
  const navigate = useNavigate();
  const { comboEnabled, currentOrder, selectedRestaurant, setCurrentBooking } = useStore();
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const transaction = currentOrder?.transaction || {};
  const total = transaction.totalFare || (comboEnabled ? 165 : 150);

  const methods = [
    { id: 'upi', name: 'UPI', icon: Smartphone },
    { id: 'card', name: 'Card', icon: CreditCard },
    { id: 'wallet', name: 'Wallet', icon: Wallet },
  ];

  const handlePayment = async () => {
    setIsProcessing(true);
    setError('');
    try {
      if (currentOrder?._id) {
        const data = await api(`/payments/${currentOrder._id}`, {
          method: 'POST',
          body: JSON.stringify({ method: paymentMethod }),
        });
        setCurrentBooking({ order: data.order, driver: useStore.getState().currentDriver, restaurant: selectedRestaurant });
      }
      navigate('/tracking');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950 transition-colors dark:bg-slate-950 dark:text-white">
      <div className="sticky top-0 z-20 border-b border-slate-200 bg-white/85 backdrop-blur dark:border-slate-800 dark:bg-slate-900/85">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-2xl font-black">Payment</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">Complete your Routesync booking</p>
          </div>
          <ThemeToggle />
        </div>
      </div>

      <main className="mx-auto max-w-3xl px-4 py-8">
        {error && <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">{error}</div>}
        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500 dark:text-slate-950">
              <CheckCircle2 className="h-7 w-7" />
            </span>
            <div>
              <h2 className="text-2xl font-black">Driver assigned</h2>
              <p className="mt-1 text-slate-500 dark:text-slate-400">Order {currentOrder?.qrCodeString || 'will be created'} is ready for payment.</p>
            </div>
          </div>

          <div className="mt-6 rounded-3xl bg-slate-100 p-5 dark:bg-slate-800">
            <div className="flex justify-between text-sm"><span>Ride fare</span><strong>₹{transaction.baseFare || 150}</strong></div>
            {comboEnabled && <div className="mt-3 flex justify-between text-sm"><span>Delivery fee</span><strong>₹{transaction.deliveryFee || 40}</strong></div>}
            {comboEnabled && <div className="mt-3 flex justify-between text-sm text-emerald-600 dark:text-emerald-300"><span>Combo discount</span><strong>-₹{transaction.comboDiscount || 25}</strong></div>}
            <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-700">
              <span className="font-black">Total payable</span>
              <span className="flex items-center text-4xl font-black"><IndianRupee className="h-7 w-7" />{total}</span>
            </div>
          </div>
        </motion.section>

        <section className="mt-6 rounded-[28px] border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-4 font-black">Payment method</h3>
          <div className="grid grid-cols-3 gap-3">
            {methods.map((method) => (
              <button key={method.id} onClick={() => setPaymentMethod(method.id)} className={`rounded-2xl border p-4 text-center transition hover:-translate-y-1 ${paymentMethod === method.id ? 'border-cyan-500 bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-200' : 'border-slate-200 dark:border-slate-700'}`}>
                <method.icon className="mx-auto mb-2 h-6 w-6" />
                <span className="text-sm font-bold">{method.name}</span>
              </button>
            ))}
          </div>
          {paymentMethod === 'upi' && <input className="mt-4 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-800" placeholder="name@upi" />}
          <div className="mt-4 flex items-center gap-2 rounded-2xl bg-blue-50 p-3 text-sm text-blue-700 dark:bg-blue-950/40 dark:text-blue-200"><ShieldCheck className="h-5 w-5" /> Payment transaction is recorded in the backend order.</div>
        </section>

        <button onClick={handlePayment} disabled={isProcessing} className="mt-6 w-full rounded-2xl bg-cyan-600 px-5 py-4 text-lg font-black text-white shadow-xl transition hover:scale-[1.01] disabled:opacity-60">
          {isProcessing ? 'Processing...' : `Pay ₹${total}`}
        </button>
      </main>
    </div>
  );
};

export default Payment;

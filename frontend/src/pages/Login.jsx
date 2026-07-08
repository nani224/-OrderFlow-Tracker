import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail, Route } from 'lucide-react';
import { motion } from 'framer-motion';
import ThemeToggle from '../components/ThemeToggle';
import { api } from '../lib/api';
import { useStore } from '../store/useStore';

const Login = () => {
  const navigate = useNavigate();
  const setUser = useStore((state) => state.setUser);
  const [email, setEmail] = useState('demo@routesync.app');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setUser(data.user);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950 transition-colors dark:bg-slate-950 dark:text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-4 py-8">
        <div className="fixed right-5 top-5"><ThemeToggle /></div>
        <div className="grid w-full overflow-hidden rounded-[28px] border border-white/70 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 md:grid-cols-[1.1fr_0.9fr]">
          <div className="hidden bg-[linear-gradient(135deg,#0f766e,#2563eb)] p-10 text-white md:flex md:flex-col md:justify-between">
            <div className="flex items-center gap-3 text-xl font-bold">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15"><Route /></span>
              Routesync
            </div>
            <div>
              <p className="mb-4 text-sm uppercase tracking-[0.24em] text-cyan-100">FSD + DBMS build</p>
              <h1 className="max-w-md text-5xl font-black leading-tight">Ride, food, payment, and driver ops in one smooth system.</h1>
              <div className="mt-8 grid grid-cols-3 gap-3 text-sm">
                {['Mongo-backed', 'Live API', 'Dark mode'].map((item) => (
                  <div key={item} className="rounded-2xl bg-white/12 p-4 backdrop-blur">{item}</div>
                ))}
              </div>
            </div>
          </div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="p-6 sm:p-10">
            <div className="mb-8 md:hidden">
              <div className="mb-4 flex items-center gap-3 text-xl font-bold">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-600 text-white"><Route /></span>
                Routesync
              </div>
            </div>
            <h2 className="text-3xl font-black">Welcome back</h2>
            <p className="mt-2 text-slate-500 dark:text-slate-400">Sign in to open the booking dashboard.</p>

            {error && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">{error}</div>}

            <form onSubmit={handleLogin} className="mt-7 space-y-4">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold">Email</span>
                <span className="relative block">
                  <Mail className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
                  <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 outline-none transition focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-800" />
                </span>
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold">Password</span>
                <span className="relative block">
                  <Lock className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
                  <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 outline-none transition focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-800" />
                </span>
              </label>
              <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 font-bold text-white shadow-lg transition hover:scale-[1.01] disabled:opacity-60 dark:bg-cyan-500 dark:text-slate-950">
                {loading ? 'Signing in...' : 'Sign in'} <ArrowRight className="h-5 w-5" />
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
              New here? <Link to="/signup" className="font-bold text-cyan-600 dark:text-cyan-300">Create account</Link>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Login;

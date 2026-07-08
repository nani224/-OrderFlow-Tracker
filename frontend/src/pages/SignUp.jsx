import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail, Phone, User } from 'lucide-react';
import { motion } from 'framer-motion';
import ThemeToggle from '../components/ThemeToggle';
import { api } from '../lib/api';
import { useStore } from '../store/useStore';

const SignUp = () => {
  const navigate = useNavigate();
  const setUser = useStore((state) => state.setUser);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (event) => setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));

  const handleSignUp = async (event) => {
    event.preventDefault();
    setError('');
    if (!formData.name || !formData.email || !formData.password) return setError('Name, email, and password are required.');
    if (formData.password.length < 8) return setError('Password must be at least 8 characters.');
    if (formData.password !== formData.confirmPassword) return setError('Passwords do not match.');
    setLoading(true);
    try {
      const data = await api('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      setUser(data.user);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: 'name', label: 'Full name', icon: User, type: 'text', placeholder: 'Shravan Kumar' },
    { name: 'email', label: 'Email', icon: Mail, type: 'email', placeholder: 'you@example.com' },
    { name: 'phone', label: 'Phone', icon: Phone, type: 'tel', placeholder: '+91 98765 43210' },
    { name: 'password', label: 'Password', icon: Lock, type: 'password', placeholder: 'Minimum 8 characters' },
    { name: 'confirmPassword', label: 'Confirm password', icon: Lock, type: 'password', placeholder: 'Repeat password' },
  ];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950 transition-colors dark:bg-slate-950 dark:text-white">
      <div className="fixed right-5 top-5"><ThemeToggle /></div>
      <div className="mx-auto flex min-h-screen max-w-lg items-center px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full rounded-[28px] border border-white/70 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="mb-8">
            <p className="text-sm font-bold uppercase tracking-[0.22em] text-cyan-600 dark:text-cyan-300">Routesync</p>
            <h1 className="mt-2 text-3xl font-black">Create your account</h1>
            <p className="mt-2 text-slate-500 dark:text-slate-400">Your profile is saved through the backend API.</p>
          </div>

          {error && <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">{error}</div>}

          <form onSubmit={handleSignUp} className="space-y-4">
            {fields.map((field) => (
              <label key={field.name} className="block">
                <span className="mb-2 block text-sm font-semibold">{field.label}</span>
                <span className="relative block">
                  <field.icon className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
                  <input name={field.name} value={formData[field.name]} onChange={update} type={field.type} placeholder={field.placeholder} className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 outline-none transition focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-800" />
                </span>
              </label>
            ))}
            <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-cyan-600 px-5 py-3 font-bold text-white shadow-lg transition hover:scale-[1.01] disabled:opacity-60">
              {loading ? 'Creating account...' : 'Create account'} <ArrowRight className="h-5 w-5" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Already registered? <Link to="/login" className="font-bold text-cyan-600 dark:text-cyan-300">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default SignUp;

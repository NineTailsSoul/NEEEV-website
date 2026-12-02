import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../ToastContext';

export default function AdminLoginPage() {
  const { initialized, authenticated, checking, login, setup } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('NEEV Administrator');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!checking && authenticated) {
      navigate('/admin', { replace: true });
    }
  }, [checking, authenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!initialized && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      if (initialized) {
        await login(email, password);
        addToast('Welcome back to NEEV Admin Studio');
      } else {
        await setup(name, email, password);
        addToast('Administrator account created');
      }
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-[#09090B] text-white flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-[#FF5500] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F5F5F7] flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      <div className="absolute inset-0 bg-architectural-grid pointer-events-none" />

      <div className="relative z-10 w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-mono text-zinc-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#FF5500]" />
          Return to Public Showcase
        </Link>

        <div className="rounded-2xl bg-[#111115] border border-white/[0.1] p-7 sm:p-8 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-10 w-10 rounded-xl bg-[#09090B] border border-white/[0.12] flex items-center justify-center text-[#FF5500]">
              {initialized ? <Lock className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5 text-[#B8FF29]" />}
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-white">
                {initialized ? 'NEEV Admin Sign In' : 'Initialize Admin Account'}
              </h1>
              <p className="text-xs text-zinc-400 mt-0.5">
                {initialized
                  ? 'Protected CMS for CM SHRI School NEEV Showcase'
                  : 'First-time setup — create your primary administrator credentials'}
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-5 p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-xs text-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!initialized && (
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                  Administrator Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#09090B] border border-white/[0.12] text-sm text-white focus:outline-none focus:border-[#FF5500]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@cmshri.edu.in"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#09090B] border border-white/[0.12] text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#FF5500]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                autoComplete={initialized ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#09090B] border border-white/[0.12] text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#FF5500]"
              />
            </div>

            {!initialized && (
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#09090B] border border-white/[0.12] text-sm text-white focus:outline-none focus:border-[#FF5500]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 py-3 rounded-xl bg-[#FF5500] hover:bg-[#ff6a1a] text-black font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {initialized ? 'Sign In to Dashboard' : 'Create Admin & Continue'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

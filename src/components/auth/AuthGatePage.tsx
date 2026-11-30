import React, { useState, useEffect } from 'react';
import {
  Atom,
  Brain,
  Box,
  BarChart3,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isSupabaseConfigured } from '../../services/supabaseClient';

export const AuthGatePage: React.FC = () => {
  const { signUp, signIn, defaultAuthMode } = useAuth();
  const [mode, setMode] = useState<'signup' | 'login'>(defaultAuthMode);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(defaultAuthMode);
    setErrorMsg(null);
  }, [defaultAuthMode]);

  const handleSwitchMode = (nextMode: 'signup' | 'login') => {
    setMode(nextMode);
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    if (mode === 'signup') {
      if (!displayName.trim()) {
        setErrorMsg('Please enter your full name.');
        setSubmitting(false);
        return;
      }
      if (!email.trim() || !email.includes('@')) {
        setErrorMsg('Please enter a valid email address.');
        setSubmitting(false);
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters long.');
        setSubmitting(false);
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match. Please check and re-enter.');
        setSubmitting(false);
        return;
      }
      const res = await signUp(email.trim(), password, displayName.trim());
      if (res.error) {
        setErrorMsg(res.error);
      }
    } else {
      if (!email.trim() || !password) {
        setErrorMsg('Please enter both your email and password.');
        setSubmitting(false);
        return;
      }
      const res = await signIn(email.trim(), password);
      if (res.error) {
        setErrorMsg(res.error);
      }
    }

    setSubmitting(false);
  };

  const highlights = [
    {
      icon: <Sparkles className="w-4 h-4 text-blue-600" />,
      title: 'Futuristic AI Concept Explorer',
      desc: 'Beginner, Intermediate & Advanced explanations powered by Gemini.',
    },
    {
      icon: <Brain className="w-4 h-4 text-indigo-600" />,
      title: '17 Interactive 3D Logic Arena Worlds',
      desc: 'Clock Studio, Marketplace, Mystery Detective & fresh algorithmic puzzles.',
    },
    {
      icon: <Box className="w-4 h-4 text-violet-600" />,
      title: '14 Digital Twin 3D Simulations',
      desc: 'Hands-on engineering scenarios for Smart City, Hospital, Space, EV & more.',
    },
    {
      icon: <BarChart3 className="w-4 h-4 text-emerald-600" />,
      title: 'Personal Progress & Report Card',
      desc: 'Attendance calendar, streaks, achievements & saved AI learning history.',
    },
  ];

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-gradient-to-br from-[#EEF4FF] via-[#F4F2FF] to-[#E6ECFF] flex items-center justify-center p-4 sm:p-8 selection:bg-blue-500/20 selection:text-blue-700">
      {/* Ambient decorative background orbs */}
      <div className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 rounded-full bg-blue-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-24 w-[28rem] h-[28rem] rounded-full bg-violet-400/20 blur-3xl" />

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Left Column: ConceptAI Brand & Platform Preview */}
        <div className="lg:col-span-6 space-y-6 text-slate-900 px-1 sm:px-2">
          <div className="inline-flex items-center space-x-3 bg-white/85 backdrop-blur-md px-4 py-2 rounded-2xl border border-white shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#2563EB] via-[#4F46E5] to-[#7C3AED] text-white flex items-center justify-center shadow-md shadow-indigo-500/25">
              <Atom className="w-5 h-5" />
            </div>
            <div>
              <div className="text-lg font-extrabold tracking-tight leading-none text-slate-900">
                Concept<span className="text-[#3B6AF6]">AI</span>
              </div>
              <p className="text-[11px] text-slate-500 font-semibold tracking-wide mt-0.5">
                Learn • Explore • Innovate
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-600/10 text-blue-700 text-xs font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              {mode === 'signup'
                ? 'First-Time Access • Create Your Account'
                : 'Welcome Back • Sign In to Continue'}
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-slate-900">
              Discover the science of everything in{' '}
              <span className="bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#7C3AED] bg-clip-text text-transparent">
                interactive 3D
              </span>
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed max-w-lg">
              {mode === 'signup'
                ? 'Sign up once to unlock the complete ConceptAI dashboard and automatically save your streaks, scores, 3D simulations, and Gemini conversations.'
                : 'Log in with your ConceptAI account to pick up right where you left off with all saved progress restored.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {highlights.map((item) => (
              <div
                key={item.title}
                className="bg-white/80 backdrop-blur-md rounded-2xl p-3.5 border border-white shadow-sm space-y-1.5"
              >
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                    {item.icon}
                  </div>
                  <h3 className="text-xs font-bold text-slate-800 leading-tight">{item.title}</h3>
                </div>
                <p className="text-[11px] text-slate-500 leading-snug">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Sign Up / Login Form Card */}
        <div className="lg:col-span-6">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl shadow-indigo-500/10 border border-white p-6 sm:p-8 space-y-5">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  {mode === 'signup' ? 'Create Your Account' : 'Log In to ConceptAI'}
                </h2>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
                  {mode === 'signup' ? 'Sign Up' : 'Login'}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {mode === 'signup'
                  ? 'Register with your name, email, and password to unlock ConceptAI.'
                  : 'Enter your registered email and password to access your dashboard.'}
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-fullname"
                    className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1.5"
                  >
                    Full Name
                  </label>
                  <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus-within:border-blue-500 focus-within:bg-white transition-colors">
                    <User className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      id="auth-fullname"
                      type="text"
                      required
                      placeholder="Enter your full name"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1.5"
                >
                  Email Address
                </label>
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus-within:border-blue-500 focus-within:bg-white transition-colors">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1.5"
                >
                  Password
                </label>
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus-within:border-blue-500 focus-within:bg-white transition-colors">
                  <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-confirm-password"
                    className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1.5"
                  >
                    Confirm Password
                  </label>
                  <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus-within:border-blue-500 focus-within:bg-white transition-colors">
                    <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      id="auth-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#7C3AED] hover:opacity-95 text-white text-sm font-bold shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-60"
              >
                <span>
                  {submitting
                    ? mode === 'signup'
                      ? 'Creating Your Account...'
                      : 'Signing In...'
                    : mode === 'signup'
                    ? 'Sign Up & Open ConceptAI'
                    : 'Log In to ConceptAI'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Login / Sign Up Switch Below Form */}
            <div className="pt-3 border-t border-slate-100 text-center space-y-2">
              {mode === 'signup' ? (
                <p className="text-xs text-slate-600">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => handleSwitchMode('login')}
                    className="font-bold text-[#2563EB] hover:text-[#4F46E5] hover:underline"
                  >
                    Login here
                  </button>
                </p>
              ) : (
                <p className="text-xs text-slate-600">
                  Don&apos;t have an account yet?{' '}
                  <button
                    type="button"
                    onClick={() => handleSwitchMode('signup')}
                    className="font-bold text-[#2563EB] hover:text-[#4F46E5] hover:underline"
                  >
                    Create an account (Sign Up)
                  </button>
                </p>
              )}

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>
                  {isSupabaseConfigured
                    ? 'Secured with Supabase Authentication & Private Cloud Sync'
                    : 'Secured with ConceptAI Private User Vault & Persistent Session'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

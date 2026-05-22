import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, BookOpen, GraduationCap, Sparkles, AlertCircle, ArrowRight, Shield, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import * as authService from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import { Button, Input } from '../../components/ui';

const ROLES = [
  {
    id: 'teacher',
    label: 'Teacher',
    description: 'Manage evaluations & insights',
    icon: GraduationCap,
    gradient: 'from-indigo-600 to-violet-600',
    glow: 'shadow-indigo-500/30',
    border: 'border-indigo-500/50',
    bg: 'bg-indigo-500/10',
    demo: { email: 'teacher@example.com', password: 'password123' },
  },
  {
    id: 'student',
    label: 'Student',
    description: 'View results & study with AI',
    icon: BookOpen,
    gradient: 'from-emerald-600 to-teal-600',
    glow: 'shadow-emerald-500/30',
    border: 'border-emerald-500/50',
    bg: 'bg-emerald-500/10',
    demo: { email: 'student@example.com', password: 'password123' },
  },
];

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [role, setRole] = useState('teacher');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selectedRole = ROLES.find((r) => r.id === role);

  const fillDemo = () => {
    setEmail(selectedRole.demo.email);
    setPassword(selectedRole.demo.password);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.');
      return;
    }
    setLoading(true);
    try {
      const data = await authService.login(email.trim(), password, role);
      login(data.token, data.role, data.user);
      navigate(data.role === 'teacher' ? '/app/teacher/dashboard' : '/app/student/dashboard', { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #020617 0%, #0f0a1e 40%, #0a1628 70%, #020617 100%)' }}>
      
      {/* Light mode background override */}
      <style jsx>{`
        html.light div {
          background: linear-gradient(135deg, #ffffff 0%, #f8fafc 25%, #f1f5f9 50%, #e2e8f0 75%, #f8fafc 100%) !important;
        }
      `}</style>

      {/* Ambient background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute w-[600px] h-[600px] rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #6366f1 0%, transparent 70%)', top: '-10%', left: '-10%' }}
          animate={{ scale: [1, 1.1, 1], opacity: [0.15, 0.25, 0.15] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute w-[500px] h-[500px] rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, #8b5cf6 0%, transparent 70%)', bottom: '-5%', right: '-5%' }}
          animate={{ scale: [1, 1.15, 1], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        />
        <motion.div
          className="absolute w-[300px] h-[300px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #06b6d4 0%, transparent 70%)', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        />
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: 'linear-gradient(rgba(99,102,241,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.5) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo & Brand */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <motion.div
            whileHover={{ rotate: 5, scale: 1.05 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-3xl mb-5 relative"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6, #a855f7)' }}
          >
            <div className="absolute inset-0 rounded-3xl blur-xl opacity-50"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }} />
            <Sparkles className="w-10 h-10 text-white relative z-10" />
          </motion.div>
          <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: 'Sora, sans-serif' }}>
            <span style={{ background: 'linear-gradient(135deg, #e2e8f0, #a5b4fc, #c4b5fd)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                LearnSphere AI
            </span>
          </h1>
          <p className="text-slate-400 text-sm font-medium tracking-wide">Intelligent Evaluation Platform</p>
        </motion.div>

        {/* Main Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="relative rounded-3xl p-8 overflow-hidden"
          style={{
            background: 'rgba(15, 23, 42, 0.7)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(99, 102, 241, 0.2)',
            boxShadow: '0 25px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)'
          }}
        >
          {/* Top shimmer line */}
          <div className="absolute top-0 left-0 right-0 h-px"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(99,102,241,0.6), rgba(139,92,246,0.6), transparent)' }} />

          {/* Role Selector */}
          <div className="mb-7">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">Sign in as</p>
            <div className="grid grid-cols-2 gap-3">
              {ROLES.map((r) => {
                const Icon = r.icon;
                const active = role === r.id;
                return (
                  <motion.button
                    key={r.id}
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => { setRole(r.id); setError(''); setEmail(''); setPassword(''); }}
                    className={`relative flex flex-col items-center gap-2.5 py-5 px-3 rounded-2xl border-2 transition-all duration-300 overflow-hidden ${
                      active ? `${r.border} ${r.bg}` : 'border-slate-700/50 bg-slate-800/30 hover:border-slate-600/60'
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="roleGlow"
                        className={`absolute inset-0 bg-gradient-to-br ${r.gradient} opacity-10 rounded-2xl`}
                      />
                    )}
                    <div className={`relative p-2.5 rounded-xl ${active ? `bg-gradient-to-br ${r.gradient}` : 'bg-slate-700/50'}`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="relative text-center">
                      <p className={`text-sm font-bold ${active ? 'text-white' : 'text-slate-400'}`}>{r.label}</p>
                      <p className={`text-xs mt-0.5 leading-tight ${active ? 'text-slate-300' : 'text-slate-500'}`}>{r.description}</p>
                    </div>
                    {active && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute top-2 right-2 w-2 h-2 rounded-full bg-green-400"
                      />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Input
                label="Email Address"
                type="email"
                placeholder={`${selectedRole.label.toLowerCase()}@example.com`}
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(''); }}
                disabled={loading}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => navigate('/forgot-password')}
                  className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-medium"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -8, height: 0 }}
                  className="flex items-center gap-2.5 rounded-xl px-4 py-3"
                  style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)' }}
                >
                  <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                  <p className="text-sm text-red-400 font-medium">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            <Button
              type="submit"
              disabled={loading}
              variant="primary"
              className="w-full flex items-center justify-center gap-2.5"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Authenticating...
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4" />
                  Sign in as {selectedRole.label}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </form>

          {/* Demo credentials */}
          <div className="mt-6 pt-5" style={{ borderTop: '1px solid rgba(99,102,241,0.15)' }}>
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Quick Demo Access</p>
            </div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={fillDemo}
              className={`w-full py-3 px-4 rounded-xl border text-sm font-semibold transition-all duration-200 flex items-center justify-between ${
                role === 'teacher'
                  ? 'bg-indigo-500/8 border-indigo-500/25 text-indigo-300 hover:bg-indigo-500/15'
                  : 'bg-emerald-500/8 border-emerald-500/25 text-emerald-300 hover:bg-emerald-500/15'
              }`}
            >
              <span>Use {selectedRole.label} demo account</span>
              <span className="text-xs opacity-60 font-mono">{selectedRole.demo.email}</span>
            </motion.button>
          </div>

          {/* Create Account Link */}
          <div className="mt-4 pt-4 text-center" style={{ borderTop: '1px solid rgba(99,102,241,0.1)' }}>
            <p className="text-sm text-slate-400">
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => navigate('/signup')}
                className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors"
              >
                Create one here
              </button>
            </p>
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-xs text-slate-600 mt-6 font-medium"
        >
            © 2025 LearnSphere AI · Powered by Advanced AI
        </motion.p>
      </div>
    </div>
  );
};

export default LoginPage;

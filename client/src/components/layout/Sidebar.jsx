import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Upload,
  FileText,
  TrendingUp,
  BarChart3,
  Brain,
  Users,
  Database,
  BookOpen,
  Target,
  Bot,
  GraduationCap,
  Award,
  Activity,
  Menu,
  X,
  Home,
  Settings,
  LogOut,
  AlertTriangle,
} from 'lucide-react';

const TEACHER_LINKS = [
  { 
    label: 'Dashboard', 
    to: '/teacher/dashboard',
    icon: LayoutDashboard,
    description: 'Overview & Stats'
  },
  { 
    label: 'Upload Evaluation', 
    to: '/teacher/upload',
    icon: Upload,
    description: 'Submit New Evaluation'
  },
  { 
    label: 'Results', 
    to: '/teacher/results',
    icon: FileText,
    description: 'View All Results'
  },
  { 
    label: 'Plagiarism Detection', 
    to: '/teacher/plagiarism',
    icon: AlertTriangle,
    description: 'Academic Integrity'
  },
];

const STUDENT_LINKS = [
  { 
    label: 'Dashboard', 
    to: '/student/dashboard',
    icon: LayoutDashboard,
    description: 'Performance Overview'
  },
  { 
    label: 'Results', 
    to: '/student/results',
    icon: FileText,
    description: 'Your Results'
  },
  { 
    label: 'Analytics', 
    to: '/student/analytics',
    icon: BarChart3,
    description: 'Performance Analytics'
  },
  { 
    label: 'Focus Session', 
    to: '/student/focus-session',
    icon: Target,
    description: 'Study Sessions'
  },
  { 
    label: 'Study Agent', 
    to: '/student/study-agent',
    icon: Bot,
    description: 'AI Study Helper'
  },
  { 
    label: 'Trainer Agent', 
    to: '/agents/trainer',
    icon: Brain,
    description: 'AI Training'
  },
  { 
    label: 'Parent Agent', 
    to: '/agents/parent',
    icon: Users,
    description: 'Parent Reports'
  },
  { 
    label: 'Memory Agent', 
    to: '/agents/memory',
    icon: Database,
    description: 'Memory Management'
  },
];

const SidebarContent = ({ onClose }) => {
  const { role, logout, user } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const links = role === 'teacher' ? TEACHER_LINKS : STUDENT_LINKS;

  const handleLogout = () => {
    logout();
    if (onClose) onClose();
  };

  const handleLogoutClick = () => {
    setShowLogoutConfirm(true);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="flex items-center justify-between px-5 py-5 relative overflow-hidden"
        style={{ borderBottom: '1px solid rgba(99,102,241,0.15)' }}>
        <div className="absolute inset-0 opacity-5"
          style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }} />
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="flex items-center gap-3 relative z-10"
        >
          <div className="relative">
            <div className="flex items-center justify-center w-10 h-10 rounded-2xl"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-400 border-2 border-slate-900" />
          </div>
          <div>
              <span className="text-lg font-bold text-white tracking-tight" style={{ fontFamily: 'Sora, sans-serif' }}>
                LearnSphere <span className="text-xs font-extrabold align-top ml-1 text-slate-200" style={{ letterSpacing: 0.8 }}>AI</span>
              </span>
            <p className="text-xs text-slate-500 font-medium">
              {role === 'teacher' ? '🎓 Teacher Portal' : '📚 Student Portal'}
            </p>
          </div>
        </motion.div>
        {onClose && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            onClick={onClose}
            className="md:hidden text-slate-400 hover:text-white transition-colors p-2 rounded-xl hover:bg-slate-700/50 relative z-10"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </motion.button>
        )}
      </div>

      {/* User Profile Section */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.3 }}
        className="mx-4 my-4 p-3 rounded-2xl"
        style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)' }}
      >
        <div className="flex items-center gap-3">
          <div className="relative flex-shrink-0">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl text-white text-sm font-bold"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
              {user?.name?.[0]?.toUpperCase() || (role === 'teacher' ? 'T' : 'S')}
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">
              {user?.name || (role === 'teacher' ? 'Teacher' : 'Student')}
            </p>
            <p className="text-xs text-slate-500 truncate">{user?.email || 'Active session'}</p>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          </div>
        </div>
      </motion.div>

      {/* Nav links */}
      <nav className="flex-1 px-3 pb-4 space-y-1 overflow-y-auto">
        <p className="text-xs font-semibold text-slate-600 uppercase tracking-widest px-3 mb-2">Navigation</p>
        {links.map((link, index) => (
          <motion.div
            key={link.to}
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, delay: 0.05 * index + 0.3 }}
          >
            <NavLink
              to={link.to}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-400 hover:text-white hover:bg-slate-700/40'
                }`
              }
              style={({ isActive }) => isActive ? {
                background: 'linear-gradient(135deg, rgba(99,102,241,0.25), rgba(139,92,246,0.15))',
                border: '1px solid rgba(99,102,241,0.3)',
                boxShadow: '0 4px 15px rgba(99,102,241,0.15)'
              } : {}}
              onClick={onClose}
            >
              {({ isActive }) => (
                <>
                  <div className={`p-1.5 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-br from-indigo-500 to-violet-500 shadow-lg shadow-indigo-500/30'
                      : 'bg-slate-700/50 group-hover:bg-slate-600/50'
                  }`}>
                    <link.icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-xs leading-tight">{link.label}</p>
                    <p className="text-xs opacity-50 leading-tight truncate">{link.description}</p>
                  </div>
                  {isActive && (
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                  )}
                </>
              )}
            </NavLink>
          </motion.div>
        ))}
      </nav>

      {/* Bottom Actions */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.8 }}
        className="px-3 py-3 space-y-1"
        style={{ borderTop: '1px solid rgba(99,102,241,0.1)' }}
      >
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:bg-slate-700/40 hover:text-white transition-all duration-200">
          <div className="p-1.5 rounded-lg bg-slate-700/50">
            <Settings className="w-3.5 h-3.5" />
          </div>
          <span>Settings</span>
        </button>
        <button
          onClick={handleLogoutClick}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400/80 hover:bg-red-500/10 hover:text-red-300 transition-all duration-200"
        >
          <div className="p-1.5 rounded-lg bg-red-500/10">
            <LogOut className="w-3.5 h-3.5" />
          </div>
          <span>Logout</span>
        </button>
      </motion.div>

      {/* Logout Confirmation Dialog */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
              onClick={() => setShowLogoutConfirm(false)}
            />
            
            {/* Confirmation Dialog */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 glass-dark border border-slate-700/50 rounded-2xl shadow-2xl z-50 p-6"
            >
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/20 flex items-center justify-center">
                  <LogOut className="w-8 h-8 text-red-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Confirm Logout</h3>
                <p className="text-slate-400 mb-6">
                  Are you sure you want to logout? You'll need to sign in again to access your account.
                </p>
                
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowLogoutConfirm(false)}
                    className="flex-1 px-4 py-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-medium transition-all duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleLogout}
                    className="flex-1 px-4 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-medium transition-all duration-200"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

const Sidebar = ({ isOpen, onClose }) => {
  return (
    <>
      {/* Desktop sidebar — visible by default, hidden when isOpen is false */}
      <AnimatePresence>
        {isOpen && (
          <motion.aside 
            key="desktop-sidebar"
            initial={{ x: -100 }}
            animate={{ x: 0 }}
            exit={{ x: -100 }}
            transition={{ type: 'tween', duration: 0.2, ease: 'easeOut' }}
            className="hidden md:flex flex-col fixed left-0 top-0 h-full w-72 glass-dark z-40 border-r border-indigo-500/20"
          >
            <SidebarContent />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Mobile drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
              onClick={onClose}
            />

            {/* Drawer */}
            <motion.aside
              key="drawer"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.2, ease: 'easeOut' }}
              className="fixed left-0 top-0 h-full w-72 glass-dark z-50 md:hidden flex flex-col border-r border-indigo-500/20"
            >
              <SidebarContent onClose={onClose} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;

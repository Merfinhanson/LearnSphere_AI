import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Settings, Target, Clock, Flame, Brain, Coffee, CheckCircle, Plus, X, Bell, Volume2, Award, TrendingUp, Calendar, Zap } from 'lucide-react';

const sessionTypes = {
  pomodoro: { duration: 25 * 60, name: 'Focus', icon: Brain, color: '#6366f1', gradient: 'from-indigo-600 to-violet-600', description: 'Deep work session' },
  short: { duration: 5 * 60, name: 'Short Break', icon: Coffee, color: '#10b981', gradient: 'from-emerald-600 to-teal-600', description: 'Quick refresh' },
  long: { duration: 15 * 60, name: 'Long Break', icon: Flame, color: '#06b6d4', gradient: 'from-cyan-600 to-blue-600', description: 'Extended rest' },
  custom: { duration: 30 * 60, name: 'Custom', icon: Clock, color: '#8b5cf6', gradient: 'from-violet-600 to-purple-600', description: 'Your duration' },
};

const FocusSessionPage = () => {
  const [isActive, setIsActive] = useState(false);
  const [sessionType, setSessionType] = useState('pomodoro');
  const [timeLeft, setTimeLeft] = useState(sessionTypes.pomodoro.duration);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [currentGoal, setCurrentGoal] = useState('');
  const [sessionGoals, setSessionGoals] = useState([]);
  const [showSettings, setShowSettings] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [sessionHistory, setSessionHistory] = useState([]);
  const intervalRef = useRef(null);

  const current = sessionTypes[sessionType];

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) { handleComplete(); return 0; }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isActive, timeLeft]);

  const handleComplete = () => {
    setIsActive(false);
    setCompletedSessions(p => p + 1);
    setSessionHistory(p => [{ id: Date.now(), type: sessionType, completedAt: new Date(), goalsCompleted: sessionGoals.filter(g => g.completed).length }, ...p].slice(0, 10));
    if (soundEnabled) {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        osc.frequency.value = 800; osc.type = 'sine';
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.5);
      } catch (e) {}
    }
  };

  const changeType = (type) => { setSessionType(type); setTimeLeft(sessionTypes[type].duration); setIsActive(false); };
  const toggle = () => { if (timeLeft === 0) setTimeLeft(current.duration); setIsActive(p => !p); };
  const reset = () => { setIsActive(false); setTimeLeft(current.duration); };
  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const addGoal = () => { if (currentGoal.trim()) { setSessionGoals(p => [...p, { id: Date.now(), text: currentGoal, completed: false }]); setCurrentGoal(''); } };
  const toggleGoal = (id) => setSessionGoals(p => p.map(g => g.id === id ? { ...g, completed: !g.completed } : g));
  const deleteGoal = (id) => setSessionGoals(p => p.filter(g => g.id !== id));

  const progress = ((current.duration - timeLeft) / current.duration) * 100;
  const r = 110;
  const circ = 2 * Math.PI * r;
  const offset = circ - (progress / 100) * circ;
  const totalFocusMin = sessionHistory.filter(s => s.type === 'pomodoro').length * 25;

  return (
    <div className="min-h-screen p-6 space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">Focus Mode</span>
          </div>
          <h1 className="text-2xl font-black text-white" style={{ fontFamily: 'Sora, sans-serif', background: 'linear-gradient(135deg, #e2e8f0, #a5b4fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Focus Session
          </h1>
          <p className="text-slate-500 text-sm font-medium mt-0.5">Achieve deep concentration and productivity</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl" style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
            <Award className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-bold text-white">{completedSessions}</span>
            <span className="text-xs text-slate-500">sessions</span>
          </div>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={() => setShowSettings(!showSettings)}
            className="p-2.5 rounded-xl transition-all"
            style={{ background: showSettings ? 'rgba(99,102,241,0.2)' : 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }}>
            <Settings className="w-4 h-4 text-slate-300" />
          </motion.button>
        </div>
      </motion.div>

      {/* Session Type Selector */}
      <AnimatePresence>
        {showSettings && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="rounded-2xl p-5 overflow-hidden"
            style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(99,102,241,0.15)', backdropFilter: 'blur(12px)' }}>
            <h3 className="text-sm font-bold text-white mb-4" style={{ fontFamily: 'Sora, sans-serif' }}>Session Type</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
              {Object.entries(sessionTypes).map(([type, data]) => (
                <motion.button key={type} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={() => changeType(type)}
                  className="p-4 rounded-xl border-2 transition-all text-center"
                  style={{
                    background: sessionType === type ? `${data.color}15` : 'rgba(10,15,30,0.5)',
                    borderColor: sessionType === type ? `${data.color}50` : 'rgba(99,102,241,0.15)',
                  }}>
                  <data.icon className="w-5 h-5 mx-auto mb-2" style={{ color: sessionType === type ? data.color : '#64748b' }} />
                  <p className="text-xs font-bold" style={{ color: sessionType === type ? 'white' : '#64748b' }}>{data.name}</p>
                  <p className="text-xs mt-0.5" style={{ color: sessionType === type ? '#94a3b8' : '#475569' }}>{Math.floor(data.duration / 60)}m</p>
                </motion.button>
              ))}
            </div>
            <div className="flex items-center gap-6">
              {[
                { label: 'Sound Effects', icon: Volume2, state: soundEnabled, toggle: () => setSoundEnabled(p => !p) },
                { label: 'Notifications', icon: Bell, state: true, toggle: () => {} },
              ].map(({ label, icon: Icon, state, toggle: t }) => (
                <label key={label} className="flex items-center gap-2 cursor-pointer">
                  <div onClick={t} className={`w-9 h-5 rounded-full relative transition-colors duration-200 cursor-pointer ${state ? 'bg-indigo-500' : 'bg-slate-600'}`}>
                    <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all duration-200 ${state ? 'left-4' : 'left-0.5'}`} />
                  </div>
                  <Icon className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-xs text-slate-400 font-medium">{label}</span>
                </label>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timer */}
        <div className="lg:col-span-2">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, delay: 0.1 }}
            className="rounded-2xl p-8 text-center"
            style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(99,102,241,0.15)', backdropFilter: 'blur(12px)' }}>
            {/* Session badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6"
              style={{ background: `${current.color}15`, border: `1px solid ${current.color}30` }}>
              <current.icon className="w-4 h-4" style={{ color: current.color }} />
              <span className="text-sm font-bold" style={{ color: current.color }}>{current.name}</span>
              <span className="text-xs text-slate-500">· {current.description}</span>
            </div>

            {/* Progress Ring */}
            <div className="relative w-60 h-60 mx-auto mb-8">
              <svg className="w-60 h-60 transform -rotate-90" viewBox="0 0 260 260">
                <circle cx="130" cy="130" r={r} fill="none" stroke="rgba(99,102,241,0.1)" strokeWidth="10" />
                <motion.circle cx="130" cy="130" r={r} fill="none"
                  stroke={current.color} strokeWidth="10" strokeLinecap="round"
                  strokeDasharray={circ} strokeDashoffset={offset}
                  style={{ filter: `drop-shadow(0 0 8px ${current.color}60)` }}
                  transition={{ duration: 0.5 }} />
                <defs>
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                    <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
                  </filter>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <motion.p key={timeLeft} initial={{ scale: 0.9 }} animate={{ scale: 1 }}
                  className="text-5xl font-black text-white tabular-nums" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                  {formatTime(timeLeft)}
                </motion.p>
                <p className="text-slate-500 text-sm mt-1 font-medium">{isActive ? '🔥 Stay focused' : 'Ready to start'}</p>
                <p className="text-xs mt-1 font-semibold" style={{ color: current.color }}>{Math.round(progress)}% complete</p>
              </div>
            </div>

            {/* Controls */}
            <div className="flex justify-center gap-3">
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={toggle}
                className="flex items-center gap-2 px-8 py-3 rounded-xl text-white font-bold text-sm transition-all"
                style={{
                  background: isActive ? 'linear-gradient(135deg, #ef4444, #dc2626)' : `linear-gradient(135deg, ${current.color}, ${current.color}cc)`,
                  boxShadow: `0 8px 20px ${isActive ? 'rgba(239,68,68,0.3)' : current.color + '40'}`
                }}>
                {isActive ? <><Pause className="w-4 h-4" /> Pause</> : <><Play className="w-4 h-4" /> {timeLeft === 0 ? 'New Session' : 'Start'}</>}
              </motion.button>
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={reset}
                className="flex items-center gap-2 px-5 py-3 rounded-xl text-slate-300 font-semibold text-sm transition-all"
                style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
                <RotateCcw className="w-4 h-4" /> Reset
              </motion.button>
            </div>
          </motion.div>

          {/* Goals */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="mt-5 rounded-2xl p-5"
            style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(99,102,241,0.15)', backdropFilter: 'blur(12px)' }}>
            <div className="flex items-center gap-2 mb-4">
              <Target className="w-4 h-4 text-indigo-400" />
              <h3 className="text-sm font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>Session Goals</h3>
              {sessionGoals.length > 0 && (
                <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded-lg text-emerald-400" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
                  {sessionGoals.filter(g => g.completed).length}/{sessionGoals.length}
                </span>
              )}
            </div>
            <div className="flex gap-2 mb-3">
              <input type="text" value={currentGoal} onChange={(e) => setCurrentGoal(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addGoal()}
                placeholder="Add a study goal..."
                className="flex-1 px-3.5 py-2.5 rounded-xl text-sm text-white placeholder-slate-500 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all"
                style={{ background: 'rgba(10,15,30,0.8)', border: '1px solid rgba(99,102,241,0.2)' }} />
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={addGoal}
                className="px-4 py-2.5 rounded-xl text-white font-bold text-sm transition-all"
                style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                <Plus className="w-4 h-4" />
              </motion.button>
            </div>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {sessionGoals.length === 0 ? (
                <p className="text-slate-600 text-xs text-center py-3">Add goals to track your session progress</p>
              ) : sessionGoals.map((goal) => (
                <motion.div key={goal.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-3 p-2.5 rounded-xl"
                  style={{ background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.1)' }}>
                  <button onClick={() => toggleGoal(goal.id)}
                    className="w-5 h-5 rounded-lg border-2 flex items-center justify-center flex-shrink-0 transition-all"
                    style={{ borderColor: goal.completed ? '#10b981' : 'rgba(99,102,241,0.4)', background: goal.completed ? '#10b981' : 'transparent' }}>
                    {goal.completed && <CheckCircle className="w-3 h-3 text-white" />}
                  </button>
                  <span className={`flex-1 text-sm font-medium ${goal.completed ? 'line-through text-slate-600' : 'text-slate-300'}`}>{goal.text}</span>
                  <button onClick={() => deleteGoal(goal.id)} className="text-slate-600 hover:text-red-400 transition-colors">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Sidebar Stats */}
        <div className="space-y-4">
          {/* Stats */}
          <motion.div initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
            className="rounded-2xl p-5"
            style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(99,102,241,0.15)', backdropFilter: 'blur(12px)' }}>
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-indigo-400" />
              <h3 className="text-sm font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>Session Stats</h3>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Completed', value: completedSessions, color: '#10b981' },
                { label: 'Focus Time', value: `${totalFocusMin}m`, color: '#6366f1' },
                { label: 'Today', value: sessionHistory.filter(s => new Date(s.completedAt).toDateString() === new Date().toDateString()).length, color: '#8b5cf6' },
              ].map(({ label, value, color }) => (
                <div key={label} className="flex items-center justify-between p-3 rounded-xl"
                  style={{ background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.1)' }}>
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</span>
                  <span className="text-lg font-black" style={{ color, fontFamily: 'Sora, sans-serif' }}>{value}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Recent Sessions */}
          <motion.div initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
            className="rounded-2xl p-5"
            style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(99,102,241,0.15)', backdropFilter: 'blur(12px)' }}>
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-4 h-4 text-indigo-400" />
              <h3 className="text-sm font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>Recent Sessions</h3>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {sessionHistory.length === 0 ? (
                <p className="text-slate-600 text-xs text-center py-4">No sessions yet. Start your first!</p>
              ) : sessionHistory.slice(0, 6).map((session) => {
                const sData = sessionTypes[session.type];
                return (
                  <div key={session.id} className="flex items-center justify-between p-2.5 rounded-xl"
                    style={{ background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.08)' }}>
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg flex items-center justify-center"
                        style={{ background: `${sData.color}20` }}>
                        <sData.icon className="w-3 h-3" style={{ color: sData.color }} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-300">{sData.name}</p>
                        <p className="text-xs text-slate-600">{session.goalsCompleted} goals</p>
                      </div>
                    </div>
                    <span className="text-xs text-slate-600 font-medium">
                      {new Date(session.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default FocusSessionPage;

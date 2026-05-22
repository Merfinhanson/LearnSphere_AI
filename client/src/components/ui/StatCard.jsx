import { motion } from 'framer-motion';

const StatCard = ({ label, value, icon, trend, color = 'from-indigo-500 to-violet-500', subtitle, accent = '#6366f1' }) => {
  const getTrendColor = (t) => {
    if (t === 'up') return 'text-emerald-400';
    if (t === 'down') return 'text-red-400';
    return 'text-amber-400';
  };

  const getProgressColor = (v) => {
    if (typeof v === 'string' && v.includes('%')) {
      const num = parseInt(v);
      if (num >= 80) return 'from-emerald-500 to-teal-500';
      if (num >= 60) return 'from-amber-500 to-orange-500';
      return 'from-red-500 to-rose-500';
    }
    return color;
  };

  const progressVal = typeof value === 'string' && value.includes('%') ? Math.min(parseInt(value), 100) : null;

  return (
    <motion.div
      className="relative rounded-2xl p-5 overflow-hidden cursor-pointer group"
      style={{
        background: 'rgba(15,23,42,0.7)',
        border: '1px solid rgba(99,102,241,0.15)',
        backdropFilter: 'blur(12px)',
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{
        scale: 1.02,
        y: -3,
        boxShadow: `0 20px 40px rgba(0,0,0,0.4), 0 0 30px ${accent}20`,
        borderColor: `${accent}40`,
      }}
      whileTap={{ scale: 0.98 }}
    >
      {/* Background gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-5 group-hover:opacity-10 transition-opacity duration-300`} />

      {/* Top row: icon + trend */}
      <div className="relative z-10 flex items-start justify-between mb-4">
        {icon && (
          <div className={`flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br ${color} shadow-lg`}
            style={{ boxShadow: `0 8px 20px ${accent}30` }}>
            <div className="text-2xl">{icon}</div>
          </div>
        )}
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-xl ${getTrendColor(trend)}`}
            style={{ background: 'rgba(15,23,42,0.8)', border: `1px solid currentColor`, opacity: 0.9 }}>
            <span>{trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}</span>
            <span>{trend === 'up' ? '+' : ''}{progressVal || ''}%</span>
          </div>
        )}
      </div>

      {/* Value + label */}
      <div className="relative z-10 space-y-1">
        <p className="text-3xl font-black text-white leading-none tracking-tight" style={{ fontFamily: 'Sora, sans-serif' }}>
          {value}
        </p>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{label}</p>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>

      {/* Progress bar */}
      {progressVal !== null && (
        <div className="relative z-10 mt-4">
          <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(99,102,241,0.1)' }}>
            <motion.div
              className={`h-full rounded-full bg-gradient-to-r ${getProgressColor(value)}`}
              initial={{ width: 0 }}
              animate={{ width: `${progressVal}%` }}
              transition={{ duration: 1.2, delay: 0.3, ease: 'easeOut' }}
            />
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="text-xs text-slate-600">0%</span>
            <span className="text-xs font-semibold" style={{ color: accent }}>{progressVal}%</span>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default StatCard;

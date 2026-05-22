import { motion } from 'framer-motion';
import { BarChart2 } from 'lucide-react';

const ChartCard = ({ title, children, isEmpty, subtitle, action }) => {
  const showEmpty = isEmpty || children == null;

  return (
    <motion.div
      className="relative rounded-2xl p-6 overflow-hidden"
      style={{
        background: 'rgba(15,23,42,0.7)',
        border: '1px solid rgba(99,102,241,0.15)',
        backdropFilter: 'blur(12px)',
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ boxShadow: '0 20px 40px rgba(0,0,0,0.3), 0 0 30px rgba(99,102,241,0.08)' }}
    >
      {/* Top shimmer */}
      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(99,102,241,0.4), transparent)' }} />

      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>{title}</h3>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5 font-medium">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          {action}
          <div className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
            <BarChart2 className="w-4 h-4 text-indigo-400" />
          </div>
        </div>
      </div>

      {showEmpty ? (
        <motion.div
          className="flex flex-col items-center justify-center py-14 gap-3"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)' }}>
            <BarChart2 className="w-7 h-7 text-slate-600" />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-slate-500">No data available</p>
            <p className="text-xs text-slate-600 mt-1">Complete evaluations to see insights</p>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          {children}
        </motion.div>
      )}
    </motion.div>
  );
};

export default ChartCard;

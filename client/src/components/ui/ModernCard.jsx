import { motion } from 'framer-motion';

export const StatCard = ({ icon: Icon, label, value, gradient, trend, positive }) => (
  <motion.div
    whileHover={{ y: -8, scale: 1.02 }}
    className="card-interactive group"
  >
    <div className="flex items-start justify-between mb-4">
      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center group-hover:scale-110 transition-transform`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      {trend && (
        <div className={`flex items-center gap-1 text-xs font-semibold ${positive ? 'text-emerald-400' : 'text-red-400'}`}>
          {positive ? '↑' : '↓'} {trend}
        </div>
      )}
    </div>
    <p className="text-slate-400 text-sm mb-1">{label}</p>
    <p className="text-3xl font-bold text-white">{value}</p>
  </motion.div>
);

export const FeatureCard = ({ icon: Icon, title, description, gradient }) => (
  <motion.div
    whileHover={{ y: -8 }}
    className="card-interactive group"
  >
    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
    <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
  </motion.div>
);

export const EvaluationCard = ({ studentName, subject, marks, percentage, status, date, onClick }) => (
  <motion.div
    whileHover={{ scale: 1.02, y: -4 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className="card-interactive cursor-pointer"
  >
    <div className="flex items-start justify-between mb-4">
      <div>
        <h3 className="text-lg font-bold text-white">{studentName}</h3>
        <p className="text-sm text-slate-400">{subject}</p>
      </div>
      <span className={`badge-${status === 'completed' ? 'success' : 'warning'}`}>
        {status}
      </span>
    </div>

    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-slate-400 text-sm">Score</span>
        <span className="text-white font-bold">{marks}</span>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-slate-400 text-sm">Performance</span>
          <span className="text-indigo-400 font-semibold">{percentage}%</span>
        </div>
        <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 1, delay: 0.3 }}
            className="h-full bg-gradient-to-r from-indigo-600 to-cyan-500"
          />
        </div>
      </div>

      <p className="text-xs text-slate-500 pt-2">
        {new Date(date).toLocaleDateString()}
      </p>
    </div>
  </motion.div>
);

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="card text-center py-12"
  >
    <div className="w-16 h-16 rounded-full bg-slate-800/50 flex items-center justify-center mx-auto mb-4">
      <Icon className="w-8 h-8 text-slate-500" />
    </div>
    <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
    <p className="text-slate-400 mb-6">{description}</p>
    {action && (
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={action.onClick}
        className="btn-primary"
      >
        {action.label}
      </motion.button>
    )}
  </motion.div>
);

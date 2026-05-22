import { motion } from 'framer-motion';

export const PrimaryButton = ({ children, onClick, disabled, loading, icon: Icon, ...props }) => (
  <motion.button
    whileHover={{ scale: disabled ? 1 : 1.05 }}
    whileTap={{ scale: disabled ? 1 : 0.95 }}
    onClick={onClick}
    disabled={disabled || loading}
    className="btn-primary"
    {...props}
  >
    {loading ? (
      <>
        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        Loading...
      </>
    ) : (
      <>
        {Icon && <Icon className="w-4 h-4" />}
        {children}
      </>
    )}
  </motion.button>
);

export const SecondaryButton = ({ children, onClick, disabled, icon: Icon, ...props }) => (
  <motion.button
    whileHover={{ scale: disabled ? 1 : 1.05 }}
    whileTap={{ scale: disabled ? 1 : 0.95 }}
    onClick={onClick}
    disabled={disabled}
    className="btn-secondary"
    {...props}
  >
    {Icon && <Icon className="w-4 h-4" />}
    {children}
  </motion.button>
);

export const GhostButton = ({ children, onClick, disabled, icon: Icon, ...props }) => (
  <motion.button
    whileHover={{ scale: disabled ? 1 : 1.05 }}
    whileTap={{ scale: disabled ? 1 : 0.95 }}
    onClick={onClick}
    disabled={disabled}
    className="btn-ghost"
    {...props}
  >
    {Icon && <Icon className="w-4 h-4" />}
    {children}
  </motion.button>
);

export const IconButton = ({ icon: Icon, onClick, disabled, tooltip, ...props }) => (
  <motion.button
    whileHover={{ scale: disabled ? 1 : 1.1 }}
    whileTap={{ scale: disabled ? 1 : 0.95 }}
    onClick={onClick}
    disabled={disabled}
    className="p-2 rounded-lg hover:bg-slate-800/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    title={tooltip}
    {...props}
  >
    <Icon className="w-5 h-5" />
  </motion.button>
);

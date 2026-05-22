import { motion } from 'framer-motion';

const Loader = ({ text = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center min-h-screen gap-6">
    {/* Layered spinner */}
    <div className="relative w-16 h-16">
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{ border: '3px solid rgba(99,102,241,0.15)' }}
      />
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{ border: '3px solid transparent', borderTopColor: '#6366f1', borderRightColor: '#8b5cf6' }}
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
      />
      <motion.div
        className="absolute inset-2 rounded-full"
        style={{ border: '2px solid transparent', borderTopColor: '#a855f7', borderLeftColor: '#c084fc' }}
        animate={{ rotate: -360 }}
        transition={{ repeat: Infinity, duration: 1.4, ease: 'linear' }}
      />
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ repeat: Infinity, duration: 1.5 }}
      >
        <div className="w-2 h-2 rounded-full bg-indigo-400" />
      </motion.div>
    </div>
    <motion.p
      className="text-sm font-medium text-slate-400 tracking-wide"
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ repeat: Infinity, duration: 1.5 }}
    >
      {text}
    </motion.p>
  </div>
);

export default Loader;

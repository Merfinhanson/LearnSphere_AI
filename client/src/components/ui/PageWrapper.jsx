import { motion } from 'framer-motion';

/**
 * PageWrapper — premium page shell.
 * Fade + slide-up on mount, slide-down on exit.
 * Used by all protected pages via <PageWrapper>.
 */
const PageWrapper = ({ children, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -16 }}
    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    className={`space-y-8 ${className}`}
  >
    {children}
  </motion.div>
);

export default PageWrapper;
/**
 * PageTransition — wraps any page for smooth fade+slide entry/exit.
 * Usage: wrap your page root with <PageTransition> … </PageTransition>
 */
import { motion } from "framer-motion";

const PageTransition = ({ children, className = "" }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    className={className}
  >
    {children}
  </motion.div>
);

export default PageTransition;

import { motion } from "framer-motion";

const Button = ({ children, variant = "primary", className = "", onClick, disabled = false, icon: Icon }) => {
  const base =
    "inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl font-semibold text-sm transition-all duration-200 select-none";

  const styles = {
    primary:
      "bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 text-white " +
      "shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 " +
      "disabled:opacity-50 disabled:cursor-not-allowed",
    secondary:
      "border border-white/10 bg-white/5 text-white hover:bg-white/10 backdrop-blur-sm",
    ghost:
      "text-white/60 hover:text-white hover:bg-white/5",
    danger:
      "bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-lg shadow-red-500/30",
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
      className={`${base} ${styles[variant] ?? styles.primary} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {Icon && <Icon size={15} />}
      {children}
    </motion.button>
  );
};

export default Button;

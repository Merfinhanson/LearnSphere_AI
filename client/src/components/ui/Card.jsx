import { motion } from "framer-motion";

const Card = ({ children, className = "", glowColor = "purple" }) => {
  const glowMap = {
    purple: "hover:shadow-purple-500/20 hover:border-purple-500/30",
    indigo: "hover:shadow-indigo-500/20 hover:border-indigo-500/30",
    cyan:   "hover:shadow-cyan-500/20   hover:border-cyan-500/30",
  };

  return (
    <motion.div
      whileHover={{ y: -4, transition: { type: "spring", stiffness: 400, damping: 22 } }}
      className={`
        relative overflow-hidden
        backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6
        shadow-lg transition-all duration-300
        ${glowMap[glowColor] ?? glowMap.purple}
        ${className}
      `}
    >
      {/* inner shimmer on hover */}
      <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100
                      bg-gradient-to-br from-white/5 to-transparent transition-opacity duration-500" />
      {children}
    </motion.div>
  );
};

export default Card;

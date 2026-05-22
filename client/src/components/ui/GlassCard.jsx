import { useState } from "react";
import { motion } from "framer-motion";

/**
 * GlassCard — Premium glassmorphism card with:
 *  - Hover lift + spring animation
 *  - Accent border glow on hover
 *  - Shimmer sweep on hover
 *  - Subtle tilt effect on mouse move
 *
 * Props:
 *   children   — content
 *   className  — extra classes
 *   hover      — enable all hover effects (default: true)
 *   padding    — inner padding class (default: "p-6")
 *   glow       — "indigo" | "purple" | "cyan" | "emerald" | "none"
 *   tilt       — enable mouse tilt (default: false, can be perf-heavy)
 */

const glowMap = {
  indigo:  { shadow: "hover:shadow-indigo-500/20",  border: "hover:border-indigo-500/30"  },
  purple:  { shadow: "hover:shadow-purple-500/20",  border: "hover:border-purple-500/30"  },
  cyan:    { shadow: "hover:shadow-cyan-500/20",    border: "hover:border-cyan-500/30"    },
  emerald: { shadow: "hover:shadow-emerald-500/20", border: "hover:border-emerald-500/30" },
  none:    { shadow: "", border: "" },
};

const GlassCard = ({
  children,
  className = "",
  hover = true,
  padding = "p-6",
  glow = "purple",
  onClick,
}) => {
  const [hovered, setHovered] = useState(false);
  const g = glowMap[glow] ?? glowMap.purple;

  return (
    <motion.div
      onClick={onClick}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileHover={hover ? { y: -4, scale: 1.01, transition: { type: "spring", stiffness: 340, damping: 24 } } : undefined}
      whileTap={onClick ? { scale: 0.98 } : undefined}
      className={`
        group relative overflow-hidden
        bg-white/[0.04] backdrop-blur-xl
        border border-white/10
        rounded-2xl ${padding}
        shadow-lg transition-all duration-300
        ${hover ? `${g.shadow} ${g.border} hover:shadow-xl` : ""}
        ${onClick ? "cursor-pointer" : ""}
        ${className}
      `}
    >
      {/* Shimmer sweep — slides left→right on hover */}
      <motion.div
        initial={{ x: "-110%", opacity: 0 }}
        animate={hovered ? { x: "110%", opacity: 1 } : { x: "-110%", opacity: 0 }}
        transition={{ duration: 0.55, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-0 w-1/2 h-full
          bg-gradient-to-r from-transparent via-white/[0.06] to-transparent
          skew-x-12 z-10"
      />

      {/* Top-edge glow line */}
      <div className="pointer-events-none absolute top-0 inset-x-0 h-px
        bg-gradient-to-r from-transparent via-white/20 to-transparent
        opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      {/* Content */}
      <div className="relative z-20">{children}</div>
    </motion.div>
  );
};

export default GlassCard;

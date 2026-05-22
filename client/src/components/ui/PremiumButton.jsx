import { useState, useRef } from "react";
import { motion } from "framer-motion";

/**
 * PremiumButton — Production-ready animated button.
 *
 * Shimmer: CSS ::before group-hover trigger (0.65s forwards — feels intentional).
 * Scale:   Framer-motion spring on hover / tap.
 * Ripple:  Click-origin circle expands + fades.
 * Glow:    Shadow intensifies on hover.
 * Icons:   Animate on hover (rotate left, slide right).
 *
 * Variants: "primary" | "secondary" | "ghost" | "danger"
 * Sizes:    "sm" | "md" | "lg"
 */

const SIZES = {
  sm: { pad: "px-4 py-2",   text: "text-xs", gap: "gap-1.5", iconSz: 13 },
  md: { pad: "px-6 py-2.5", text: "text-sm", gap: "gap-2",   iconSz: 15 },
  lg: { pad: "px-7 py-3.5", text: "text-base",gap: "gap-2.5",iconSz: 18 },
};

const VARIANTS = {
  primary: {
    wrap:   "bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 text-white",
    shadow: "shadow-lg shadow-cyan-500/20 hover:shadow-cyan-400/40",
    shimmer: true,
  },
  secondary: {
    wrap:   "bg-white/5 backdrop-blur-sm border border-white/10 text-white hover:bg-white/10 hover:border-white/20",
    shadow: "hover:shadow-white/5",
    shimmer: false,
  },
  ghost: {
    wrap:   "text-gray-400 hover:text-white hover:bg-white/5",
    shadow: "",
    shimmer: false,
  },
  danger: {
    wrap:   "bg-gradient-to-r from-red-500 to-rose-600 text-white",
    shadow: "shadow-lg shadow-red-500/25 hover:shadow-red-500/45",
    shimmer: true,
  },
};

const PremiumButton = ({
  children,
  variant = "primary",
  size = "md",
  icon: Icon,
  iconRight: IconRight,
  className = "",
  disabled = false,
  onClick,
  type = "button",
}) => {
  const [hovered, setHovered] = useState(false);
  const [ripples, setRipples] = useState([]);
  const btnRef = useRef(null);

  const s = SIZES[size]   ?? SIZES.md;
  const v = VARIANTS[variant] ?? VARIANTS.primary;

  const handleClick = (e) => {
    if (disabled) return;
    const rect = btnRef.current.getBoundingClientRect();
    const id   = Date.now();
    setRipples((prev) => [
      ...prev,
      { x: e.clientX - rect.left, y: e.clientY - rect.top, id },
    ]);
    setTimeout(() => setRipples((p) => p.filter((r) => r.id !== id)), 700);
    onClick?.(e);
  };

  return (
    <motion.button
      ref={btnRef}
      type={type}
      disabled={disabled}
      onHoverStart={() => !disabled && setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onClick={handleClick}
      whileHover={!disabled ? { scale: 1.05 } : undefined}
      whileTap={!disabled  ? { scale: 0.96 } : undefined}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
      className={`
        group
        relative overflow-hidden rounded-xl
        inline-flex items-center justify-center
        font-semibold select-none
        transition-all duration-300
        disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none
        ${s.pad} ${s.text} ${s.gap}
        ${v.wrap} ${v.shadow}
        ${className}
      `}
    >
      {/* ── CSS shimmer (hover-only, fires once = premium feel) ── */}
      {v.shimmer && <span className="btn-shimmer absolute inset-0 pointer-events-none" aria-hidden />}

      {/* ── Click ripple ── */}
      {ripples.map(({ x, y, id }) => (
        <motion.span
          key={id}
          aria-hidden
          initial={{ scale: 0, opacity: 0.35 }}
          animate={{ scale: 8, opacity: 0 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
          style={{ left: x, top: y, translateX: "-50%", translateY: "-50%" }}
          className="pointer-events-none absolute w-6 h-6 rounded-full bg-white/25"
        />
      ))}

      {/* ── Content ── */}
      <span className="relative z-10 inline-flex items-center gap-2">
        {Icon && (
          <motion.span
            animate={hovered ? { rotate: -10, scale: 1.18 } : { rotate: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 18 }}
            className="inline-flex"
          >
            <Icon size={s.iconSz} />
          </motion.span>
        )}

        {children}

        {IconRight && (
          <motion.span
            animate={hovered ? { x: 3 } : { x: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 18 }}
            className="inline-flex"
          >
            <IconRight size={s.iconSz} />
          </motion.span>
        )}
      </span>
    </motion.button>
  );
};

export default PremiumButton;

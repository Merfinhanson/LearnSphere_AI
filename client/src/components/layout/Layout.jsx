import { useEffect, useRef } from 'react';
import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import ModernNavbar from './ModernNavbar';

/**
 * Layout — premium dark SaaS shell.
 *
 * Layers (bottom → top):
 *  1. Background gradient  (#0B0F1A → #111827 → #0B0F1A)
 *  2. Floating animated glow orbs  (purple, cyan, indigo)
 *  3. Noise texture overlay        (subtle depth / grain)
 *  4. Navbar
 *  5. Main content (z-10)
 */

/* Orb config */
const ORBS = [
  { color: "bg-purple-500/[0.18]", size: "w-[420px] h-[420px]", blur: "blur-[140px]", pos: "top-[-100px] left-[-100px]",  dur: 9,  delay: 0   },
  { color: "bg-cyan-500/[0.15]",   size: "w-[380px] h-[380px]", blur: "blur-[130px]", pos: "bottom-[-120px] right-[-80px]",dur: 11, delay: 1.5 },
  { color: "bg-indigo-600/[0.12]", size: "w-[280px] h-[280px]", blur: "blur-[110px]", pos: "top-1/2 left-1/3",            dur: 14, delay: 3   },
];

const FloatingOrb = ({ color, size, blur, pos, dur, delay }) => (
  <motion.div
    className={`absolute rounded-full pointer-events-none ${color} ${size} ${blur} ${pos}`}
    animate={{
      y:      [0, -28, 12, -18, 0],
      x:      [0,  12, -8,  16, 0],
      scale:  [1, 1.06, 0.96, 1.03, 1],
    }}
    transition={{
      duration: dur,
      repeat: Infinity,
      ease: "easeInOut",
      delay,
    }}
  />
);

const Layout = () => {
  return (
    <div
      className="min-h-screen text-white relative overflow-hidden"
      style={{ background: "linear-gradient(135deg, #0B0F1A 0%, #111827 45%, #0B0F1A 100%)" }}
    >
      {/* ── Layer 1: Floating glow orbs ── */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
        {ORBS.map((orb, i) => <FloatingOrb key={i} {...orb} />)}
      </div>

      {/* ── Layer 2: Noise texture overlay for depth ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.025] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "160px 160px",
        }}
      />

      {/* ── Layer 3: Navbar ── */}
      <ModernNavbar />

      {/* ── Layer 4: Page content ── */}
      <main className="relative z-10 px-6 md:px-10 py-8 max-w-7xl mx-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;

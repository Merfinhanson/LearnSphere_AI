import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import {
  Users, FileText, TrendingUp, BarChart3,
  Brain, Bell, Menu, X, Plus, Shield,
  Target, Zap, Sparkles, Search,
  ArrowUpRight, ArrowDownRight, ChevronRight
} from "lucide-react";

import GlassCard from "../components/ui/GlassCard";
import PremiumButton from "../components/ui/PremiumButton";
import PageTransition from "../components/ui/PageTransition";
import { SkeletonCard } from "../components/ui/Skeleton";
import ChartCard from "../components/dashboard/ChartCard";
import ActivityFeed from "../components/dashboard/ActivityFeed";

/* ── motion variants ─────────────────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.55, delay: i * 0.09, ease: [0.22, 1, 0.36, 1] },
  }),
};
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.09 } } };

/* ── stat card ───────────────────────────────────────────────── */
const ACCENT = {
  indigo:  { text: "text-indigo-400",  bg: "bg-indigo-500/10",  border: "border-indigo-500/20",  glow: "indigo"  },
  purple:  { text: "text-purple-400",  bg: "bg-purple-500/10",  border: "border-purple-500/20",  glow: "purple"  },
  cyan:    { text: "text-cyan-400",    bg: "bg-cyan-500/10",    border: "border-cyan-500/20",    glow: "cyan"    },
  emerald: { text: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20", glow: "emerald" },
};

const StatCard = ({ icon: Icon, title, value, delta, deltaUp, color, live, delay }) => {
  const c = ACCENT[color] ?? ACCENT.indigo;
  return (
    <motion.div custom={delay} variants={fadeUp} initial="hidden" animate="show" className="h-full">
      <GlassCard glow={c.glow} className="h-full">
        <div className="flex justify-between items-start mb-5">
          <motion.div
            whileHover={{ scale: 1.12, rotate: -8, transition: { type: "spring", stiffness: 400, damping: 18 } }}
            className={`p-2.5 rounded-xl border ${c.bg} ${c.border} ${c.text}`}
          >
            <Icon size={20} />
          </motion.div>
          {live && (
            <span className="flex items-center gap-1.5 text-xs font-medium text-gray-500
              bg-white/5 border border-white/10 rounded-full px-2.5 py-1">
              <motion.span
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className={`w-1.5 h-1.5 rounded-full ${c.text.replace("text-", "bg-")}`}
              />
              Live
            </span>
          )}
        </div>

        <h2 className="text-3xl font-semibold tracking-tight text-white mb-1">{value}</h2>
        <p className="text-gray-400 text-sm mb-3">{title}</p>

        {delta && (
          <motion.span
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: delay * 0.09 + 0.4 }}
            className={`inline-flex items-center gap-1 text-xs font-semibold ${deltaUp ? "text-emerald-400" : "text-red-400"}`}
          >
            {deltaUp ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
            {delta}
            <span className="text-gray-500 font-normal ml-0.5">vs last month</span>
          </motion.span>
        )}
      </GlassCard>
    </motion.div>
  );
};

/* ── quick action ────────────────────────────────────────────── */
const ActionTile = ({ icon: Icon, label, color, delay }) => (
  <motion.div
    custom={delay} variants={fadeUp} initial="hidden" animate="show"
    whileHover={{ y: -5, scale: 1.02, transition: { type: "spring", stiffness: 360, damping: 22 } }}
    whileTap={{ scale: 0.97 }}
    className="group flex flex-col items-center justify-center gap-3 p-6 rounded-2xl
      bg-white/[0.03] backdrop-blur-xl border border-white/[0.08]
      hover:bg-white/[0.07] hover:border-white/[0.16]
      hover:shadow-xl transition-all duration-300 cursor-pointer"
  >
    <motion.div
      whileHover={{ rotate: -10, scale: 1.15, transition: { type: "spring", stiffness: 400, damping: 16 } }}
      className={`p-3 rounded-xl bg-white/5 border border-white/8 ${color}`}
    >
      <Icon size={22} />
    </motion.div>
    <span className="text-sm text-gray-500 font-medium group-hover:text-white transition-colors duration-300">
      {label}
    </span>
  </motion.div>
);

/* ── input with glow focus ───────────────────────────────────── */
const GlowInput = ({ placeholder, className = "", children, type = "text" }) => {
  const [focused, setFocused] = useState(false);
  return (
    <div className={`relative ${className}`}>
      {children}
      <motion.div
        animate={focused ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.2 }}
        className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-indigo-500/50"
      />
      <input
        type={type}
        placeholder={placeholder}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="w-full pl-9 pr-4 py-2.5 rounded-xl
          bg-white/[0.04] border border-white/10
          text-white placeholder-gray-500 text-sm
          focus:outline-none focus:border-indigo-500/40
          transition-all duration-200"
      />
    </div>
  );
};

/* ── navbar ──────────────────────────────────────────────────── */
const Navbar = ({ scrolled, mobileOpen, setMobileOpen }) => {
  const navLinks = ["Dashboard", "Analytics", "Evaluations", "Students", "Settings"];
  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 inset-x-0 z-50 border-b transition-all duration-500 ${
        scrolled
          ? "backdrop-blur-2xl bg-[#0B0F1A]/88 border-white/10 shadow-xl shadow-purple-900/20"
          : "backdrop-blur-sm bg-transparent border-white/[0.04]"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <motion.div whileHover={{ scale: 1.04 }} className="flex items-center gap-3 cursor-pointer">
          <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-500
            shadow-lg shadow-purple-500/30">
            <Brain size={18} className="text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight">
            Evalora
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              AI
            </span>
          </span>
        </motion.div>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((n, i) => (
            <motion.button
              key={n}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className={`relative px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                n === "Dashboard"
                  ? "text-white bg-white/10"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {n}
              {n === "Dashboard" && (
                <motion.div
                  layoutId="nav-active"
                  className="absolute bottom-0 inset-x-3 h-[2px] rounded-full
                    bg-gradient-to-r from-indigo-500 to-cyan-500"
                />
              )}
            </motion.button>
          ))}
        </nav>

        {/* Right */}
        <div className="flex items-center gap-3">
          <motion.button
            whileHover={{ scale: 1.1, rotate: 8 }}
            whileTap={{ scale: 0.95 }}
            className="relative p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all"
          >
            <Bell size={18} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-500 rounded-full ring-2 ring-[#0B0F1A]" />
          </motion.button>

          <motion.div
            whileHover={{ scale: 1.08 }}
            className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-500
              flex items-center justify-center text-white text-xs font-bold
              shadow-lg shadow-purple-500/30 cursor-pointer"
          >
            AI
          </motion.div>

          <button
            className="md:hidden p-2 text-gray-400 hover:text-white transition-colors"
            onClick={() => setMobileOpen((v) => !v)}
          >
            <AnimatePresence mode="wait">
              <motion.span key={mobileOpen ? "x" : "menu"}
                initial={{ opacity: 0, rotate: -90 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: 90 }}
                transition={{ duration: 0.2 }}>
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden overflow-hidden bg-[#0B0F1A]/95 backdrop-blur-2xl border-t border-white/10"
          >
            <div className="px-6 py-4 space-y-1">
              {navLinks.map((n) => (
                <button key={n} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm
                  text-gray-400 hover:text-white hover:bg-white/5 transition-all">{n}</button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

/* ── stats & actions config ──────────────────────────────────── */
const STATS = [
  { title: "Total Students",  value: "2,847", delta: "+12.5%", deltaUp: true,  color: "indigo",  icon: Users,      live: true  },
  { title: "Evaluations",     value: "1,293", delta: "+8.3%",  deltaUp: true,  color: "purple",  icon: FileText,   live: false },
  { title: "Avg Score",       value: "84.2%", delta: "+3.1%",  deltaUp: true,  color: "cyan",    icon: TrendingUp, live: false },
  { title: "AI Accuracy",     value: "97.8%", delta: "-0.4%",  deltaUp: false, color: "emerald", icon: BarChart3,  live: true  },
];
const ACTIONS = [
  { label: "Upload Papers",      icon: FileText, color: "text-indigo-400"  },
  { label: "AI Study Agent",     icon: Brain,    color: "text-purple-400"  },
  { label: "Plagiarism Check",   icon: Shield,   color: "text-cyan-400"    },
  { label: "Performance Report", icon: Target,   color: "text-emerald-400" },
];

/* ── page ────────────────────────────────────────────────────── */
const SaasDashboard = () => {
  const [loading,    setLoading]    = useState(true);
  const [scrolled,   setScrolled]   = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showEmpty,  setShowEmpty]  = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <div
      className="min-h-screen text-white relative overflow-hidden"
      style={{ background: "linear-gradient(135deg, #0B0F1A 0%, #111827 45%, #0B0F1A 100%)" }}
    >
      {/* ambient orbs */}
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden" aria-hidden>
        {[
          { c: "bg-purple-500/[0.16]", s: "w-[380px] h-[380px]", b: "blur-[140px]", p: "top-[-80px] left-[-80px]",   dur: 9,  del: 0   },
          { c: "bg-cyan-500/[0.13]",   s: "w-[340px] h-[340px]", b: "blur-[120px]", p: "bottom-[-80px] right-[-80px]",dur: 11, del: 2   },
          { c: "bg-indigo-600/[0.10]", s: "w-[240px] h-[240px]", b: "blur-[100px]", p: "top-1/2 left-1/3",            dur: 14, del: 4   },
        ].map(({ c, s, b, p, dur, del }, i) => (
          <motion.div key={i}
            className={`absolute rounded-full ${c} ${s} ${b} ${p}`}
            animate={{ y: [0, -24, 10, -16, 0], x: [0, 10, -6, 14, 0], scale: [1, 1.06, 0.96, 1.03, 1] }}
            transition={{ duration: dur, repeat: Infinity, ease: "easeInOut", delay: del }}
          />
        ))}
        {/* noise texture */}
        <div className="absolute inset-0 opacity-[0.022] mix-blend-overlay"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            backgroundSize: "160px 160px",
          }}
        />
      </div>

      <Navbar scrolled={scrolled} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      <PageTransition>
        <main className="relative z-10 pt-24 pb-20">
          <div className="max-w-7xl mx-auto px-6 space-y-10">

            {/* ── header ── */}
            <motion.div variants={stagger} initial="hidden" animate="show"
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <motion.div variants={fadeUp}>
                <motion.p
                  initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1, duration: 0.4 }}
                  className="text-indigo-400 text-xs font-bold tracking-[0.2em] uppercase mb-2"
                >
                  Welcome back
                </motion.p>
                <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">
                  Dashboard
                </h1>
                <p className="text-gray-400 mt-1">Monitor your performance and insights</p>
              </motion.div>

              <motion.div variants={fadeUp} className="flex items-center gap-3 shrink-0">
                <PremiumButton variant="secondary" onClick={() => setShowEmpty((v) => !v)}>
                  {showEmpty ? "Show Data" : "Empty State"}
                </PremiumButton>
                <PremiumButton icon={Plus} iconRight={ChevronRight}>
                  New Evaluation
                </PremiumButton>
              </motion.div>
            </motion.div>

            {/* ── stats grid ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {loading
                ? Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)
                : STATS.map((s, i) => <StatCard key={s.title} {...s} delay={i} />)}
            </div>

            {/* ── chart + feed ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <motion.div custom={4} variants={fadeUp} initial="hidden" animate="show" className="lg:col-span-2">
                <ChartCard />
              </motion.div>
              <motion.div custom={5} variants={fadeUp} initial="hidden" animate="show">
                <ActivityFeed empty={showEmpty} />
              </motion.div>
            </div>

            {/* ── quick actions ── */}
            <div>
              <p className="text-sm text-gray-500 font-semibold tracking-widest uppercase mb-5">
                Quick Actions
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
                {ACTIONS.map(({ label, icon, color }, i) => (
                  <ActionTile key={label} label={label} icon={icon} color={color} delay={6 + i} />
                ))}
              </div>
            </div>

            {/* ── controls panel ── */}
            <motion.div custom={10} variants={fadeUp} initial="hidden" animate="show">
              <GlassCard glow="none" hover={false} padding="p-6">
                <div className="flex items-center gap-2 mb-5">
                  <motion.div whileHover={{ rotate: 20 }} transition={{ type: "spring", stiffness: 400, damping: 16 }}>
                    <Sparkles size={15} className="text-indigo-400" />
                  </motion.div>
                  <h2 className="text-white font-semibold tracking-tight text-sm">AI Evaluation Controls</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <GlowInput placeholder="Search students…">
                    <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none z-10" />
                  </GlowInput>

                  <div className="relative">
                    <motion.div className="absolute inset-0 rounded-xl ring-0 ring-indigo-500/0 hover:ring-1 hover:ring-indigo-500/30 transition-all duration-200 pointer-events-none" />
                    <select className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10
                      text-gray-400 text-sm cursor-pointer appearance-none
                      focus:outline-none focus:border-indigo-500/40 focus:ring-2 focus:ring-indigo-500/30
                      transition-all duration-200">
                      <option>All Subjects</option>
                      <option>Mathematics</option>
                      <option>Physics</option>
                      <option>Chemistry</option>
                    </select>
                  </div>

                  <div className="flex gap-2">
                    <PremiumButton icon={Zap} className="flex-1">Evaluate All</PremiumButton>
                    <PremiumButton variant="secondary" className="px-4">···</PremiumButton>
                  </div>
                </div>
              </GlassCard>
            </motion.div>

            {/* ── footer ── */}
            <motion.div custom={11} variants={fadeUp} initial="hidden" animate="show"
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pt-2">
              <span className="flex items-center gap-2 text-xs text-gray-500">
                <motion.span
                  animate={{ opacity: [1, 0.4, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-2 h-2 bg-emerald-400 rounded-full"
                />
                All systems operational
              </span>
              <span className="text-xs text-gray-500">
                Evalora AI v2.1.0 · © 2026 Evalora
              </span>
            </motion.div>

          </div>
        </main>
      </PageTransition>
    </div>
  );
};

export default SaasDashboard;

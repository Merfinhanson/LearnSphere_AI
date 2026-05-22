import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle, AlertCircle, Brain, Upload, Users, Star, Inbox, Activity
} from "lucide-react";
import GlassCard from "../ui/GlassCard";

const FEED = [
  { icon: CheckCircle, color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20", title: "Batch evaluation complete",  sub: "Physics — Semester 2 · 84 scripts",   time: "2m ago"  },
  { icon: AlertCircle, color: "text-amber-400",   bg: "bg-amber-500/10   border-amber-500/20",   title: "Plagiarism flagged",           sub: "3 submissions · Batch #47",           time: "14m ago" },
  { icon: Brain,       color: "text-indigo-400",  bg: "bg-indigo-500/10  border-indigo-500/20",  title: "AI model retrained",           sub: "Mathematics corpus updated",           time: "1h ago"  },
  { icon: Upload,      color: "text-purple-400",  bg: "bg-purple-500/10  border-purple-500/20",  title: "62 answer sheets uploaded",    sub: "Class XI — processed successfully",   time: "2h ago"  },
  { icon: Users,       color: "text-cyan-400",    bg: "bg-cyan-500/10    border-cyan-500/20",    title: "12 new students enrolled",    sub: "Class XI — Science stream",            time: "3h ago"  },
  { icon: Star,        color: "text-yellow-400",  bg: "bg-yellow-500/10  border-yellow-500/20",  title: "Top performer identified",    sub: "Arya Sharma — 98.4% aggregate",       time: "5h ago"  },
];

const itemVariants = {
  hidden: { opacity: 0, x: -16 },
  show:   { opacity: 1, x: 0,  transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } },
  exit:   { opacity: 0, x: 16, transition: { duration: 0.22 } },
};

const listVariants = {
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

const ActivityFeed = ({ empty = false }) => {
  const [hovered, setHovered] = useState(null);

  return (
    <GlassCard glow="indigo" className="h-full flex flex-col" hover={false} padding="p-0">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <Activity size={15} className="text-indigo-400" />
          <h2 className="text-white font-semibold tracking-tight">Recent Activity</h2>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
          <span className="text-xs text-gray-500">Live</span>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        <AnimatePresence mode="wait">
          {empty ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center justify-center py-14 text-center"
            >
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="p-5 rounded-2xl bg-white/5 border border-white/10 text-white/20 mb-4"
              >
                <Inbox size={32} />
              </motion.div>
              <p className="text-white/50 font-medium text-sm">No activity yet</p>
              <p className="text-gray-500 text-xs mt-1 max-w-[180px] leading-relaxed">
                Events and evaluations will appear here in real time
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="list"
              variants={listVariants}
              initial="hidden"
              animate="show"
              className="space-y-1"
            >
              {FEED.map(({ icon: Icon, color, bg, title, sub, time }, i) => (
                <motion.div
                  key={i}
                  variants={itemVariants}
                  onHoverStart={() => setHovered(i)}
                  onHoverEnd={() => setHovered(null)}
                  whileHover={{ x: 4, transition: { type: "spring", stiffness: 400, damping: 24 } }}
                  className="flex items-start gap-3 py-3 px-2 rounded-xl
                    border border-transparent
                    hover:bg-white/[0.03] hover:border-white/[0.06]
                    transition-colors duration-200 cursor-default"
                >
                  <motion.div
                    animate={hovered === i ? { scale: 1.12, rotate: -6 } : { scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 20 }}
                    className={`mt-0.5 p-2 rounded-lg border shrink-0 ${bg} ${color}`}
                  >
                    <Icon size={13} />
                  </motion.div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white/90 text-sm font-medium truncate leading-snug">{title}</p>
                    <p className="text-gray-500 text-xs mt-0.5 truncate">{sub}</p>
                  </div>
                  <span className="text-gray-500 text-xs shrink-0 mt-0.5 tabular-nums">{time}</span>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </GlassCard>
  );
};

export default ActivityFeed;

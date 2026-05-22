import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";
import GlassCard from "../ui/GlassCard";
import { TrendingUp } from "lucide-react";

const weeklyData = [
  { name: "Mon", score: 72, submissions: 30 },
  { name: "Tue", score: 85, submissions: 45 },
  { name: "Wed", score: 78, submissions: 35 },
  { name: "Thu", score: 91, submissions: 60 },
  { name: "Fri", score: 88, submissions: 50 },
  { name: "Sat", score: 94, submissions: 70 },
  { name: "Sun", score: 82, submissions: 40 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0B0F1A]/95 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3 shadow-2xl shadow-black/50">
      <p className="text-gray-500 text-xs mb-2 font-semibold tracking-wide uppercase">{label}</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2 text-sm">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-gray-400">{p.name}:</span>
          <span className="text-white font-semibold">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

const Legend = ({ items }) => (
  <div className="flex gap-5">
    {items.map(({ label, color }) => (
      <motion.span
        key={label}
        whileHover={{ scale: 1.05 }}
        className="flex items-center gap-1.5 text-xs text-gray-400 cursor-default select-none"
      >
        <span className="w-3 h-[3px] rounded-full inline-block" style={{ background: color }} />
        {label}
      </motion.span>
    ))}
  </div>
);

const ChartCard = () => (
  <GlassCard glow="purple" className="h-full">
    <div className="flex items-start justify-between mb-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <TrendingUp size={16} className="text-purple-400" />
          <h2 className="text-white font-semibold tracking-tight">Weekly Performance</h2>
        </div>
        <p className="text-gray-400 text-sm">Score vs. Submissions this week</p>
      </div>
      <Legend items={[
        { label: "Score",       color: "#a855f7" },
        { label: "Submissions", color: "#06b6d4" },
      ]} />
    </div>

    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={weeklyData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
          <defs>
            <linearGradient id="gradScore2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#a855f7" stopOpacity={0.40} />
              <stop offset="95%" stopColor="#a855f7" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="gradSubs2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#06b6d4" stopOpacity={0.30} />
              <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="4 4" stroke="rgba(255,255,255,0.04)" />
          <XAxis dataKey="name" tick={{ fill: "rgba(156,163,175,0.7)", fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "rgba(156,163,175,0.7)", fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: "rgba(255,255,255,0.06)", strokeWidth: 1 }} />
          <Area type="monotone" dataKey="score"       name="Score"       stroke="#a855f7" strokeWidth={2.5} fill="url(#gradScore2)" dot={false} activeDot={{ r: 5, fill: "#a855f7", strokeWidth: 0, filter: "drop-shadow(0 0 6px #a855f7)" }} />
          <Area type="monotone" dataKey="submissions" name="Submissions" stroke="#06b6d4" strokeWidth={2.5} fill="url(#gradSubs2)"  dot={false} activeDot={{ r: 5, fill: "#06b6d4", strokeWidth: 0, filter: "drop-shadow(0 0 6px #06b6d4)" }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  </GlassCard>
);

export default ChartCard;

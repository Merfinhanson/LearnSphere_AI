import { motion } from "framer-motion";
import Card from "../ui/Card";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

const colorMap = {
  indigo: { icon: "text-indigo-400", dot: "bg-indigo-400", ring: "ring-indigo-400/20" },
  purple: { icon: "text-purple-400", dot: "bg-purple-400", ring: "ring-purple-400/20" },
  cyan:   { icon: "text-cyan-400",   dot: "bg-cyan-400",   ring: "ring-cyan-400/20"   },
  emerald:{ icon: "text-emerald-400",dot: "bg-emerald-400",ring: "ring-emerald-400/20"},
};

const StatCard = ({
  icon: Icon,
  title,
  value,
  delta,
  deltaUp = true,
  color = "indigo",
  live = false,
}) => {
  const c = colorMap[color] ?? colorMap.indigo;

  return (
    <Card glowColor={color === "emerald" ? "cyan" : color}>
      <div className="flex justify-between items-start mb-5">
        <div className={`p-2.5 rounded-xl bg-white/5 border border-white/10 ${c.icon}`}>
          <Icon size={20} />
        </div>
        {live && (
          <span className={`flex items-center gap-1.5 text-xs font-semibold text-white/40 ring-1 ${c.ring} rounded-full px-2.5 py-1`}>
            <span className={`w-1.5 h-1.5 rounded-full ${c.dot} animate-pulse`} />
            Live
          </span>
        )}
      </div>

      <h2 className="text-3xl font-bold text-white tracking-tight mb-1">{value}</h2>
      <p className="text-white/50 text-sm mb-3">{title}</p>

      {delta && (
        <span className={`inline-flex items-center gap-1 text-xs font-semibold ${deltaUp ? "text-emerald-400" : "text-red-400"}`}>
          {deltaUp ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
          {delta}
          <span className="text-white/30 font-normal ml-0.5">vs last month</span>
        </span>
      )}
    </Card>
  );
};

export default StatCard;

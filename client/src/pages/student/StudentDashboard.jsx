import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Legend, Cell, ResponsiveContainer, BarChart, Bar,
} from 'recharts';
import { TrendingUp, TrendingDown, Award, BookOpen, Target, Activity, Sparkles, Zap, Upload, Plus } from 'lucide-react';
import * as studentService from '../../services/studentService';
import Loader from '../../components/ui/Loader';
import ChartCard from '../../components/ui/ChartCard';
import { useAuth } from '../../context/AuthContext';
import { isDemoAccount, getFreshData, getWelcomeMessage, getDashboardSubtitle } from '../../utils/demoUtils';

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="px-4 py-3 rounded-xl shadow-xl" style={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(99,102,241,0.3)' }}>
        <p className="text-slate-400 text-xs font-medium mb-1">{label}</p>
        <p className="text-indigo-300 text-lg font-bold">{payload[0].value}%</p>
      </div>
    );
  }
  return null;
};

const mockDashboardData = {
  totalMarks: 415, averageScore: 83, totalEvaluations: 6,
  subjects: [
    { name: 'Mathematics', marks: 85, totalMarks: 100, percentage: 85 },
    { name: 'Physics', marks: 72, totalMarks: 100, percentage: 72 },
    { name: 'Chemistry', marks: 90, totalMarks: 100, percentage: 90 },
    { name: 'Biology', marks: 78, totalMarks: 100, percentage: 78 },
    { name: 'Computer Science', marks: 92, totalMarks: 100, percentage: 92 },
    { name: 'English', marks: 88, totalMarks: 100, percentage: 88 },
  ],
  scoreProgression: [
    { date: 'Jan 3', score: 92 }, { date: 'Jan 5', score: 78 },
    { date: 'Jan 8', score: 90 }, { date: 'Jan 10', score: 72 }, { date: 'Jan 15', score: 85 },
  ],
  subjectDistribution: [
    { subject: 'Math', score: 85 }, { subject: 'Physics', score: 72 },
    { subject: 'Chemistry', score: 90 }, { subject: 'Biology', score: 78 },
    { subject: 'CS', score: 92 }, { subject: 'English', score: 88 },
  ],
};

const StatMini = ({ icon: Icon, label, value, color, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay }}
    whileHover={{ scale: 1.02, y: -3 }}
    className="relative rounded-2xl p-5 overflow-hidden group cursor-pointer"
    style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(99,102,241,0.15)', backdropFilter: 'blur(12px)' }}
  >
    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      style={{ background: `linear-gradient(135deg, ${color}10, transparent)` }} />
    <div className="relative z-10">
      <div className="flex items-center justify-between mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: `${color}20`, border: `1px solid ${color}30` }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
      </div>
      <p className="text-2xl font-black text-white mb-1" style={{ fontFamily: 'Sora, sans-serif' }}>{value}</p>
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">{label}</p>
    </div>
  </motion.div>
);

const StudentDashboard = () => {
  const { user } = useAuth();
  const isDemo = isDemoAccount(user);
  const [data, setData] = useState(() => {
    // Use demo data for demo accounts, fresh data for real accounts
    return isDemo ? mockDashboardData : getFreshData('studentDashboard');
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Only fetch real data for demo accounts or if user requests it
    if (isDemo) {
      const controller = new AbortController();
      studentService.getDashboard(controller.signal)
        .then((realData) => {
          if (realData && (realData.subjects || realData.averageScore)) setData(realData);
        })
        .catch(() => {});
      return () => controller.abort();
    }
  }, [isDemo]);

  if (loading) return <Loader />;

  const subjects = data?.subjects ?? [];
  const avgScore = subjects.length > 0
    ? Math.round(subjects.reduce((s, sub) => s + ((sub.marks || 0) / (sub.totalMarks || 1)) * 100, 0) / subjects.length)
    : data?.averageScore ?? 0;

  const gradeLabel = avgScore >= 90 ? 'Outstanding' : avgScore >= 80 ? 'Excellent' : avgScore >= 70 ? 'Good' : 'Improving';
  const gradeColor = avgScore >= 90 ? '#10b981' : avgScore >= 80 ? '#6366f1' : avgScore >= 70 ? '#f59e0b' : '#ef4444';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen p-6 space-y-6"
    >
      {/* Hero Header */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative rounded-3xl p-7 overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(139,92,246,0.1) 50%, rgba(6,182,212,0.08) 100%)',
          border: '1px solid rgba(99,102,241,0.2)',
        }}
      >
        <div className="absolute inset-0 opacity-30"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(99,102,241,0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(139,92,246,0.2) 0%, transparent 40%)' }} />
        <div className="relative z-10 flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">Student Dashboard</span>
            </div>
            <h1 className="text-3xl font-black text-white mb-1" style={{ fontFamily: 'Sora, sans-serif' }}>
              {getWelcomeMessage(user)}
            </h1>
            <p className="text-slate-400 text-sm font-medium">{getDashboardSubtitle(user)}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-center px-5 py-3 rounded-2xl" style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.25)' }}>
              <p className="text-3xl font-black" style={{ color: gradeColor, fontFamily: 'Sora, sans-serif' }}>{avgScore}%</p>
              <p className="text-xs font-semibold text-slate-400 mt-0.5">{gradeLabel}</p>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
              <Activity className="w-4 h-4 text-emerald-400" />
              <span className="text-emerald-400 text-xs font-bold">Active</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatMini icon={Award} label="Total Marks" value={data?.totalMarks ?? 0} color="#6366f1" delay={0.1} />
        <StatMini icon={Target} label="Average Score" value={`${avgScore}%`} color="#10b981" delay={0.15} />
        <StatMini icon={BookOpen} label="Evaluations" value={data?.totalEvaluations ?? 0} color="#8b5cf6" delay={0.2} />
        <StatMini
          icon={data?.performanceTrend === 'up' ? TrendingUp : TrendingDown}
          label="Trend"
          value={data?.performanceTrend === 'up' ? 'Rising' : 'Stable'}
          color={data?.performanceTrend === 'up' ? '#10b981' : '#f59e0b'}
          delay={0.25}
        />
      </div>

      {/* New User Getting Started Section */}
      {!isDemo && (!data?.subjects || data.subjects.length === 0) && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="rounded-2xl p-8 text-center"
          style={{ 
            background: 'linear-gradient(135deg, rgba(16,185,129,0.1) 0%, rgba(6,182,212,0.08) 100%)', 
            border: '1px solid rgba(16,185,129,0.2)' 
          }}
        >
          <div className="max-w-md mx-auto">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
              <Upload className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2" style={{ fontFamily: 'Sora, sans-serif' }}>
              Ready to Get Started? 🚀
            </h3>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed">
              Your dashboard is ready! Ask your teacher to upload your first evaluation to see your performance analytics and insights.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold rounded-xl shadow-lg transition-all duration-200 flex items-center justify-center gap-2"
              >
                <BookOpen className="w-4 h-4" />
                View Study Resources
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-6 py-3 bg-slate-700/50 hover:bg-slate-600/50 text-slate-300 font-semibold rounded-xl border border-slate-600/50 transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Learn More
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Subject Performance */}
      {subjects.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="rounded-2xl p-6"
          style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(99,102,241,0.15)', backdropFilter: 'blur(12px)' }}
        >
          <div className="flex items-center gap-2 mb-5">
            <Zap className="w-4 h-4 text-amber-400" />
            <h2 className="text-base font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>Subject Performance</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {subjects.map((sub, i) => {
              const pct = Math.round((sub.marks / sub.totalMarks) * 100);
              const col = pct >= 90 ? '#10b981' : pct >= 80 ? '#6366f1' : pct >= 70 ? '#f59e0b' : '#ef4444';
              return (
                <motion.div
                  key={sub.name}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.05 * i + 0.3 }}
                  className="text-center p-3 rounded-xl"
                  style={{ background: `${col}10`, border: `1px solid ${col}25` }}
                >
                  <p className="text-xl font-black mb-1" style={{ color: col, fontFamily: 'Sora, sans-serif' }}>{pct}%</p>
                  <p className="text-xs text-slate-400 font-medium leading-tight">{sub.name}</p>
                  <div className="mt-2 h-1 rounded-full overflow-hidden" style={{ background: `${col}20` }}>
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: col }}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, delay: 0.1 * i + 0.5 }}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ChartCard title="Score Progression" subtitle="Performance over time" isEmpty={!data?.scoreProgression?.length}>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={data?.scoreProgression ?? []} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'Inter' }} stroke="transparent" />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} stroke="transparent" domain={[0, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="score" stroke="url(#lineGrad)" strokeWidth={3}
                dot={{ fill: '#6366f1', strokeWidth: 2, r: 5, stroke: '#1e1b4b' }}
                activeDot={{ r: 7, fill: '#8b5cf6', stroke: '#1e1b4b', strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Subject Distribution" subtitle="Score breakdown by subject" isEmpty={!data?.subjectDistribution?.length}>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={data?.subjectDistribution ?? []} dataKey="score" nameKey="subject"
                cx="45%" cy="50%" outerRadius={90} innerRadius={45} paddingAngle={3}>
                {(data?.subjectDistribution ?? []).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '12px', color: '#e2e8f0' }} />
              <Legend wrapperStyle={{ color: '#64748b', fontSize: '11px', fontFamily: 'Inter' }} verticalAlign="middle" align="right" layout="vertical" />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Bar chart */}
      <ChartCard title="Subject Score Comparison" subtitle="Side-by-side subject analysis" isEmpty={!data?.subjectDistribution?.length}>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data?.subjectDistribution ?? []} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
            <XAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11 }} stroke="transparent" />
            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} stroke="transparent" domain={[0, 100]} />
            <Tooltip contentStyle={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '12px', color: '#e2e8f0' }} />
            <Bar dataKey="score" fill="url(#barGrad)" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </motion.div>
  );
};

export default StudentDashboard;

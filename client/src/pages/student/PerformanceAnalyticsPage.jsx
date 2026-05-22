import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
  BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import * as studentService from '../../services/studentService';
import { useAuth } from '../../context/AuthContext';
import { isDemoAccount, getFreshData } from '../../utils/demoUtils';
import Loader from '../../components/ui/Loader';
import { TrendingUp, Brain, Target, Award, Activity, BarChart3, CheckCircle, AlertCircle, Download, RefreshCw, BookOpen, Trophy, Sparkles, Upload } from 'lucide-react';

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'];

const mockData = {
  weakAreas: ['Physics', 'Biology'],
  strongAreas: ['Mathematics', 'Computer Science'],
  performanceHistory: [
    { date: 'Jan 15', score: 85, subject: 'Mathematics', marks: 85, totalMarks: 100 },
    { date: 'Jan 10', score: 72, subject: 'Physics', marks: 72, totalMarks: 100 },
    { date: 'Jan 8', score: 90, subject: 'Chemistry', marks: 90, totalMarks: 100 },
    { date: 'Jan 5', score: 78, subject: 'Biology', marks: 78, totalMarks: 100 },
    { date: 'Jan 3', score: 92, subject: 'Computer Science', marks: 92, totalMarks: 100 },
  ],
  comparisonData: [
    { name: 'Math', score: 85 }, { name: 'Physics', score: 72 },
    { name: 'Chemistry', score: 90 }, { name: 'Biology', score: 78 },
    { name: 'CS', score: 92 },
  ],
};

const ChartTooltip = ({ active, payload, label }) => {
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

const PerformanceAnalyticsPage = () => {
  const { user } = useAuth();
  const isDemo = isDemoAccount(user);
  const [data, setData] = useState(() => {
    return isDemo ? mockData : {
      weakAreas: [],
      strongAreas: [],
      performanceHistory: [],
      comparisonData: []
    };
  });
  const [loading, setLoading] = useState(false);
  const [chartType, setChartType] = useState('area');

  useEffect(() => {
    if (!isDemo) {
      // Only fetch real data for non-demo accounts
      const controller = new AbortController();
      setLoading(true);
      studentService.getAnalytics(controller.signal)
        .then((result) => { 
          if (result && (result.performanceHistory || result.comparisonData)) {
            setData(result);
          }
        })
        .catch(() => {
          // Keep empty state for real accounts on error
        })
        .finally(() => setLoading(false));
      return () => controller.abort();
    }
  }, [isDemo]);

  if (loading) return <Loader />;

  const { weakAreas = [], strongAreas = [], performanceHistory = [], comparisonData = [] } = data;
  const avgScore = performanceHistory.length > 0 ? Math.round(performanceHistory.reduce((s, i) => s + i.score, 0) / performanceHistory.length) : 0;
  const highestScore = performanceHistory.length > 0 ? Math.max(...performanceHistory.map(i => i.score)) : 0;

  const radarData = comparisonData.map(item => ({ subject: item.name, score: item.score, fullMark: 100 }));

  const chartTypes = [
    { type: 'area', icon: TrendingUp, label: 'Area' },
    { type: 'line', icon: Activity, label: 'Line' },
    { type: 'bar', icon: BarChart3, label: 'Bar' },
    { type: 'radar', icon: Target, label: 'Radar' },
  ];

  return (
    <div className="min-h-screen p-6 space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">Analytics</span>
          </div>
          <h1 className="text-2xl font-black text-white" style={{ fontFamily: 'Sora, sans-serif', background: 'linear-gradient(135deg, #e2e8f0, #a5b4fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Performance Analytics
          </h1>
          <p className="text-slate-500 text-sm font-medium mt-0.5">Deep insights into your learning journey</p>
        </div>
        <div className="flex items-center gap-2">
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            className="p-2.5 rounded-xl text-slate-400 hover:text-white transition-all"
            style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)' }}>
            <Download className="w-4 h-4" />
          </motion.button>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            className="p-2.5 rounded-xl text-slate-400 hover:text-white transition-all"
            style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)' }}>
            <RefreshCw className="w-4 h-4" />
          </motion.button>
        </div>
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Evaluations', value: performanceHistory.length, icon: BookOpen, accent: '#6366f1' },
          { label: 'Average Score', value: `${avgScore}%`, icon: Target, accent: '#10b981' },
          { label: 'Highest Score', value: `${highestScore}%`, icon: Trophy, accent: '#f59e0b' },
          { label: 'Subjects', value: comparisonData.length, icon: Brain, accent: '#8b5cf6' },
        ].map(({ label, value, icon: Icon, accent }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i + 0.1 }}
            whileHover={{ scale: 1.02, y: -2 }}
            className="relative rounded-2xl p-5 overflow-hidden"
            style={{ background: 'rgba(15,23,42,0.7)', border: `1px solid ${accent}20`, backdropFilter: 'blur(12px)' }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
              style={{ background: `${accent}15`, border: `1px solid ${accent}25` }}>
              <Icon className="w-5 h-5" style={{ color: accent }} />
            </div>
            <p className="text-2xl font-black text-white mb-1" style={{ fontFamily: 'Sora, sans-serif' }}>{value}</p>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">{label}</p>
          </motion.div>
        ))}
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { title: 'Strong Areas', items: strongAreas, icon: CheckCircle, color: '#10b981', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.15)', itemBg: 'rgba(16,185,129,0.1)', itemBorder: 'rgba(16,185,129,0.2)', itemColor: '#10b981' },
          { title: 'Areas to Improve', items: weakAreas, icon: AlertCircle, color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.15)', itemBg: 'rgba(245,158,11,0.1)', itemBorder: 'rgba(245,158,11,0.2)', itemColor: '#f59e0b' },
        ].map(({ title, items, icon: Icon, color, bg, border, itemBg, itemBorder, itemColor }) => (
          <motion.div key={title} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="rounded-2xl p-5" style={{ background: bg, border: `1px solid ${border}`, backdropFilter: 'blur(12px)' }}>
            <div className="flex items-center gap-2 mb-4">
              <Icon className="w-4 h-4" style={{ color }} />
              <h3 className="text-sm font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>{title}</h3>
            </div>
            {items.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">{title === 'Strong Areas' ? 'Keep working to identify your strengths!' : '🎉 No areas need improvement!'}</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {items.map((area, i) => (
                  <motion.span key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold"
                    style={{ color: itemColor, background: itemBg, border: `1px solid ${itemBorder}` }}>
                    {area}
                  </motion.span>
                ))}
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Main Chart */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="rounded-2xl p-6"
        style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(99,102,241,0.15)', backdropFilter: 'blur(12px)' }}>
        <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
          <div>
            <h2 className="text-base font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>Performance Visualization</h2>
            <p className="text-xs text-slate-500 mt-0.5">Switch between chart types for different perspectives</p>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-xl" style={{ background: 'rgba(10,15,30,0.8)', border: '1px solid rgba(99,102,241,0.15)' }}>
            {chartTypes.map(({ type, icon: Icon, label }) => (
              <button key={type} onClick={() => setChartType(type)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                style={{
                  background: chartType === type ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'transparent',
                  color: chartType === type ? 'white' : '#64748b',
                }}>
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:block">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {performanceHistory.length === 0 ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              {isDemo ? (
                <>
                  <Activity className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-500 text-sm">No performance data available</p>
                </>
              ) : (
                <>
                  <Trophy className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-slate-300 mb-2">Start Your Analytics Journey! 📊</h3>
                  <p className="text-slate-500 text-sm mb-4">Take your first evaluation to see detailed performance analytics and insights here.</p>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => window.location.href = '/student/dashboard'}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white transition-all"
                    style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 6px 20px rgba(99,102,241,0.3)' }}
                  >
                    <Upload className="w-4 h-4" />
                    Get Started
                  </motion.button>
                </>
              )}
            </div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            {chartType === 'area' ? (
              <AreaChart data={performanceHistory}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} stroke="transparent" />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} stroke="transparent" domain={[0, 100]} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={3} fill="url(#areaGrad)" dot={{ fill: '#6366f1', r: 5, stroke: '#1e1b4b', strokeWidth: 2 }} />
              </AreaChart>
            ) : chartType === 'line' ? (
              <LineChart data={performanceHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} stroke="transparent" />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} stroke="transparent" domain={[0, 100]} />
                <Tooltip content={<ChartTooltip />} />
                <Line type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={3} dot={{ fill: '#8b5cf6', r: 5, stroke: '#1e1b4b', strokeWidth: 2 }} />
              </LineChart>
            ) : chartType === 'bar' ? (
              <BarChart data={comparisonData}>
                <defs>
                  <linearGradient id="barGrad2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} stroke="transparent" />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} stroke="transparent" domain={[0, 100]} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="score" fill="url(#barGrad2)" radius={[8, 8, 0, 0]} />
              </BarChart>
            ) : (
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(99,102,241,0.15)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} />
                <Radar name="Score" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} />
                <Tooltip content={<ChartTooltip />} />
              </RadarChart>
            )}
          </ResponsiveContainer>
        )}
      </motion.div>

      {/* Score Distribution + Recent */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="rounded-2xl p-6"
          style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(99,102,241,0.15)', backdropFilter: 'blur(12px)' }}>
          <h3 className="text-base font-bold text-white mb-4" style={{ fontFamily: 'Sora, sans-serif' }}>Score Distribution</h3>
          {performanceHistory.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-8">No data available</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={[
                  { name: 'Outstanding (90+)', value: performanceHistory.filter(s => s.score >= 90).length },
                  { name: 'Excellent (80-89)', value: performanceHistory.filter(s => s.score >= 80 && s.score < 90).length },
                  { name: 'Good (70-79)', value: performanceHistory.filter(s => s.score >= 70 && s.score < 80).length },
                  { name: 'Below 70', value: performanceHistory.filter(s => s.score < 70).length },
                ].filter(d => d.value > 0)} cx="50%" cy="50%" outerRadius={80} innerRadius={35} paddingAngle={3} dataKey="value">
                  {COLORS.map((color, i) => <Cell key={i} fill={color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '12px', color: '#e2e8f0' }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="rounded-2xl p-6"
          style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(99,102,241,0.15)', backdropFilter: 'blur(12px)' }}>
          <h3 className="text-base font-bold text-white mb-4" style={{ fontFamily: 'Sora, sans-serif' }}>Recent Performance</h3>
          <div className="space-y-2.5">
            {performanceHistory.slice(-5).reverse().map((item, i) => {
              const col = item.score >= 90 ? '#10b981' : item.score >= 80 ? '#6366f1' : item.score >= 70 ? '#f59e0b' : '#ef4444';
              return (
                <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                  className="flex items-center justify-between p-3 rounded-xl"
                  style={{ background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.1)' }}>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
                      style={{ background: `${col}15`, border: `1px solid ${col}25` }}>
                      {item.score >= 90 ? '🏆' : item.score >= 80 ? '⭐' : item.score >= 70 ? '📊' : '📚'}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{item.subject}</p>
                      <p className="text-xs text-slate-500">{item.date}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-black" style={{ color: col, fontFamily: 'Sora, sans-serif' }}>{item.score}%</p>
                    <p className="text-xs text-slate-500">{item.marks}/{item.totalMarks}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PerformanceAnalyticsPage;

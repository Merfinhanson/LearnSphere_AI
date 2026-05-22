import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend, ResponsiveContainer,
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell
} from 'recharts';
import * as studentService from '../../services/studentService';
import Loader from '../../components/ui/Loader';
import {
  TrendingUp, Calendar, Award, Target, Brain,
  Star, Activity, BarChart3, PieChart as PieChartIcon,
  CheckCircle, AlertCircle, Zap
} from 'lucide-react';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];

const StatCard = ({ title, value, icon: Icon, color, subtitle, trend }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="glass-dark rounded-2xl p-5 border border-indigo-500/20"
  >
    <div className="flex items-start justify-between mb-3">
      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      {trend !== undefined && (
        <div className={`flex items-center gap-1 text-xs ${trend >= 0 ? 'text-green-400' : 'text-red-400'}`}>
          <TrendingUp className={`w-3 h-3 ${trend < 0 ? 'rotate-180' : ''}`} />
          <span>{Math.abs(trend)}%</span>
        </div>
      )}
    </div>
    <p className="text-slate-400 text-xs mb-1">{title}</p>
    <p className="text-2xl font-bold text-white">{value}</p>
    {subtitle && <p className="text-slate-500 text-xs mt-1">{subtitle}</p>}
  </motion.div>
);

const MemoryAgentPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({});
  const [chartType, setChartType] = useState('bar');

  useEffect(() => {
    const controller = new AbortController();
    studentService.getAnalytics(controller.signal)
      .then((result) => {
        setData(result);
        const history = result?.performanceHistory ?? [];
        const scores = history.map(r => r.score || 0);
        const improvementRate = history.length >= 2
          ? Math.round(((scores[scores.length - 1] - scores[0]) / (scores[0] || 1)) * 100)
          : 0;
        setStats({
          totalEvaluations: history.length,
          highestScore: scores.length > 0 ? Math.max(...scores) : 0,
          averageScore: scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
          improvementRate,
        });
      })
      .catch((err) => {
        if (err.name !== 'AbortError' && err.name !== 'CanceledError') setError(err.message);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  if (loading) return <Loader />;
  if (error) return (
    <div className="flex items-center justify-center p-12">
      <div className="text-center">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
        <p className="text-red-400">{error}</p>
      </div>
    </div>
  );

  const performanceHistory = data?.performanceHistory ?? [];
  const comparisonData = data?.comparisonData ?? [];

  const getChartData = () => {
    if (chartType === 'pie') return comparisonData.map(i => ({ name: i.name, value: i.score }));
    if (chartType === 'area') return comparisonData.map(i => ({ name: i.name, score: i.score, previous: i.previousScore || 0 }));
    return comparisonData;
  };

  const tooltipStyle = { contentStyle: { backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }, labelStyle: { color: '#cbd5e1' } };

  return (
    <div className="p-6 space-y-6">
      {/* Page title */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Performance Analytics</h1>
            <p className="text-slate-400 text-sm">Track your learning progress</p>
          </div>
        </div>
        {/* Chart type switcher */}
        <div className="flex items-center gap-1 bg-slate-800/60 rounded-lg p-1">
          {[{ type: 'bar', icon: BarChart3 }, { type: 'line', icon: Activity }, { type: 'area', icon: BarChart3 }, { type: 'pie', icon: PieChartIcon }].map(({ type, icon: Icon }) => (
            <button
              key={type}
              onClick={() => setChartType(type)}
              className={`p-2 rounded-md transition-all ${chartType === type ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-700/50'}`}
            >
              <Icon className="w-4 h-4" />
            </button>
          ))}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Evaluations" value={stats.totalEvaluations || 0} icon={Calendar} color="from-blue-500 to-cyan-500" subtitle="Completed" />
        <StatCard title="Highest Score" value={`${stats.highestScore || 0}%`} icon={Award} color="from-green-500 to-emerald-500" subtitle="Personal best" trend={stats.improvementRate} />
        <StatCard title="Average Score" value={`${stats.averageScore || 0}%`} icon={Target} color="from-purple-500 to-pink-500" subtitle="Overall" />
        <StatCard title="Improvement" value={`${stats.improvementRate || 0}%`} icon={TrendingUp} color="from-yellow-500 to-orange-500" subtitle="Since first eval" />
      </div>

      {/* Recent evaluations */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4">Recent Evaluations</h2>
        {performanceHistory.length === 0 ? (
          <div className="glass-dark rounded-2xl p-10 text-center border border-indigo-500/20">
            <Calendar className="w-12 h-12 text-slate-500 mx-auto mb-3" />
            <p className="text-slate-400">No evaluation history yet.</p>
            <p className="text-slate-500 text-sm mt-1">Complete evaluations to see your performance trends.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {performanceHistory.map((record, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="glass-dark rounded-xl p-4 border border-indigo-500/20 hover:border-indigo-500/40 transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-white font-semibold">{record.subject}</h4>
                  <span className="text-lg">{record.score >= 80 ? '🎉' : record.score >= 60 ? '👍' : '💪'}</span>
                </div>
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-2xl font-bold text-white">{record.score}%</p>
                    <p className="text-xs text-slate-400">{record.marks}/{record.totalMarks}</p>
                  </div>
                  <p className="text-xs text-slate-500">{new Date(record.date).toLocaleDateString()}</p>
                </div>
                <div className="mt-3 w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${record.score}%` }}
                    transition={{ duration: 1, delay: 0.3 }}
                    className={`h-full ${record.score >= 80 ? 'bg-green-500' : record.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Comparison chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-dark rounded-2xl p-6 border border-indigo-500/20"
      >
        <h3 className="text-lg font-semibold text-white mb-4">Performance Comparison</h3>
        {comparisonData.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            {chartType === 'bar' ? (
              <BarChart data={getChartData()}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip {...tooltipStyle} />
                <Legend wrapperStyle={{ color: '#cbd5e1' }} />
                <Bar dataKey="score" fill="#6366f1" radius={[6, 6, 0, 0]} />
                {comparisonData[0]?.previousScore && <Bar dataKey="previousScore" fill="#8b5cf6" radius={[6, 6, 0, 0]} />}
              </BarChart>
            ) : chartType === 'line' ? (
              <LineChart data={getChartData()}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip {...tooltipStyle} />
                <Legend wrapperStyle={{ color: '#cbd5e1' }} />
                <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={3} dot={{ fill: '#6366f1', r: 5 }} />
                {comparisonData[0]?.previousScore && <Line type="monotone" dataKey="previousScore" stroke="#8b5cf6" strokeWidth={3} dot={{ fill: '#8b5cf6', r: 5 }} />}
              </LineChart>
            ) : chartType === 'area' ? (
              <AreaChart data={getChartData()}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip {...tooltipStyle} />
                <Legend wrapperStyle={{ color: '#cbd5e1' }} />
                <Area type="monotone" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.4} />
                <Area type="monotone" dataKey="previous" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.4} />
              </AreaChart>
            ) : (
              <PieChart>
                <Pie data={getChartData()} cx="50%" cy="50%" outerRadius={100} dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {getChartData().map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip {...tooltipStyle} />
              </PieChart>
            )}
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-48">
            <div className="text-center">
              <BarChart3 className="w-12 h-12 text-slate-500 mx-auto mb-3" />
              <p className="text-slate-400">No comparison data available yet.</p>
            </div>
          </div>
        )}
      </motion.div>

      {/* Quick insights */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-dark rounded-2xl p-6 border border-indigo-500/20"
      >
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-yellow-400" />
          Quick Insights
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700/50 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
            <span className="text-xs text-slate-300">
              {(stats.averageScore || 0) >= 80 ? 'Excellent performance! Keep it up.' : 'Room for improvement — stay consistent.'}
            </span>
          </div>
          <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700/50 flex items-center gap-2">
            <Star className="w-4 h-4 text-yellow-400 flex-shrink-0" />
            <span className="text-xs text-slate-300">
              {(stats.improvementRate || 0) > 0 ? `Positive trend: +${stats.improvementRate}% improvement` : 'Steady progress detected'}
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default MemoryAgentPage;

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import * as studentService from '../../services/studentService';
import Loader from '../../components/ui/Loader';
import Badge from '../../components/ui/Badge';
import { getBadgeLevel } from '../../utils/helpers';
import {
  TrendingUp, Users, Award, Target, Brain,
  Star, CheckCircle, AlertCircle, BarChart3,
  BookOpen, Zap
} from 'lucide-react';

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

const ParentAgentPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({});

  useEffect(() => {
    const controller = new AbortController();
    studentService.getParentData(controller.signal)
      .then((result) => {
        setData(result);
        const subjects = result?.subjects ?? [];
        const scores = subjects.map(s => ((s.marks || 0) / (s.totalMarks || 1)) * 100);
        setStats({
          totalSubjects: subjects.length,
          averageScore: scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
          highestScore: scores.length > 0 ? Math.round(Math.max(...scores)) : 0,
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

  const subjects = data?.subjects ?? [];
  const badgeLevel = getBadgeLevel(stats.averageScore || 0);

  const getColor = (score) => {
    if (score >= 90) return 'from-green-500 to-emerald-500';
    if (score >= 80) return 'from-blue-500 to-cyan-500';
    if (score >= 70) return 'from-yellow-500 to-orange-500';
    return 'from-red-500 to-pink-500';
  };

  const getLabel = (score) => {
    if (score >= 90) return { text: 'Excellent', cls: 'text-green-400' };
    if (score >= 80) return { text: 'Very Good', cls: 'text-blue-400' };
    if (score >= 70) return { text: 'Good', cls: 'text-yellow-400' };
    return { text: 'Needs Work', cls: 'text-red-400' };
  };

  return (
    <div className="p-6 space-y-6">
      {/* Page title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center">
          <Users className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Student Performance</h1>
          <p className="text-slate-400 text-sm">Comprehensive learning analytics</p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Subjects" value={stats.totalSubjects || 0} icon={BookOpen} color="from-blue-500 to-cyan-500" subtitle="Active courses" />
        <StatCard title="Average Score" value={`${stats.averageScore || 0}%`} icon={Target} color="from-purple-500 to-pink-500" subtitle="Overall performance" />
        <StatCard title="Highest Score" value={`${stats.highestScore || 0}%`} icon={Award} color="from-green-500 to-emerald-500" subtitle="Best subject" />
        <StatCard title="Excelling" value={subjects.filter(s => ((s.marks / s.totalMarks) * 100) >= 80).length} icon={Star} color="from-yellow-500 to-orange-500" subtitle="Subjects ≥ 80%" />
      </div>

      {/* Achievement badge */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-dark rounded-2xl p-6 border border-indigo-500/20 flex flex-col sm:flex-row items-center gap-6"
      >
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center flex-shrink-0">
          <Badge level={badgeLevel} />
        </div>
        <div className="text-center sm:text-left">
          <p className="text-4xl font-bold text-white">{stats.averageScore || 0}%</p>
          <p className="text-slate-400 mt-1">Average Score Across All Subjects</p>
          <p className="text-sm mt-2 text-indigo-300">
            {(stats.averageScore || 0) >= 80 ? '🎉 Excellent performance! Keep it up.' :
             (stats.averageScore || 0) >= 60 ? '👍 Good progress! Focus on weak areas.' :
             '💪 Keep working hard! Consistent practice leads to improvement.'}
          </p>
        </div>
      </motion.div>

      {/* Subject cards */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4">Subject-wise Performance</h2>
        {subjects.length === 0 ? (
          <div className="glass-dark rounded-2xl p-10 text-center border border-indigo-500/20">
            <BookOpen className="w-12 h-12 text-slate-500 mx-auto mb-3" />
            <p className="text-slate-400">No evaluation data yet.</p>
            <p className="text-slate-500 text-sm mt-1">Complete evaluations to see performance data here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjects.map((subject, idx) => {
              const score = Math.round(((subject.marks || 0) / (subject.totalMarks || 1)) * 100);
              const { text, cls } = getLabel(score);
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="glass-dark rounded-2xl p-5 border border-indigo-500/20 hover:border-indigo-500/40 transition-all"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${getColor(score)} flex items-center justify-center text-lg`}>
                      {score >= 90 ? '🏆' : score >= 80 ? '🎉' : score >= 70 ? '👍' : '💪'}
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-white">{score}%</p>
                      <p className="text-xs text-slate-400">{subject.marks}/{subject.totalMarks}</p>
                    </div>
                  </div>
                  <h3 className="text-white font-semibold mb-3">{subject.name}</h3>
                  <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${score}%` }}
                      transition={{ duration: 1, delay: 0.3 }}
                      className={`h-full bg-gradient-to-r ${getColor(score)}`}
                    />
                  </div>
                  <p className={`text-xs mt-2 font-medium ${cls}`}>{text}</p>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Insights */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-dark rounded-2xl p-6 border border-indigo-500/20"
      >
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-yellow-400" />
          Performance Insights
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <span className="text-white text-sm font-medium">Strengths</span>
            </div>
            <p className="text-xs text-slate-300">
              {subjects.filter(s => ((s.marks / s.totalMarks) * 100) >= 80).map(s => s.name).join(', ') || 'None identified yet'}
            </p>
          </div>
          <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-4 h-4 text-yellow-400" />
              <span className="text-white text-sm font-medium">Needs Focus</span>
            </div>
            <p className="text-xs text-slate-300">
              {subjects.filter(s => ((s.marks / s.totalMarks) * 100) < 70).map(s => s.name).join(', ') || 'All subjects strong'}
            </p>
          </div>
          <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
            <div className="flex items-center gap-2 mb-2">
              <Brain className="w-4 h-4 text-blue-400" />
              <span className="text-white text-sm font-medium">Recommendation</span>
            </div>
            <p className="text-xs text-slate-300">
              {(stats.averageScore || 0) >= 80 ? 'Consider advanced topics.' :
               (stats.averageScore || 0) >= 60 ? 'Focus on weak areas to reach excellence.' :
               'Seek help and practice consistently.'}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ParentAgentPage;

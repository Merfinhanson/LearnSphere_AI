import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import * as studentService from '../../services/studentService';
import { useAuth } from '../../context/AuthContext';
import { isDemoAccount, getFreshData } from '../../utils/demoUtils';
import Loader from '../../components/ui/Loader';
import { formatDate } from '../../utils/helpers';
import { Search, Filter, Download, Eye, BookOpen, Calendar, CheckCircle, AlertCircle, Award, Target, Clock, Trophy, Flame, Sparkles, GraduationCap, Upload } from 'lucide-react';

const mockData = [
  { id: '1', subject: 'Mathematics', totalMarks: 100, obtainedMarks: 85, percentage: 85, status: 'completed', date: '2024-01-15', feedback: 'Good problem-solving skills. Practice more word problems.' },
  { id: '2', subject: 'Physics', totalMarks: 100, obtainedMarks: 72, percentage: 72, status: 'completed', date: '2024-01-10', feedback: 'Understanding of concepts is good. Work on numerical problems.' },
  { id: '3', subject: 'Chemistry', totalMarks: 100, obtainedMarks: 90, percentage: 90, status: 'completed', date: '2024-01-08', feedback: 'Excellent performance! Keep up the good work.' },
  { id: '4', subject: 'Biology', totalMarks: 100, obtainedMarks: 78, percentage: 78, status: 'completed', date: '2024-01-05', feedback: 'Good knowledge of concepts. Improve diagram practice.' },
  { id: '5', subject: 'Computer Science', totalMarks: 100, obtainedMarks: 92, percentage: 92, status: 'completed', date: '2024-01-03', feedback: 'Outstanding performance in programming concepts.' },
  { id: '6', subject: 'English', totalMarks: 100, obtainedMarks: 88, percentage: 88, status: 'processing', date: '2024-01-20', feedback: 'Evaluation in progress...' },
];

const getGradeInfo = (pct) => {
  if (pct >= 90) return { label: 'Outstanding', color: '#10b981', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.25)' };
  if (pct >= 80) return { label: 'Excellent', color: '#6366f1', bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.25)' };
  if (pct >= 70) return { label: 'Good', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.25)' };
  if (pct >= 60) return { label: 'Pass', color: '#f97316', bg: 'rgba(249,115,22,0.1)', border: 'rgba(249,115,22,0.25)' };
  return { label: 'Needs Work', color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.25)' };
};

const StudentResultsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [results, setResults] = useState([]);
  const [filteredResults, setFilteredResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [showFilters, setShowFilters] = useState(false);

  const isDemo = isDemoAccount(user);

  useEffect(() => {
    if (isDemo) {
      // Use mock data for demo accounts
      setResults(mockData);
    } else {
      // Fetch real data for actual accounts
      const controller = new AbortController();
      setLoading(true);
      studentService.getResults(controller.signal)
        .then((data) => { 
          if (data && data.length > 0) {
            setResults(data);
          } else {
            // Fresh account with no results
            setResults([]);
          }
        })
        .catch(() => {
          // On error, show empty state for real accounts
          setResults([]);
        })
        .finally(() => setLoading(false));
      return () => controller.abort();
    }
  }, [isDemo]);

  useEffect(() => {
    let filtered = [...results];
    if (searchQuery) filtered = filtered.filter(r => r.subject?.toLowerCase().includes(searchQuery.toLowerCase()));
    if (subjectFilter !== 'all') filtered = filtered.filter(r => r.subject === subjectFilter);
    filtered.sort((a, b) => {
      if (sortBy === 'date') return new Date(b.date) - new Date(a.date);
      if (sortBy === 'subject') return a.subject?.localeCompare(b.subject);
      if (sortBy === 'score') return (b.percentage || 0) - (a.percentage || 0);
      return 0;
    });
    setFilteredResults(filtered);
  }, [results, searchQuery, subjectFilter, sortBy]);

  const stats = {
    total: results.length,
    average: results.filter(r => r.percentage).length > 0
      ? Math.round(results.filter(r => r.percentage).reduce((s, r) => s + r.percentage, 0) / results.filter(r => r.percentage).length) : 0,
    best: Math.max(...results.map(r => r.percentage || 0), 0),
    completed: results.filter(r => r.status === 'completed').length,
  };

  const subjects = [...new Set(results.map(r => r.subject).filter(Boolean))];

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen p-6 space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-black text-white" style={{ fontFamily: 'Sora, sans-serif', background: 'linear-gradient(135deg, #e2e8f0, #a5b4fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            My Results
          </h1>
          <p className="text-slate-500 text-sm font-medium mt-0.5">Track your academic performance and progress</p>
        </div>
        <div className="flex items-center gap-2">
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-slate-300 transition-all"
            style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
            <Download className="w-4 h-4" /> Download All
          </motion.button>
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/app/student/analytics')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white transition-all"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 6px 20px rgba(99,102,241,0.3)' }}>
            <Target className="w-4 h-4" /> Analytics
          </motion.button>
        </div>
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Evaluations', value: stats.total, icon: BookOpen, accent: '#6366f1' },
          { label: 'Average Score', value: `${stats.average}%`, icon: Target, accent: '#10b981' },
          { label: 'Best Score', value: `${stats.best}%`, icon: Trophy, accent: '#f59e0b' },
          { label: 'Completed', value: stats.completed, icon: CheckCircle, accent: '#8b5cf6' },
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

      {/* Search & Filters */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="rounded-2xl p-5"
        style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(99,102,241,0.15)', backdropFilter: 'blur(12px)' }}>
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input type="text" placeholder="Search by subject..."
              value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-slate-500 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all"
              style={{ background: 'rgba(10,15,30,0.8)', border: '1px solid rgba(99,102,241,0.2)' }} />
          </div>
          <div className="flex items-center gap-2">
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-300 transition-all"
              style={{ background: showFilters ? 'rgba(99,102,241,0.2)' : 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }}>
              <Filter className="w-4 h-4" /> Filters
            </motion.button>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl text-sm text-slate-300 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              style={{ background: 'rgba(10,15,30,0.8)', border: '1px solid rgba(99,102,241,0.2)' }}>
              <option value="date">Sort by Date</option>
              <option value="subject">Sort by Subject</option>
              <option value="score">Sort by Score</option>
            </select>
          </div>
        </div>
        <AnimatePresence>
          {showFilters && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(99,102,241,0.1)' }}>
              <select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl text-sm text-slate-300 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                style={{ background: 'rgba(10,15,30,0.8)', border: '1px solid rgba(99,102,241,0.2)' }}>
                <option value="all">All Subjects</option>
                {subjects.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Results Grid */}
      {filteredResults.length === 0 ? (
        <div className="text-center py-16 rounded-2xl" style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(99,102,241,0.15)' }}>
          {isDemo ? (
            <>
              <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-400 mb-2">No results found</h3>
              <p className="text-slate-500 text-sm">{searchQuery || subjectFilter !== 'all' ? 'Try adjusting your filters' : 'Your evaluations will appear here'}</p>
            </>
          ) : (
            <>
              <GraduationCap className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-300 mb-2">Welcome to LearnSphere AI! 🎉</h3>
              <p className="text-slate-500 text-sm mb-6">You haven't taken any evaluations yet. Get started by taking your first evaluation!</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/app/student/dashboard')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white transition-all"
                style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 6px 20px rgba(99,102,241,0.3)' }}
              >
                <Upload className="w-4 h-4" />
                Get Started
              </motion.button>
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredResults.map((result, index) => {
            const grade = result.status === 'completed' ? getGradeInfo(result.percentage) : null;
            return (
              <motion.div key={result.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.06 }}
                whileHover={{ scale: 1.02, y: -4 }}
                onClick={() => navigate(`/student/results/${result.id}`)}
                className="relative rounded-2xl p-5 cursor-pointer group overflow-hidden"
                style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(99,102,241,0.15)', backdropFilter: 'blur(12px)' }}
              >
                {/* Hover glow */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"
                  style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.05), transparent)' }} />

                {/* Header */}
                <div className="relative z-10 flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center"
                      style={{ background: result.status === 'completed' ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'linear-gradient(135deg, #f59e0b, #f97316)' }}>
                      {result.status === 'completed' ? <Trophy className="w-5 h-5 text-white" /> : <Clock className="w-5 h-5 text-white animate-pulse" />}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">{result.subject}</h3>
                      <p className="text-xs text-slate-500 font-medium">{formatDate(result.date)}</p>
                    </div>
                  </div>
                  {result.status === 'completed' && grade && (
                    <span className="text-xs font-bold px-2.5 py-1 rounded-lg" style={{ color: grade.color, background: grade.bg, border: `1px solid ${grade.border}` }}>
                      {grade.label}
                    </span>
                  )}
                </div>

                {/* Score */}
                <div className="relative z-10 mb-4">
                  {result.status === 'completed' ? (
                    <>
                      <div className="flex items-end gap-2 mb-2">
                        <span className="text-4xl font-black" style={{ color: grade?.color, fontFamily: 'Sora, sans-serif' }}>{result.percentage}%</span>
                        <span className="text-sm text-slate-500 mb-1 font-medium">{result.obtainedMarks}/{result.totalMarks}</span>
                      </div>
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(99,102,241,0.1)' }}>
                        <motion.div className="h-full rounded-full"
                          style={{ background: grade?.color }}
                          initial={{ width: 0 }}
                          animate={{ width: `${result.percentage}%` }}
                          transition={{ duration: 0.8, delay: 0.3 + index * 0.05 }} />
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center gap-2 py-2">
                      <Clock className="w-4 h-4 text-amber-400 animate-pulse" />
                      <span className="text-sm font-semibold text-amber-400">Processing evaluation...</span>
                    </div>
                  )}
                </div>

                {/* Feedback */}
                {result.feedback && result.status === 'completed' && (
                  <div className="relative z-10 mb-4 p-3 rounded-xl" style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.12)' }}>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{result.feedback}</p>
                  </div>
                )}

                {/* Footer */}
                <div className="relative z-10 flex items-center justify-between pt-3" style={{ borderTop: '1px solid rgba(99,102,241,0.08)' }}>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg"
                    style={{
                      color: result.status === 'completed' ? '#10b981' : '#f59e0b',
                      background: result.status === 'completed' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                      border: `1px solid ${result.status === 'completed' ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)'}`
                    }}>
                    {result.status === 'completed' ? '✓ Completed' : '⏳ Processing'}
                  </span>
                  <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                    onClick={(e) => { e.stopPropagation(); navigate(`/student/results/${result.id}`); }}
                    className="p-2 rounded-xl opacity-0 group-hover:opacity-100 transition-all"
                    style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.25)' }}>
                    <Eye className="w-3.5 h-3.5 text-indigo-400" />
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StudentResultsPage;

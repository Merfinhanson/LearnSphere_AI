import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import * as evaluationService from '../../services/evaluationService';
import { useAuth } from '../../context/AuthContext';
import { isDemoAccount, getFreshData } from '../../utils/demoUtils';
import Loader from '../../components/ui/Loader';
import { formatDate } from '../../utils/helpers';
import { Search, Filter, Download, Eye, BookOpen, Calendar, CheckCircle, Clock, FileText, Target, Plus, RefreshCw, Trash2, AlertTriangle, Upload, Users } from 'lucide-react';

const POLL_INTERVAL = 5000;

const TeacherResultsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [results, setResults] = useState(null);
  const [filteredResults, setFilteredResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [showFilters, setShowFilters] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const pollRef = useRef(null);

  const isDemo = isDemoAccount(user);

  const fetchResults = useCallback(async (signal) => {
    try {
      console.log('📡 Fetching results from API...');
      const data = await evaluationService.getResults(signal);
      console.log('✅ API Response:', data);
      
      if (!data || data.length === 0) {
        console.warn('⚠️ No data returned from API');
        setResults([]);
      } else {
        // Ensure all required fields are present
        const validatedData = data.map(item => ({
          ...item,
          studentName: item.studentName || 'Unknown',
          date: item.date || new Date().toISOString(),
          percentage: item.percentage !== undefined ? item.percentage : 0,
        }));
        console.log('✅ Validated data:', validatedData);
        setResults(validatedData);
      }
      
      setError(null);
      // Keep polling if any items are still processing
      const hasProcessing = data?.some(r => r.isProcessing);
      if (!hasProcessing) clearInterval(pollRef.current);
    } catch (err) {
      if (err.name !== 'AbortError' && err.name !== 'CanceledError') {
        console.error('❌ Fetch error:', err);
        setError(err.message);
      }
    }
  }, []);

  useEffect(() => {
    if (isDemo) {
      // Use mock data for demo accounts
      const mockResults = [
        {
          id: '1',
          _id: '1',
          studentName: 'John Smith',
          studentRollNo: 'CS2021001',
          subject: 'Mathematics',
          totalMarks: 100,
          obtainedMarks: 85,
          isProcessing: false,
          date: '2024-01-15'
        },
        {
          id: '2',
          _id: '2',
          studentName: 'Sarah Johnson',
          studentRollNo: 'CS2021002',
          subject: 'Physics',
          totalMarks: 100,
          obtainedMarks: 78,
          isProcessing: false,
          date: '2024-01-12'
        },
        {
          id: '3',
          _id: '3',
          studentName: 'Mike Wilson',
          studentRollNo: 'CS2021003',
          subject: 'Chemistry',
          totalMarks: 100,
          obtainedMarks: 92,
          isProcessing: true,
          date: '2024-01-10'
        }
      ];
      setResults(mockResults);
      setLoading(false);
    } else {
      // Fetch real data for actual accounts
      const controller = new AbortController();
      fetchResults(controller.signal).finally(() => setLoading(false));

      // Start polling — will self-cancel when no processing items remain
      pollRef.current = setInterval(() => fetchResults(), POLL_INTERVAL);

      return () => {
        controller.abort();
        clearInterval(pollRef.current);
      };
    }
  }, [fetchResults, isDemo]);

  useEffect(() => { filterAndSortResults(); }, [results, searchQuery, statusFilter, subjectFilter, sortBy]);

  const filterAndSortResults = () => {
    if (!results) return;
    let filtered = [...results];
    if (searchQuery) filtered = filtered.filter(r =>
      r.studentName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.studentRollNo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.subject?.toLowerCase().includes(searchQuery.toLowerCase())
    );
    if (statusFilter !== 'all') filtered = filtered.filter(r => statusFilter === 'completed' ? !r.isProcessing : r.isProcessing);
    if (subjectFilter !== 'all') filtered = filtered.filter(r => r.subject === subjectFilter);
    filtered.sort((a, b) => {
      if (sortBy === 'date') return new Date(b.date) - new Date(a.date);
      if (sortBy === 'name') return a.studentName?.localeCompare(b.studentName);
      if (sortBy === 'subject') return a.subject?.localeCompare(b.subject);
      if (sortBy === 'score') return ((b.obtainedMarks / b.totalMarks) || 0) - ((a.obtainedMarks / a.totalMarks) || 0);
      return 0;
    });
    setFilteredResults(filtered);
  };

  const getStats = () => {
    if (!results) return { total: 0, completed: 0, processing: 0, averageScore: 0 };
    const total = results.length;
    const completed = results.filter(r => !r.isProcessing).length;
    const processing = results.filter(r => r.isProcessing).length;
    const valid = results.filter(r => !r.isProcessing && r.obtainedMarks && r.totalMarks);
    const averageScore = valid.length > 0 ? Math.round(valid.reduce((s, r) => s + (r.obtainedMarks / r.totalMarks) * 100, 0) / valid.length) : 0;
    return { total, completed, processing, averageScore };
  };

  const getUniqueSubjects = () => results ? [...new Set(results.map(r => r.subject).filter(Boolean))] : [];

  const handleDelete = async (resultId) => {
    setDeleting(resultId);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/teacher/results/${resultId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      
      if (data.success) {
        // Remove from local state
        setResults(prev => prev.filter(r => r._id !== resultId && r.id !== resultId));
        setDeleteConfirm(null);
      } else {
        setError(data.message || 'Failed to delete result');
      }
    } catch (err) {
      setError('Network error: ' + err.message);
    } finally {
      setDeleting(null);
    }
  };

  if (loading) return <Loader />;
  if (error) return <div className="flex items-center justify-center min-h-screen"><p className="text-red-400 text-sm">{error}</p></div>;

  const stats = getStats();
  const subjects = getUniqueSubjects();

  const statItems = [
    { label: 'Total', value: stats.total, icon: FileText, accent: '#6366f1' },
    { label: 'Completed', value: stats.completed, icon: CheckCircle, accent: '#10b981' },
    { label: 'Processing', value: stats.processing, icon: Clock, accent: '#f59e0b' },
    { label: 'Avg Score', value: `${stats.averageScore}%`, icon: Target, accent: '#8b5cf6' },
  ];

  return (
    <div className="min-h-screen p-6 space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-black text-white" style={{ fontFamily: 'Sora, sans-serif', background: 'linear-gradient(135deg, #e2e8f0, #a5b4fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Evaluation Results
          </h1>
          <p className="text-slate-500 text-sm font-medium mt-0.5">Manage and track student evaluation performance</p>
        </div>
        <div className="flex items-center gap-2">
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onClick={() => fetchResults()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-slate-300 transition-all"
            style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
            <RefreshCw className="w-4 h-4" /> Refresh
          </motion.button>
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/app/teacher/upload')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white transition-all"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 6px 20px rgba(99,102,241,0.3)' }}>
            <Plus className="w-4 h-4" /> New Evaluation
          </motion.button>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statItems.map(({ label, value, icon: Icon, accent }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i + 0.1 }}
            whileHover={{ scale: 1.02, y: -2 }}
            className="relative rounded-2xl p-5 overflow-hidden"
            style={{ background: 'rgba(15,23,42,0.7)', border: `1px solid ${accent}20`, backdropFilter: 'blur(12px)' }}>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: `${accent}15`, border: `1px solid ${accent}25` }}>
                <Icon className="w-5 h-5" style={{ color: accent }} />
              </div>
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
            <input type="text" placeholder="Search by student, roll number, or subject..."
              value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-slate-500 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all"
              style={{ background: 'rgba(10,15,30,0.8)', border: '1px solid rgba(99,102,241,0.2)' }} />
          </div>
          <div className="flex items-center gap-2">
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-300 transition-all"
              style={{ background: showFilters ? 'rgba(99,102,241,0.2)' : 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }}>
              <Filter className="w-4 h-4" />
              Filters
              {(statusFilter !== 'all' || subjectFilter !== 'all') && <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />}
            </motion.button>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl text-sm text-slate-300 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all"
              style={{ background: 'rgba(10,15,30,0.8)', border: '1px solid rgba(99,102,241,0.2)' }}>
              <option value="date">Sort by Date</option>
              <option value="name">Sort by Name</option>
              <option value="subject">Sort by Subject</option>
              <option value="score">Sort by Score</option>
            </select>
          </div>
        </div>
        <AnimatePresence>
          {showFilters && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="mt-4 pt-4 flex flex-wrap gap-3" style={{ borderTop: '1px solid rgba(99,102,241,0.1)' }}>
              {[
                { value: statusFilter, onChange: setStatusFilter, options: [['all', 'All Status'], ['completed', 'Completed'], ['processing', 'Processing']] },
                { value: subjectFilter, onChange: setSubjectFilter, options: [['all', 'All Subjects'], ...subjects.map(s => [s, s])] },
              ].map((sel, i) => (
                <select key={i} value={sel.value} onChange={(e) => sel.onChange(e.target.value)}
                  className="px-3.5 py-2 rounded-xl text-sm text-slate-300 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  style={{ background: 'rgba(10,15,30,0.8)', border: '1px solid rgba(99,102,241,0.2)' }}>
                  {sel.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Results Table */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="rounded-2xl overflow-hidden"
        style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(99,102,241,0.15)', backdropFilter: 'blur(12px)' }}>
        {filteredResults.length === 0 ? (
          <div className="text-center py-16">
            {isDemo ? (
              <>
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center"
                  style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)' }}>
                  <FileText className="w-8 h-8 text-slate-600" />
                </div>
                <h3 className="text-base font-bold text-slate-400 mb-2">No results found</h3>
                <p className="text-slate-500 text-sm">
                  {searchQuery || statusFilter !== 'all' || subjectFilter !== 'all' ? 'Try adjusting your filters' : 'Start by uploading your first evaluation'}
                </p>
              </>
            ) : (
              <>
                <div className="w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center"
                  style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)' }}>
                  <Users className="w-10 h-10 text-slate-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-300 mb-2">Welcome to LearnSphere AI! 🎉</h3>
                <p className="text-slate-500 text-sm mb-6">You haven't uploaded any evaluations yet. Start by uploading your first evaluation to see student results here.</p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/app/teacher/upload')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white transition-all"
                  style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 6px 20px rgba(99,102,241,0.3)' }}
                >
                  <Upload className="w-4 h-4" />
                  Upload First Evaluation
                </motion.button>
              </>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(99,102,241,0.1)' }}>
                  {['Student', 'Subject', 'Score', 'Status', 'Date', 'Actions'].map(h => (
                    <th key={h} className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredResults.map((result, index) => {
                  const pct = result.isProcessing ? null : Math.round((result.obtainedMarks / result.totalMarks) * 100);
                  const scoreColor = pct >= 80 ? '#10b981' : pct >= 60 ? '#f59e0b' : '#ef4444';
                  return (
                    <motion.tr key={result.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.03 * index }}
                      className="group cursor-pointer transition-colors duration-150"
                      style={{ borderBottom: '1px solid rgba(99,102,241,0.06)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(99,102,241,0.04)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      onClick={() => navigate(`/teacher/results/${result._id || result.id}`)}>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                            {result.studentName?.charAt(0)?.toUpperCase() || 'S'}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-white">{result.studentName}</p>
                            <p className="text-xs text-slate-500">{result.studentRollNo || '—'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-3.5 h-3.5 text-slate-500" />
                          <span className="text-sm text-slate-300 font-medium">{result.subject}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        {pct !== null ? (
                          <div>
                            <span className="text-base font-black" style={{ color: scoreColor, fontFamily: 'Sora, sans-serif' }}>{pct}%</span>
                            <p className="text-xs text-slate-500">{result.obtainedMarks}/{result.totalMarks}</p>
                          </div>
                        ) : <span className="text-slate-500 text-sm">—</span>}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold`}
                          style={{
                            color: result.isProcessing ? '#f59e0b' : '#10b981',
                            background: result.isProcessing ? 'rgba(245,158,11,0.1)' : 'rgba(16,185,129,0.1)',
                            border: `1px solid ${result.isProcessing ? 'rgba(245,158,11,0.2)' : 'rgba(16,185,129,0.2)'}`
                          }}>
                          <div className={`w-1.5 h-1.5 rounded-full ${result.isProcessing ? 'animate-pulse' : ''}`}
                            style={{ background: result.isProcessing ? '#f59e0b' : '#10b981' }} />
                          {result.isProcessing ? 'Processing' : 'Completed'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5 text-slate-500">
                          <Calendar className="w-3.5 h-3.5" />
                          <span className="text-xs font-medium">{formatDate(result.date)}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                            onClick={(e) => { e.stopPropagation(); navigate(`/teacher/results/${result._id || result.id}`); }}
                            className="p-2 rounded-xl transition-all"
                            style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
                            <Eye className="w-3.5 h-3.5 text-indigo-400" />
                          </motion.button>
                          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                            className="p-2 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                            style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.12)' }}>
                            <Download className="w-3.5 h-3.5 text-slate-400" />
                          </motion.button>
                          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                            onClick={(e) => { e.stopPropagation(); setDeleteConfirm(result._id || result.id); }}
                            disabled={deleting === (result._id || result.id)}
                            className="p-2 rounded-xl transition-all opacity-0 group-hover:opacity-100 disabled:opacity-50"
                            style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
                            {deleting === (result._id || result.id) ? (
                              <div className="w-3.5 h-3.5 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5 text-red-400" />
                            )}
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setDeleteConfirm(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-800 rounded-2xl p-6 max-w-md w-full border border-red-500/20"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-red-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Delete Result</h3>
                  <p className="text-sm text-slate-400">This action cannot be undone</p>
                </div>
              </div>
              
              <p className="text-slate-300 mb-6">
                Are you sure you want to delete this evaluation result? This will permanently remove all associated data including the evaluation and result records.
              </p>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 px-4 py-2 rounded-xl text-sm font-semibold text-slate-300 bg-slate-700 hover:bg-slate-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirm)}
                  disabled={deleting}
                  className="flex-1 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                >
                  {deleting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TeacherResultsPage;

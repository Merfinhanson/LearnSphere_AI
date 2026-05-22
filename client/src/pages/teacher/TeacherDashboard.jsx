import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import * as teacherService from '../../services/teacherService';
import { Button, Card, PageWrapper } from '../../components/ui';
import Loader from '../../components/ui/Loader';
import { formatDate } from '../../utils/helpers';
import { isDemoAccount, getFreshData, getWelcomeMessage } from '../../utils/demoUtils';
import { Users, FileText, TrendingUp, CheckCircle, Target, Upload, Eye, Download, Sparkles, BarChart3, Plus, Trash2, AlertTriangle } from 'lucide-react';

const StatCard = ({ label, value, icon: Icon, color, accent, trend, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay }}
  >
    <Card
      hover={true}
      className="relative p-5 overflow-hidden group cursor-pointer"
      style={{ border: `1px solid ${accent}20` }}
    >
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: `linear-gradient(135deg, ${accent}08, transparent)` }} />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center"
            style={{ background: `${accent}15`, border: `1px solid ${accent}25` }}>
            <Icon className="w-5 h-5" style={{ color: accent }} />
          </div>
          {trend && (
            <div className="flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg text-emerald-400"
              style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
              <TrendingUp className="w-3 h-3" />
              <span>{trend}</span>
            </div>
          )}
        </div>
        <p className="text-2xl font-black text-white mb-1" style={{ fontFamily: 'Sora, sans-serif' }}>{value}</p>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">{label}</p>
      </div>
    </Card>
  </motion.div>
);

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isDemo = isDemoAccount(user);
  const [data, setData] = useState(() => {
    // Use fresh data for real accounts
    return isDemo ? null : getFreshData('teacherDashboard');
  });
  const [loading, setLoading] = useState(isDemo); // Only show loading for demo accounts
  const [error, setError] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    // Always try to fetch data, but handle differently for demo vs real accounts
    const controller = new AbortController();
    teacherService.getDashboard(controller.signal)
      .then((fetchedData) => {
        if (fetchedData) {
          console.log('✅ Dashboard data fetched:', fetchedData);
          // Validate and enrich data
          if (fetchedData.recentEvaluations && Array.isArray(fetchedData.recentEvaluations)) {
            fetchedData.recentEvaluations = fetchedData.recentEvaluations.map(item => ({
              ...item,
              studentName: item.studentName || 'Unknown',
              date: item.date || new Date().toISOString(),
              percentage: item.percentage !== undefined ? item.percentage : 0,
            }));
          }
          setData(fetchedData);
        } else if (!isDemo) {
          // For real accounts, if no data is returned, keep the fresh data structure
          setData(getFreshData('teacherDashboard'));
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError' && err.name !== 'CanceledError') {
          console.error('❌ Dashboard fetch error:', err);
          if (isDemo) {
            setError(err.message);
          } else {
            // For real accounts, don't show error, just use fresh data
            setData(getFreshData('teacherDashboard'));
          }
        }
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [isDemo]);

  if (loading) return <Loader />;
  if (error) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center backdrop-blur-xl bg-white/5 border border-red-500/20 rounded-2xl p-10 max-w-sm">
        <AlertTriangle className="w-10 h-10 text-red-400 mx-auto mb-3" />
        <p className="text-white font-semibold mb-1">Something went wrong</p>
        <p className="text-red-400 text-sm">{error}</p>
      </div>
    </div>
  );

  const recentEvaluations = data?.recentEvaluations ?? [];
  const allEvaluations = data?.allEvaluations ?? [];
  const displayEvaluations = showAll ? allEvaluations : recentEvaluations.slice(0, 5);
  const completionRate = Math.round((data?.evaluationsDone / data?.totalStudents) * 100) || 0;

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

      const responseData = await response.json();
      
      if (responseData.success) {
        // Remove from local state
        setData(prev => ({
          ...prev,
          recentEvaluations: prev.recentEvaluations?.filter(r => r.id !== resultId && r._id !== resultId) || [],
          allEvaluations: prev.allEvaluations?.filter(r => r.id !== resultId && r._id !== resultId) || [],
          evaluationsDone: Math.max(0, (prev.evaluationsDone || 0) - 1)
        }));
        setDeleteConfirm(null);
      } else {
        setError(responseData.message || 'Failed to delete result');
      }
    } catch (err) {
      setError('Network error: ' + err.message);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <PageWrapper>
      {/* Hero Header */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-2"
      >
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">Teacher Dashboard</span>
        </div>
        <h1 className="font-display text-4xl font-bold text-white">
          {isDemo ? `Welcome, ${user?.name?.split(' ')[0] || 'Teacher'} 👋` : `Welcome to LearnSphere AI, ${user?.name?.split(' ')[0] || 'Teacher'}! 🎉`}
        </h1>
        <p className="text-slate-400 text-lg">
          {isDemo ? 'Manage evaluations and track student performance' : 'Start by uploading your first evaluation to see student analytics'}
        </p>
        
        <div className="flex items-center gap-3 pt-4">
          <Button
            onClick={() => navigate('/app/teacher/upload')}
            variant="primary"
            className="flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            Upload Evaluation
          </Button>
          <Button
            onClick={() => navigate('/app/teacher/plagiarism')}
            variant="danger"
            className="flex items-center gap-2"
          >
            <AlertTriangle className="w-4 h-4" />
            Plagiarism Detection
          </Button>
          <Button
            onClick={() => navigate('/app/teacher/results')}
            variant="secondary"
            className="flex items-center gap-2"
          >
            <BarChart3 className="w-4 h-4" />
            View Results
          </Button>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Students" value={data?.totalStudents ?? 0} icon={Users} accent="#6366f1" trend="+12%" delay={0.1} />
        <StatCard label="Evaluations Done" value={data?.evaluationsDone ?? 0} icon={FileText} accent="#10b981" trend="+8%" delay={0.15} />
        <StatCard label="Average Marks" value={`${data?.averageMarks ?? 0}%`} icon={Target} accent="#8b5cf6" trend="+5%" delay={0.2} />
        <StatCard label="Completion Rate" value={`${completionRate}%`} icon={CheckCircle} accent="#06b6d4" trend="+3%" delay={0.25} />
      </div>

      {/* New Teacher Getting Started Section */}
      {!isDemo && (!data?.recentEvaluations || data.recentEvaluations.length === 0) && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="rounded-2xl p-8 text-center"
          style={{ 
            background: 'linear-gradient(135deg, rgba(99,102,241,0.1) 0%, rgba(139,92,246,0.08) 100%)', 
            border: '1px solid rgba(99,102,241,0.2)' 
          }}
        >
          <div className="max-w-md mx-auto">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
              <Upload className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2" style={{ fontFamily: 'Sora, sans-serif' }}>
              Welcome to LearnSphere AI! 🎉
            </h3>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed">
              Get started by uploading your first evaluation. Our AI will analyze answer sheets and provide detailed insights for your students.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                onClick={() => navigate('/app/teacher/upload')}
                variant="primary"
                className="flex items-center justify-center gap-2"
              >
                <Upload className="w-4 h-4" />
                Upload First Evaluation
              </Button>
              <Button
                onClick={() => navigate('/app/teacher/analyzer')}
                variant="secondary"
                className="flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Try PDF Analyzer
              </Button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Recent Evaluations Table */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="rounded-2xl overflow-hidden"
        style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(99,102,241,0.15)', backdropFilter: 'blur(12px)' }}
      >
        {/* Table Header */}
        <div className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: '1px solid rgba(99,102,241,0.1)' }}>
          <div>
            <h2 className="text-base font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>Recent Evaluations</h2>
            <p className="text-xs text-slate-500 mt-0.5">Latest student evaluation results</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              className="flex items-center gap-1.5 text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              Export
            </Button>
            <Button
              onClick={() => setShowAll(!showAll)}
              variant={showAll ? "primary" : "secondary"}
              className="flex items-center gap-1.5 text-xs"
            >
              {showAll ? 'Show Recent' : 'View All'}
              {showAll && <span className="ml-1 px-1.5 py-0.5 rounded-full text-xs" style={{ background: 'rgba(255,255,255,0.2)' }}>{allEvaluations.length}</span>}
            </Button>
          </div>
        </div>

        <AnimatePresence>
          {displayEvaluations.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-16"
            >
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center"
                style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)' }}>
                <FileText className="w-8 h-8 text-slate-600" />
              </div>
              <h3 className="text-base font-bold text-slate-400 mb-2">No Evaluations Yet</h3>
              <p className="text-slate-500 text-sm mb-5 max-w-sm mx-auto">Upload your first evaluation to see student performance data and AI-powered insights.</p>
              <Button
                variant="primary"
                className="flex items-center gap-2"
              >
                Upload First Evaluation
              </Button>
            </motion.div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(99,102,241,0.08)' }}>
                    {['Student', 'Subject', 'Score', 'Status', 'Date', 'Actions'].map((h) => (
                      <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-widest">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {displayEvaluations.map((ev, index) => (
                    <motion.tr
                      key={ev.id}
                      initial={{ opacity: 0, x: -15 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 * index }}
                      className="group transition-colors duration-150 cursor-pointer"
                      style={{ borderBottom: '1px solid rgba(99,102,241,0.06)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(99,102,241,0.04)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                            {ev.studentName?.charAt(0)?.toUpperCase() || 'S'}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-white">{ev.studentName || 'Unknown'}</p>
                            <p className="text-xs text-slate-500">{ev.studentRollNo || 'N/A'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-sm text-slate-300 font-medium">{ev.subject}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div>
                          <span className={`text-base font-black ${ev.percentage >= 80 ? 'text-emerald-400' : ev.percentage >= 60 ? 'text-amber-400' : 'text-red-400'}`}
                            style={{ fontFamily: 'Sora, sans-serif' }}>
                            {ev.percentage}%
                          </span>
                          <div className="w-16 h-1 rounded-full mt-1 overflow-hidden" style={{ background: 'rgba(99,102,241,0.1)' }}>
                            <div className="h-full rounded-full transition-all"
                              style={{
                                width: `${ev.percentage}%`,
                                background: ev.percentage >= 80 ? '#10b981' : ev.percentage >= 60 ? '#f59e0b' : '#ef4444'
                              }} />
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                          ev.status === 'completed' ? 'text-emerald-400' : ev.status === 'processing' ? 'text-amber-400' : 'text-red-400'
                        }`} style={{
                          background: ev.status === 'completed' ? 'rgba(16,185,129,0.1)' : ev.status === 'processing' ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)',
                          border: `1px solid ${ev.status === 'completed' ? 'rgba(16,185,129,0.2)' : ev.status === 'processing' ? 'rgba(245,158,11,0.2)' : 'rgba(239,68,68,0.2)'}`
                        }}>
                          <div className={`w-1.5 h-1.5 rounded-full ${ev.status === 'processing' ? 'animate-pulse' : ''}`}
                            style={{ background: ev.status === 'completed' ? '#10b981' : ev.status === 'processing' ? '#f59e0b' : '#ef4444' }} />
                          {ev.status === 'completed' ? 'Completed' : ev.status === 'processing' ? 'Processing' : 'Pending'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-xs text-slate-500 font-medium">{formatDate(ev.date)}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={(e) => { e.stopPropagation(); navigate(`/app/teacher/results/${ev.id}`); }}
                            className="p-2 rounded-xl transition-all"
                            style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}
                            title="View Details"
                          >
                            <Eye className="w-3.5 h-3.5 text-indigo-400" />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={(e) => { e.stopPropagation(); window.print(); }}
                            className="p-2 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                            style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.12)' }}
                            title="Download"
                          >
                            <Download className="w-3.5 h-3.5 text-slate-400" />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={(e) => { e.stopPropagation(); setDeleteConfirm(ev.id || ev._id); }}
                            disabled={deleting === (ev.id || ev._id)}
                            className="p-2 rounded-xl transition-all opacity-0 group-hover:opacity-100 disabled:opacity-50"
                            style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}
                            title="Delete Result"
                          >
                            {deleting === (ev.id || ev._id) ? (
                              <div className="w-3.5 h-3.5 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5 text-red-400" />
                            )}
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AnimatePresence>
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
              className="backdrop-blur-2xl bg-[#0B0F1A]/95 rounded-2xl p-6 max-w-md w-full border border-red-500/25 shadow-2xl shadow-red-900/20"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-red-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Delete Student Result</h3>
                  <p className="text-sm text-gray-400">This action cannot be undone</p>
                </div>
              </div>

              <p className="text-gray-300 text-sm mb-6 leading-relaxed">
                Are you sure you want to delete this evaluation result? This will permanently remove all associated data.
              </p>

              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-300
                    bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-200"
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={() => handleDelete(deleteConfirm)}
                  disabled={deleting}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white
                    bg-gradient-to-r from-red-600 to-rose-600
                    shadow-lg shadow-red-500/25 hover:shadow-red-500/40
                    disabled:opacity-50 disabled:cursor-not-allowed
                    transition-all duration-200 flex items-center justify-center gap-2"
                >
                  {deleting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      Delete Result
                    </>
                  )}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageWrapper>
  );
};

export default TeacherDashboard;

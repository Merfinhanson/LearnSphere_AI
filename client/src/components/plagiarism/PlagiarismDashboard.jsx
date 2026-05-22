// Plagiarism Detection Dashboard Component - MODERN UI
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertTriangle, Shield, Users, FileText, Eye, CheckCircle, XCircle,
  Clock, Filter, Search, Download, Sparkles, TrendingUp
} from 'lucide-react';
import { Button, Card, Input } from '../ui';

const PlagiarismDashboard = () => {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ subject: '', status: '', flagLevel: '' });
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, [filters]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const statsResponse = await fetch('/api/plagiarism/dashboard', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const statsData = await statsResponse.json();
      if (statsData.success) setStats(statsData.data);
      
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) queryParams.append(key, value);
      });
      
      const reportsResponse = await fetch(`/api/plagiarism/reports?${queryParams}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const reportsData = await reportsResponse.json();
      if (reportsData.success) setReports(reportsData.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFlagLevelColor = (level) => {
    switch (level) {
      case 'High': return { bg: 'rgba(239,68,68,0.15)', border: 'rgba(239,68,68,0.3)', text: '#ef4444' };
      case 'Medium': return { bg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.3)', text: '#f59e0b' };
      case 'Low': return { bg: 'rgba(59,130,246,0.15)', border: 'rgba(59,130,246,0.3)', text: '#3b82f6' };
      default: return { bg: 'rgba(100,116,139,0.15)', border: 'rgba(100,116,139,0.3)', text: '#64748b' };
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return { bg: 'rgba(16,185,129,0.15)', border: 'rgba(16,185,129,0.3)', text: '#10b981' };
      case 'In Review': return { bg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.3)', text: '#f59e0b' };
      case 'Pending': return { bg: 'rgba(59,130,246,0.15)', border: 'rgba(59,130,246,0.3)', text: '#3b82f6' };
      default: return { bg: 'rgba(100,116,139,0.15)', border: 'rgba(100,116,139,0.3)', text: '#64748b' };
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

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
          background: 'linear-gradient(135deg, rgba(239,68,68,0.15) 0%, rgba(245,158,11,0.1) 50%, rgba(239,68,68,0.08) 100%)',
          border: '1px solid rgba(239,68,68,0.2)',
        }}
      >
        <div className="absolute inset-0 opacity-30"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(239,68,68,0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(245,158,11,0.2) 0%, transparent 40%)' }} />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-5 h-5 text-red-400" />
            <span className="text-xs font-semibold text-red-400 uppercase tracking-widest">Plagiarism Detection</span>
          </div>
          <h1 className="text-3xl font-black text-white mb-1" style={{ fontFamily: 'Sora, sans-serif' }}>
            Academic Integrity Monitor
          </h1>
          <p className="text-slate-400 text-sm font-medium">
            AI-powered plagiarism detection and similarity analysis across all evaluations
          </p>
        </div>
      </motion.div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Reports', value: stats.total_reports || 0, icon: FileText, accent: '#6366f1', trend: '+12%' },
          { label: 'High Risk Cases', value: stats.high_risk_cases || 0, icon: AlertTriangle, accent: '#ef4444', trend: '-5%' },
          { label: 'Pending Reviews', value: stats.pending_reviews || 0, icon: Clock, accent: '#f59e0b', trend: '+3%' },
          { label: 'Total Flagged', value: stats.total_flagged || 0, icon: Shield, accent: '#10b981', trend: '+8%' },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.05 }}
            whileHover={{ scale: 1.02, y: -3 }}
            className="relative rounded-2xl p-5 overflow-hidden group cursor-pointer"
            style={{ background: 'rgba(15,23,42,0.7)', border: `1px solid ${stat.accent}20`, backdropFilter: 'blur(12px)' }}
          >
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{ background: `linear-gradient(135deg, ${stat.accent}08, transparent)` }} />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center"
                  style={{ background: `${stat.accent}15`, border: `1px solid ${stat.accent}25` }}>
                  <stat.icon className="w-5 h-5" style={{ color: stat.accent }} />
                </div>
                {stat.trend && (
                  <div className="flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg"
                    style={{ 
                      background: stat.trend.startsWith('+') ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', 
                      border: `1px solid ${stat.trend.startsWith('+') ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
                      color: stat.trend.startsWith('+') ? '#10b981' : '#ef4444'
                    }}>
                    <TrendingUp className="w-3 h-3" />
                    <span>{stat.trend}</span>
                  </div>
                )}
              </div>
              <p className="text-2xl font-black text-white mb-1" style={{ fontFamily: 'Sora, sans-serif' }}>{stat.value}</p>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">{stat.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="rounded-2xl p-6"
        style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(99,102,241,0.15)', backdropFilter: 'blur(12px)' }}
      >
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-5 h-5 text-indigo-400" />
          <h3 className="text-base font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>Filters</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            label="Subject"
            value={filters.subject}
            onChange={(e) => setFilters({...filters, subject: e.target.value})}
            placeholder="Filter by subject..."
          />
          
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">Status</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({...filters, status: e.target.value})}
              className="w-full px-4 py-3 rounded-xl text-sm text-white font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all"
              style={{ background: 'rgba(10,15,30,0.8)', border: '1px solid rgba(99,102,241,0.2)' }}
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Review">In Review</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">Flag Level</label>
            <select
              value={filters.flagLevel}
              onChange={(e) => setFilters({...filters, flagLevel: e.target.value})}
              className="w-full px-4 py-3 rounded-xl text-sm text-white font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all"
              style={{ background: 'rgba(10,15,30,0.8)', border: '1px solid rgba(99,102,241,0.2)' }}
            >
              <option value="">All Levels</option>
              <option value="High">High Risk</option>
              <option value="Medium">Medium Risk</option>
              <option value="Low">Low Risk</option>
            </select>
          </div>
        </div>
      </motion.div>

      {/* Reports Table */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="rounded-2xl overflow-hidden"
        style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(99,102,241,0.15)', backdropFilter: 'blur(12px)' }}
      >
        <div className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: '1px solid rgba(99,102,241,0.1)' }}>
          <div>
            <h2 className="text-base font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>Plagiarism Reports</h2>
            <p className="text-xs text-slate-500 mt-0.5">Review and manage detected cases</p>
          </div>
          <Button
            variant="secondary"
            className="flex items-center gap-1.5 text-xs"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </Button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(99,102,241,0.08)' }}>
                {['Exam', 'Subject', 'Students', 'Flagged', 'High Risk', 'Status', 'Date', 'Actions'].map((h) => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-widest">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reports.map((report, index) => (
                <motion.tr
                  key={report._id}
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * index }}
                  className="group transition-colors duration-150 cursor-pointer"
                  style={{ borderBottom: '1px solid rgba(99,102,241,0.06)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(99,102,241,0.04)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td className="px-5 py-3.5">
                    <span className="text-sm font-semibold text-white">{report.exam_id?.metadata?.examName || 'Exam'}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="text-sm text-slate-300 font-medium">{report.subject}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="text-sm text-slate-400">{report.summary?.total_students || 0}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold"
                      style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', color: '#f59e0b' }}>
                      {report.summary?.flagged_cases || 0}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold"
                      style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444' }}>
                      {report.summary?.high_risk || 0}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    {(() => {
                      const colors = getStatusColor(report.status);
                      return (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold"
                          style={{ background: colors.bg, border: `1px solid ${colors.border}`, color: colors.text }}>
                          <div className="w-1.5 h-1.5 rounded-full" style={{ background: colors.text }} />
                          {report.status}
                        </span>
                      );
                    })()}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="text-xs text-slate-500 font-medium">{new Date(report.createdAt).toLocaleDateString()}</span>
                  </td>
                  <td className="px-5-3.5">
                    <div className="flex items-center gap-2">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setSelectedReport(report)}
                        className="p-2 rounded-xl transition-all"
                        style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}
                        title="View Details"
                      >
                        <Eye className="w-3.5 h-3.5 text-indigo-400" />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="p-2 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                        style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}
                        title="Download"
                      >
                        <Download className="w-3.5 h-3.5 text-emerald-400" />
                      </motion.button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {reports.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center"
              style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)' }}>
              <Shield className="w-8 h-8 text-slate-600" />
            </div>
            <h3 className="text-base font-bold text-slate-400 mb-2">No Plagiarism Reports</h3>
            <p className="text-slate-500 text-sm mb-5 max-w-sm mx-auto">Start by running plagiarism analysis on your evaluations to detect potential academic dishonesty.</p>
          </motion.div>
        )}
      </motion.div>

      {/* Report Detail Modal */}
      <AnimatePresence>
        {selectedReport && (
          <ReportDetailModal 
            report={selectedReport} 
            onClose={() => setSelectedReport(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// Simplified Report Detail Modal
const ReportDetailModal = ({ report, onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-slate-800 rounded-2xl p-6 max-w-4xl w-full max-h-[80vh] overflow-y-auto border border-indigo-500/20"
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold text-white">Plagiarism Report - {report.subject}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <XCircle className="h-6 w-6" />
          </button>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-700/50">
              <p className="text-slate-400 text-sm">Total Students</p>
              <p className="text-2xl font-bold text-white">{report.summary?.total_students || 0}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-700/50">
              <p className="text-slate-400 text-sm">Flagged Cases</p>
              <p className="text-2xl font-bold text-yellow-400">{report.summary?.flagged_cases || 0}</p>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default PlagiarismDashboard;

import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import * as evaluationService from '../../services/evaluationService';
import * as studentService from '../../services/studentService';
import UploadBox from '../../components/upload/UploadBox';
import EmailNotificationCard from '../../components/ui/EmailNotificationCard';
import {
  Upload, FileText, User, Hash, BookOpen, AlertCircle,
  ArrowRight, Sparkles, Target, CheckCircle, Clock, XCircle, Loader2
} from 'lucide-react';

const POLL_INTERVAL = 4000; // 4 seconds

const statusConfig = {
  pending:    { label: 'Queued',      color: '#94a3b8', icon: Clock,        bg: 'rgba(148,163,184,0.1)' },
  processing: { label: 'Processing',  color: '#f59e0b', icon: Loader2,      bg: 'rgba(245,158,11,0.1)'  },
  completed:  { label: 'Completed',   color: '#10b981', icon: CheckCircle,  bg: 'rgba(16,185,129,0.1)'  },
  failed:     { label: 'Failed',      color: '#ef4444', icon: XCircle,      bg: 'rgba(239,68,68,0.1)'   },
};

const generateStudentEmail = (name, rollNo) => {
  const n = (name || 'student').toLowerCase().replace(/\s+/g, '.').replace(/[^a-z0-9.]/g, '');
  const r = (rollNo || '001').replace(/[^0-9]/g, '') || '001';
  return `${n}.${r}@stu.com`;
};

const generateStudentPassword = (name, rollNo) => {
  const n = (name || 'Student').charAt(0).toUpperCase() + (name || 'student').slice(1).toLowerCase().replace(/\s+/g, '');
  const r = (rollNo || '001').replace(/[^a-z0-9]/g, '') || '001';
  return `${n}@${r}`;
};

const UploadEvaluationPage = () => {
  const navigate = useNavigate();
  const { user, token } = useAuth();

  // Debug: verify token is alive throughout the component lifecycle
  // Remove this after confirming auth is stable
  console.debug('[UploadPage] token present:', !!token);

  const [files, setFiles] = useState({ questionPaper: null, rubrics: null, answerSheet: null });
  const [subject, setSubject] = useState('');
  const [studentName, setStudentName] = useState('');
  const [studentRollNo, setStudentRollNo] = useState('');

  const [uploading, setUploading] = useState(false);
  const [evalStatus, setEvalStatus] = useState(null); // null | 'pending' | 'processing' | 'completed' | 'failed'
  const [evaluationId, setEvaluationId] = useState(null);
  const [resultId, setResultId] = useState(null);
  const [error, setError] = useState(null);
  const [validationError, setValidationError] = useState(null);
  const [showEmailCard, setShowEmailCard] = useState(false);
  const [emailData, setEmailData] = useState(null);

  const pollRef = useRef(null);

  // Poll for status while pending/processing
  useEffect(() => {
    if (!evaluationId || evalStatus === 'completed' || evalStatus === 'failed') {
      clearInterval(pollRef.current);
      return;
    }
    pollRef.current = setInterval(async () => {
      try {
        const data = await evaluationService.getEvaluationStatus(evaluationId);
        setEvalStatus(data.status);
        if (data.status === 'completed' && data.result?.resultId) {
          const rid = data.result.resultId;
          console.log('[UploadPage] Poll complete — resultId:', rid);
          setResultId(rid);
          clearInterval(pollRef.current);
        }
        if (data.status === 'failed') {
          clearInterval(pollRef.current);
        }
      } catch (_) {}
    }, POLL_INTERVAL);
    return () => clearInterval(pollRef.current);
  }, [evaluationId, evalStatus]);

  const handleFileSelect = (key) => (file) => {
    setFiles(prev => ({ ...prev, [key]: file }));
    setValidationError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError(null);
    setError(null);

    const missing = [];
    if (!files.questionPaper) missing.push('Question Paper');
    if (!files.answerSheet) missing.push('Answer Sheet');
    if (!subject.trim()) missing.push('Subject');
    if (!studentName.trim()) missing.push('Student Name');
    if (!studentRollNo.trim()) missing.push('Roll Number');
    if (missing.length > 0) {
      setValidationError(`Missing: ${missing.join(', ')}`);
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('questionPaper', files.questionPaper);
      if (files.rubrics) {
        formData.append('rubrics', files.rubrics);
      }
      formData.append('answerSheet', files.answerSheet);
      formData.append('subject', subject.trim());
      formData.append('studentName', studentName.trim());
      formData.append('studentRollNo', studentRollNo.trim());

      const result = await evaluationService.submitEvaluation(formData);
      console.log('[UploadPage] UPLOAD RESPONSE:', result);
      console.log('[UploadPage] evaluationId:', result?.evaluationId);

      if (!result?.evaluationId) {
        throw new Error('Server did not return an evaluationId — cannot poll for status.');
      }

      setEvaluationId(result.evaluationId);
      setEvalStatus('pending');

      console.log('Student linked:', result.studentLinked);
      console.log('Student info:', result.studentInfo);

      // Create student email credentials
      const email = generateStudentEmail(studentName, studentRollNo);
      const password = generateStudentPassword(studentName, studentRollNo);
      let emailResult = { email, password, isExisting: result.studentLinked || false };

      // If student was linked, use their actual email
      if (result.studentLinked && result.studentInfo?.email) {
        emailResult.email = result.studentInfo.email;
        emailResult.isExisting = true;
      } else {
        // Try to create new student email credentials
        try {
          const created = await studentService.createStudentEmail({
            studentId: result.studentId,
            name: studentName,
            rollNumber: studentRollNo,
          });
          if (created?.data?.email) {
            emailResult = { ...created.data, isExisting: false };
          }
        } catch (emailError) {
          console.warn('Email creation failed, using generated email:', emailError);
        }
      }

      setEmailData({
        evaluationId: result.evaluationId,
        studentData: { 
          name: studentName, 
          rollNumber: studentRollNo, 
          email: emailResult.email, 
          password: emailResult.password, 
          isExisting: emailResult.isExisting 
        },
        evaluationData: { subject },
      });
      setShowEmailCard(true);

      // Post notifications (non-blocking)
      try {
        await studentService.createTeacherNotification({
          teacherId: user?.id,
          type: 'evaluation_submitted',
          title: 'Evaluation Submitted',
          message: `Evaluation for ${studentName} (${subject}) is being processed.`,
          priority: 'medium',
        });
      } catch (_) {}

    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const cfg = evalStatus ? statusConfig[evalStatus] : null;
  const StatusIcon = cfg?.icon;

  return (
    <div className="min-h-screen p-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mx-auto mb-8 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1 }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
          style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', boxShadow: '0 12px 30px rgba(99,102,241,0.35)' }}>
          <Upload className="w-8 h-8 text-white" />
        </motion.div>
        <h1 className="text-3xl font-black text-white mb-2"
          style={{ fontFamily: 'Sora,sans-serif', background: 'linear-gradient(135deg,#e2e8f0,#a5b4fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Upload Evaluation
        </h1>
        <p className="text-slate-500 text-sm font-medium">Submit student evaluations for AI-powered analysis</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="max-w-3xl mx-auto space-y-5">

        {/* Real-time status banner */}
        <AnimatePresence>
          {evalStatus && cfg && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex items-center gap-3 rounded-2xl p-4"
              style={{ background: cfg.bg, border: `1px solid ${cfg.color}30` }}>
              <StatusIcon className={`w-5 h-5 flex-shrink-0 ${evalStatus === 'processing' ? 'animate-spin' : ''}`}
                style={{ color: cfg.color }} />
              <div className="flex-1">
                <p className="text-sm font-semibold" style={{ color: cfg.color }}>
                  {evalStatus === 'pending' && 'Evaluation queued — waiting for pipeline...'}
                  {evalStatus === 'processing' && 'AI is evaluating the answer sheet... this may take a minute.'}
                  {evalStatus === 'completed' && 'Evaluation complete!'}
                  {evalStatus === 'failed' && 'Evaluation failed. Please try again.'}
                </p>
                {evalStatus === 'processing' && (
                  <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(245,158,11,0.2)' }}>
                    <motion.div className="h-full rounded-full"
                      style={{ background: '#f59e0b' }}
                      animate={{ width: ['20%', '80%', '20%'] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} />
                  </div>
                )}
              </div>
              {evalStatus === 'completed' && resultId && String(resultId) !== 'undefined' && (
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    console.log('[UploadPage] Navigating to result:', resultId);
                    navigate(`/app/teacher/results/${resultId}`);
                  }}
                  className="px-4 py-2 rounded-xl text-sm font-bold text-white flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg,#10b981,#059669)' }}>
                  View Result →
                </motion.button>
              )}
              {evalStatus === 'completed' && (!resultId || String(resultId) === 'undefined') && (
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={() => navigate('/app/teacher/results')}
                  className="px-4 py-2 rounded-xl text-sm font-bold text-white flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg,#10b981,#059669)' }}>
                  View All Results →
                </motion.button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Student Info */}
          <div className="rounded-2xl p-6"
            style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(99,102,241,0.15)', backdropFilter: 'blur(12px)' }}>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.25)' }}>
                <User className="w-4 h-4 text-indigo-400" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white" style={{ fontFamily: 'Sora,sans-serif' }}>Student Information</h2>
                <p className="text-xs text-slate-500">Enter the student's details for this evaluation</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { id: 'subject', label: 'Subject', icon: BookOpen, value: subject, onChange: setSubject, placeholder: 'e.g., Mathematics' },
                { id: 'studentName', label: 'Student Name', icon: User, value: studentName, onChange: setStudentName, placeholder: 'Full name' },
                { id: 'studentRollNo', label: 'Roll Number', icon: Hash, value: studentRollNo, onChange: setStudentRollNo, placeholder: 'e.g., STU001' },
              ].map(({ id, label, icon: Icon, value, onChange, placeholder }) => (
                <div key={id} className="space-y-1.5">
                  <label htmlFor={id} className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-widest">
                    <Icon className="w-3.5 h-3.5" />{label}
                  </label>
                  <input id={id} type="text" value={value} onChange={e => onChange(e.target.value)}
                    placeholder={placeholder} disabled={uploading || !!evalStatus}
                    className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-slate-500 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all"
                    style={{ background: 'rgba(10,15,30,0.8)', border: '1px solid rgba(99,102,241,0.2)' }} />
                </div>
              ))}
            </div>
          </div>

          {/* File Upload */}
          <div className="rounded-2xl p-6"
            style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(99,102,241,0.15)', backdropFilter: 'blur(12px)' }}>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.25)' }}>
                <Upload className="w-4 h-4 text-violet-400" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white" style={{ fontFamily: 'Sora,sans-serif' }}>Upload Documents</h2>
                <p className="text-xs text-slate-500">PDF, image, or text files up to 50MB each</p>
              </div>
            </div>
            <div className="space-y-4">
              <UploadBox label="Question Paper" description="Upload the question paper (PDF)" onFileSelect={handleFileSelect('questionPaper')} accept=".pdf" icon={FileText} disabled={!!evalStatus} />
              <UploadBox label="Evaluation Rubrics (Optional)" description="Upload the rubrics / marking scheme (will use default if not provided)" onFileSelect={handleFileSelect('rubrics')} accept=".pdf,.txt" icon={Target} disabled={!!evalStatus} />
              <UploadBox label="Student Answer Sheet" description="PDF, image, or text file" onFileSelect={handleFileSelect('answerSheet')} accept=".pdf,.jpg,.jpeg,.png,.txt" icon={FileText} disabled={!!evalStatus} />
            </div>
          </div>

          {/* Errors */}
          <AnimatePresence>
            {validationError && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex items-center gap-3 rounded-xl p-4"
                style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)' }}>
                <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <p className="text-amber-300 text-sm font-medium">{validationError}</p>
              </motion.div>
            )}
            {error && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex items-center gap-3 rounded-xl p-4"
                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)' }}>
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <p className="text-red-300 text-sm font-medium">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit */}
          {!evalStatus && (
            <motion.button type="submit" disabled={uploading}
              whileHover={{ scale: uploading ? 1 : 1.01, y: uploading ? 0 : -2 }}
              whileTap={{ scale: uploading ? 1 : 0.99 }}
              className="w-full py-4 rounded-2xl text-white font-bold text-base transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3"
              style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', boxShadow: uploading ? 'none' : '0 12px 30px rgba(99,102,241,0.35)' }}>
              {uploading
                ? <><Loader2 className="w-5 h-5 animate-spin" /> Uploading files...</>
                : <><Sparkles className="w-5 h-5" /> Submit for AI Evaluation <ArrowRight className="w-5 h-5" /></>}
            </motion.button>
          )}

          {/* New evaluation button after completion/failure */}
          {(evalStatus === 'completed' || evalStatus === 'failed') && (
            <motion.button type="button" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              onClick={() => { setEvalStatus(null); setEvaluationId(null); setResultId(null); setFiles({ questionPaper: null, rubrics: null, answerSheet: null }); setSubject(''); setStudentName(''); setStudentRollNo(''); setShowEmailCard(false); }}
              className="w-full py-4 rounded-2xl text-white font-bold text-base transition-all flex items-center justify-center gap-3"
              style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)' }}>
              <Upload className="w-5 h-5" /> Submit Another Evaluation
            </motion.button>
          )}
        </form>
      </motion.div>

      <EmailNotificationCard
        isVisible={showEmailCard}
        evaluationData={emailData}
        studentData={{
          id: emailData?.evaluationId,
          name: studentName,
          rollNumber: studentRollNo,
          email: emailData?.studentData?.email,
          password: emailData?.studentData?.password,
          isExisting: emailData?.studentData?.isExisting || false,
        }}
        onClose={() => setShowEmailCard(false)}
        isDemoMode={false}
      />
    </div>
  );
};

export default UploadEvaluationPage;

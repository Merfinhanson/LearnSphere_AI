import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ChatBox from '../../components/chat/ChatBox';
import * as studyAgentService from '../../services/studyAgentService';
import { Bot, Send, Sparkles, Brain, BookOpen, Target, Lightbulb, Zap, MessageSquare, Clock, Star, Mic, MicOff, Hash } from 'lucide-react';

const QUICK_ACTIONS = [
  { label: 'Explain Topic', prompt: 'Can you explain quantum physics in simple terms?', icon: Lightbulb, color: '#f59e0b', description: 'Get clear explanations' },
  { label: 'Generate Quiz', prompt: 'Create a 5-question quiz about algebra with varying difficulty.', icon: Target, color: '#6366f1', description: 'Test your knowledge' },
  { label: 'Study Plan', prompt: 'Help me create a 4-week study plan for my upcoming mathematics exam.', icon: BookOpen, color: '#10b981', description: 'Organize your learning' },
  { label: 'Practice Problems', prompt: 'Give me 3 practice problems for calculus with step-by-step solutions.', icon: Brain, color: '#8b5cf6', description: 'Improve your skills' },
  { label: 'Exam Tips', prompt: 'What are the best strategies for preparing for final exams?', icon: Zap, color: '#ef4444', description: 'Ace your tests' },
  { label: 'Concept Review', prompt: 'Can you review the main concepts of cellular biology for me?', icon: Hash, color: '#06b6d4', description: 'Quick refresher' },
];

const SUGGESTIONS = ['Explain like I\'m 5', 'Give real-world examples', 'What to focus on first?', 'How to remember this?', 'Common mistakes?', 'Beginner practice problems'];

const AIStudyAgentPage = () => {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedAction, setSelectedAction] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [stats, setStats] = useState({ questions: 0, concepts: 0, time: 0 });
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
  useEffect(() => {
    const interval = setInterval(() => setStats(p => ({ ...p, time: p.time + 1 })), 60000);
    return () => clearInterval(interval);
  }, []);

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;
    setMessages(p => [...p, { id: `${Date.now()}-user`, role: 'user', content: trimmed, timestamp: new Date() }]);
    setInputValue(''); setShowSuggestions(false); setIsLoading(true); setSelectedAction(null);
    setStats(p => ({ ...p, questions: p.questions + 1 }));
    try {
      const result = await studyAgentService.sendMessage(trimmed);
      const reply = result?.reply || result?.data?.reply || result?.data || 'No response received.';
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        setMessages(p => [...p, { id: `${Date.now()}-agent`, role: 'agent', content: reply, timestamp: new Date() }]);
        setStats(p => ({ ...p, concepts: p.concepts + 1 }));
      }, 800);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Unknown error';
      setIsTyping(false);
      setMessages(p => [...p, { id: `${Date.now()}-err`, role: 'agent', content: `Sorry, something went wrong: ${msg}`, timestamp: new Date() }]);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (m) => m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`;

  return (
    <div className="flex flex-col h-screen" style={{ background: 'transparent' }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        className="flex-shrink-0 px-6 py-4 flex items-center justify-between"
        style={{ borderBottom: '1px solid rgba(99,102,241,0.12)' }}>
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-400 border-2 border-slate-950 animate-pulse" />
          </div>
          <div>
            <h1 className="text-base font-black text-white" style={{ fontFamily: 'Sora, sans-serif' }}>AI Study Agent</h1>
            <p className="text-xs text-slate-500 font-medium">Your intelligent learning companion · Online</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {[
            { icon: MessageSquare, value: stats.questions, label: 'questions', color: '#6366f1' },
            { icon: Star, value: stats.concepts, label: 'concepts', color: '#f59e0b' },
            { icon: Clock, value: formatTime(stats.time), label: 'time', color: '#10b981' },
          ].map(({ icon: Icon, value, label, color }) => (
            <div key={label} className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl"
              style={{ background: `${color}10`, border: `1px solid ${color}20` }}>
              <Icon className="w-3.5 h-3.5" style={{ color }} />
              <span className="text-xs font-bold text-white">{value}</span>
              <span className="text-xs text-slate-500">{label}</span>
            </div>
          ))}
        </div>
      </motion.div>

      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Sidebar */}
        <motion.aside initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
          className="w-72 flex-shrink-0 overflow-y-auto p-4 space-y-4"
          style={{ borderRight: '1px solid rgba(99,102,241,0.1)' }}>
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Quick Actions</p>
            </div>
            <div className="space-y-2">
              {QUICK_ACTIONS.map((action, i) => (
                <motion.button key={action.label}
                  initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 + 0.1 }}
                  onClick={() => { setSelectedAction(action.label); sendMessage(action.prompt); }}
                  disabled={isLoading}
                  whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                  className="w-full p-3 rounded-xl text-left transition-all disabled:opacity-50"
                  style={{
                    background: selectedAction === action.label ? `${action.color}15` : 'rgba(99,102,241,0.05)',
                    border: `1px solid ${selectedAction === action.label ? action.color + '30' : 'rgba(99,102,241,0.1)'}`,
                  }}>
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: `${action.color}20` }}>
                      <action.icon className="w-3.5 h-3.5" style={{ color: action.color }} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">{action.label}</p>
                      <p className="text-xs text-slate-500">{action.description}</p>
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          <div style={{ borderTop: '1px solid rgba(99,102,241,0.1)', paddingTop: '1rem' }}>
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Study Tips</p>
            </div>
            <div className="space-y-2">
              {['💡 Use specific questions for better answers', '🎯 Set clear learning goals before starting', '⏰ Take breaks every 25 minutes'].map((tip, i) => (
                <div key={i} className="p-2.5 rounded-xl" style={{ background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.08)' }}>
                  <p className="text-xs text-slate-400 leading-relaxed">{tip}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.aside>

        {/* Chat Area */}
        <main className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 overflow-hidden">
            <ChatBox messages={messages} isLoading={isLoading} isTyping={isTyping} />
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="flex-shrink-0 p-4"
            style={{ borderTop: '1px solid rgba(99,102,241,0.12)' }}>
            {/* Suggestions */}
            <AnimatePresence>
              {showSuggestions && !inputValue && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                  className="mb-3 p-3 rounded-xl" style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.12)' }}>
                  <p className="text-xs text-slate-500 mb-2 font-medium">Try asking:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTIONS.map((s, i) => (
                      <button key={i} onClick={() => { setInputValue(s); setShowSuggestions(false); inputRef.current?.focus(); }}
                        className="px-2.5 py-1 text-xs font-medium rounded-lg transition-all text-slate-400 hover:text-white"
                        style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.15)' }}>
                        {s}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={(e) => { e.preventDefault(); sendMessage(inputValue); }} className="flex gap-2">
              <div className="flex items-center gap-1 mr-1">
                <motion.button type="button" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  onClick={() => setIsRecording(p => !p)}
                  className="p-2 rounded-xl transition-all"
                  style={{ background: isRecording ? 'rgba(239,68,68,0.15)' : 'rgba(99,102,241,0.08)', border: `1px solid ${isRecording ? 'rgba(239,68,68,0.3)' : 'rgba(99,102,241,0.15)'}` }}>
                  {isRecording ? <MicOff className="w-4 h-4 text-red-400" /> : <Mic className="w-4 h-4 text-slate-400" />}
                </motion.button>
              </div>
              <div className="flex-1 relative">
                <input ref={inputRef} type="text" value={inputValue}
                  onChange={(e) => { setInputValue(e.target.value); setShowSuggestions(!e.target.value && messages.length > 0); }}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(inputValue); } }}
                  onFocus={() => setShowSuggestions(!inputValue && messages.length > 0)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                  placeholder="Ask your study agent anything..."
                  disabled={isLoading}
                  className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-slate-500 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all disabled:opacity-50"
                  style={{ background: 'rgba(10,15,30,0.8)', border: '1px solid rgba(99,102,241,0.2)' }} />
              </div>
              <motion.button type="submit" disabled={isLoading || !inputValue.trim()}
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 6px 20px rgba(99,102,241,0.3)' }}>
                {isLoading ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
                    <Send className="w-4 h-4" />
                  </motion.div>
                ) : <Send className="w-4 h-4" />}
                <span className="hidden sm:block">{isLoading ? 'Thinking...' : 'Send'}</span>
              </motion.button>
            </form>
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default AIStudyAgentPage;

// Demo account detection utilities

const DEMO_ACCOUNTS = [
  'teacher@example.com',
  'student@example.com',
  'merfin22@student.com',
  'john.doe@learnsphere.ai'
  // Note: fmerfinhanson@gmail.com is NOT included - it's a real account
];

/**
 * Check if the current user is using a demo account
 * @param {Object} user - User object from AuthContext
 * @returns {boolean} - True if demo account, false if real account
 */
export const isDemoAccount = (user) => {
  if (!user || !user.email) return false;
  return DEMO_ACCOUNTS.includes(user.email.toLowerCase());
};

/**
 * Get fresh/empty data structure for new accounts
 * @param {string} type - Type of data ('dashboard', 'results', etc.)
 * @returns {Object} - Fresh data structure
 */
export const getFreshData = (type) => {
  switch (type) {
    case 'studentDashboard':
      return {
        totalMarks: 0,
        averageScore: 0,
        totalEvaluations: 0,
        subjects: [],
        scoreProgression: [],
        subjectDistribution: [],
        recentEvaluations: []
      };
    
    case 'teacherDashboard':
      return {
        totalStudents: 0,
        totalEvaluations: 0,
        averageScore: 0,
        recentEvaluations: [],
        subjectStats: [],
        monthlyStats: []
      };
    
    case 'results':
      return {
        results: [],
        totalCount: 0,
        averageScore: 0
      };
    
    case 'notifications':
      return {
        notifications: [],
        unreadCount: 0
      };
    
    default:
      return {};
  }
};

/**
 * Get welcome message for new accounts
 * @param {Object} user - User object
 * @returns {string} - Welcome message
 */
export const getWelcomeMessage = (user) => {
  if (!user) return 'Welcome to LearnSphere AI!';
  
  if (isDemoAccount(user)) {
    return `Welcome back, ${user.name || 'User'}! 👋`;
  } else {
    return `Welcome to LearnSphere AI, ${user.name || 'User'}! 🎉`;
  }
};

/**
 * Get dashboard subtitle for new vs demo accounts
 * @param {Object} user - User object
 * @returns {string} - Dashboard subtitle
 */
export const getDashboardSubtitle = (user) => {
  if (!user) return 'Track your academic progress and performance insights';
  
  if (isDemoAccount(user)) {
    return 'Track your academic progress and performance insights';
  } else {
    return 'Start your journey by taking your first evaluation!';
  }
};

export default {
  isDemoAccount,
  getFreshData,
  getWelcomeMessage,
  getDashboardSubtitle
};
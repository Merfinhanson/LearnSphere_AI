import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';

const ThemeSwitcher = () => {
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    // Load saved theme on mount
      const savedTheme = localStorage.getItem('learnsphere-theme-mode');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = savedTheme || (prefersDark ? 'dark' : 'light');
    
    setIsDarkMode(theme === 'dark');
    
    if (theme === 'light') {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
    }
    
    // Save the determined theme if it wasn't saved before
    if (!savedTheme) {
        localStorage.setItem('learnsphere-theme-mode', theme);
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = isDarkMode ? 'light' : 'dark';
    setIsDarkMode(!isDarkMode);
    
    // Apply theme to document root
    if (newTheme === 'light') {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
    }
    
    // Save preference
      localStorage.setItem('learnsphere-theme-mode', newTheme);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <motion.button
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={toggleTheme}
        className={`flex items-center gap-2 px-4 py-3 rounded-xl glass border transition-all duration-200 shadow-lg ${
          isDarkMode 
            ? 'border-indigo-500/20 hover:border-indigo-500/40' 
            : 'border-indigo-300/40 hover:border-indigo-400/60'
        }`}
        title={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
      >
        <motion.div
          key={isDarkMode ? 'dark' : 'light'}
          initial={{ rotate: -180, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="flex items-center justify-center"
        >
          {isDarkMode ? (
            <Sun className="w-5 h-5 text-yellow-400" />
          ) : (
            <Moon className="w-5 h-5 text-indigo-600" />
          )}
        </motion.div>
        <span className="text-sm font-medium">
          {isDarkMode ? (
            <span className="text-white">Light Mode</span>
          ) : (
            <span className="text-gray-700">Dark Mode</span>
          )}
        </span>
      </motion.button>
    </div>
  );
};

export default ThemeSwitcher;

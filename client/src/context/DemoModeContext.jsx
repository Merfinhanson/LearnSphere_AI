import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { isDemoAccount } from '../utils/demoUtils';

const DemoModeContext = createContext(null);

export const DemoModeProvider = ({ children }) => {
  const { user } = useAuth();
  const [demoMode, setDemoMode] = useState(false);

  // Automatically set demo mode based on user account type
  useEffect(() => {
    if (user) {
      const isDemo = isDemoAccount(user);
      setDemoMode(isDemo);
    }
  }, [user]);

  return (
    <DemoModeContext.Provider value={{ demoMode, setDemoMode }}>
      {children}
    </DemoModeContext.Provider>
  );
};

export const useDemoMode = () => useContext(DemoModeContext);

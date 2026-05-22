import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DemoModeProvider } from './context/DemoModeContext';
import AppRoutes from './routes/AppRoutes';
import ErrorBoundary from './components/ErrorBoundary';

const App = () => (
  <div className="min-h-screen">
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <DemoModeProvider>
            <AppRoutes />
          </DemoModeProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </div>
);

export default App;

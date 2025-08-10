import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AppProvider, useAppContext } from './context/AppContext';
import Layout from './components/Layout';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import FeedingPage from './pages/FeedingPage';
import DiaperPage from './pages/DiaperPage';
import SleepPage from './pages/SleepPage';
import GrowthPage from './pages/GrowthPage';
import HealthPage from './pages/HealthPage';
import SettingsPage from './pages/SettingsPage';
import './styles/custom.css';

function AppContent() {
  const { state } = useAppContext();

  if (!state.isOnboarded) {
    return (
      <Routes>
        <Route path="*" element={<OnboardingPage />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<DashboardPage />} />
        <Route path="feed" element={<FeedingPage />} />
        <Route path="diaper" element={<DiaperPage />} />
        <Route path="sleep" element={<SleepPage />} />
        <Route path="growth" element={<GrowthPage />} />
        <Route path="health" element={<HealthPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AppProvider>
      <Router>
        <AppContent />
        <Toaster position="top-center" richColors />
      </Router>
    </AppProvider>
  );
}

export default App;

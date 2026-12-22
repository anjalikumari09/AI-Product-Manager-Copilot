import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AppProvider, useApp } from './context/AppContext';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { FeatureRequestsPage } from './pages/FeatureRequestsPage';
import { FeedbackPage } from './pages/FeedbackPage';
import { LoginPage } from './pages/LoginPage';
import { OverviewPage } from './pages/OverviewPage';
import { PrdGeneratorPage } from './pages/PrdGeneratorPage';
import { PrioritizationPage } from './pages/PrioritizationPage';
import { ReportsPage } from './pages/ReportsPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { SettingsPage } from './pages/SettingsPage';
import { ThemesPage } from './pages/ThemesPage';

const AppRoutes: React.FC = () => {
  const { user } = useApp();

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/overview" replace /> : <LoginPage />}
      />

      <Route
        path="/"
        element={user ? <Layout /> : <Navigate to="/login" replace />}
      >
        <Route index element={<Navigate to="/overview" replace />} />
        <Route path="overview" element={<OverviewPage />} />
        <Route path="feedback" element={<FeedbackPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="themes" element={<ThemesPage />} />
        <Route path="features" element={<FeatureRequestsPage />} />
        <Route path="prioritization" element={<PrioritizationPage />} />
        <Route path="prd" element={<PrdGeneratorPage />} />
        <Route path="roadmap" element={<RoadmapPage />} />
        <Route path="assistant" element={<AiAssistantPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route
        path="*"
        element={<Navigate to={user ? '/overview' : '/login'} replace />}
      />
    </Routes>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;

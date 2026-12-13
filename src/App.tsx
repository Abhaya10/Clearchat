import React, { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AboutPage } from './pages/AboutPage';
import { ChatPage } from './pages/ChatPage';
import { ControlsPage } from './pages/ControlsPage';
import { DashboardPage } from './pages/DashboardPage';
import { FairnessPage } from './pages/FairnessPage';
import { ResearcherPage } from './pages/ResearcherPage';
import { useClearChatStore } from './state/store';

export const QueryParamSync: React.FC = () => {
  const location = useLocation();
  const setCondition = useClearChatStore((s) => s.setCondition);
  const setResearcherModeUnlocked = useClearChatStore((s) => s.setResearcherModeUnlocked);

  useEffect(() => {
    const windowParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(location.search);

    const modeParam = hashParams.get('mode') ?? windowParams.get('mode');
    if (modeParam === 'baseline') {
      setCondition('baseline');
    } else if (modeParam === 'clearchat') {
      setCondition('clearchat');
    }

    const researcherParam = hashParams.get('researcher') ?? windowParams.get('researcher');
    if (researcherParam === '1' || location.pathname === '/researcher') {
      setResearcherModeUnlocked(true);
    }
  }, [location.pathname, location.search, setCondition, setResearcherModeUnlocked]);

  return null;
};

export const AppRoutes: React.FC = () => (
  <>
    <QueryParamSync />
    <Layout>
      <Routes>
        <Route path="/" element={<ChatPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/controls" element={<ControlsPage />} />
        <Route path="/fairness" element={<FairnessPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/researcher" element={<ResearcherPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  </>
);

export const App: React.FC = () => (
  <HashRouter>
    <AppRoutes />
  </HashRouter>
);

export default App;

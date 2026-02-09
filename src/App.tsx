import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Staking from './pages/Staking';
import Analytics from './pages/Analytics';
import ImpactDashboard from './pages/ImpactDashboard';
import Merchants from './pages/Merchants';
import Blog from './pages/Blog';
import MerchantMap from './pages/MerchantMap';
import ImpactCalculator from './pages/ImpactCalculator';
import Tokenomics from './pages/Tokenomics';
import Roadmap from './pages/Roadmap';
import Community from './pages/Community';
import Team from './pages/Team';
import TokenAnalytics from './pages/TokenAnalytics';
import Security from './pages/Security';
import Admin from './pages/Admin';
import AdminLogin from './pages/AdminLogin';
import Exchange from './pages/Exchange';
import TradingProNew from './pages/TradingProNew';
import WalletNew from './pages/WalletNew';
import Portfolios from './pages/Portfolios';
import History from './pages/History';
import Leaderboard from './pages/Leaderboard';
import Alerts from './pages/Alerts';
import Projects from './pages/Projects';
import TestnetTest from './pages/TestnetTest';
import MainnetChecklist from './pages/MainnetChecklist';
import Navigation from './components/Navigation';
import Layout from './components/Layout';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Web3Provider } from './contexts/Web3Context';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white">Yükleniyor...</div>
      </div>
    );
  }

  return user ? <>{children}</> : <Navigate to="/" />;
}

function MainAppRoutes() {
  const [currentPage, setCurrentPage] = useState('home');
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  if (currentPage === 'home') {
    return <Home onNavigate={setCurrentPage} />;
  }

  if (currentPage === 'admin-login') {
    return <AdminLogin onNavigate={setCurrentPage} />;
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? 'bg-slate-950' : 'bg-gradient-to-br from-slate-50 to-slate-100'}`}>
      <Navigation
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        isDark={isDark}
        setIsDark={setIsDark}
      />

      <main className="pt-20">
        {currentPage === 'dashboard' && <Dashboard isDark={isDark} onNavigate={setCurrentPage} />}
        {currentPage === 'staking' && <Staking isDark={isDark} />}
        {currentPage === 'exchange' && <Exchange onNavigate={setCurrentPage} />}
        {currentPage === 'analytics' && <Analytics isDark={isDark} />}
        {currentPage === 'impact' && <ImpactDashboard isDark={isDark} />}
        {currentPage === 'merchants' && <Merchants />}
        {currentPage === 'blog' && <Blog isDark={isDark} onNavigate={setCurrentPage} />}
        {currentPage === 'map' && <MerchantMap />}
        {currentPage === 'calculator' && <ImpactCalculator />}
        {currentPage === 'tokenomics' && <Tokenomics isDark={isDark} />}
        {currentPage === 'roadmap' && <Roadmap isDark={isDark} />}
        {currentPage === 'community' && <Community isDark={isDark} />}
        {currentPage === 'team' && <Team isDark={isDark} onNavigate={setCurrentPage} />}
        {currentPage === 'token-analytics' && <TokenAnalytics isDark={isDark} onNavigate={setCurrentPage} />}
        {currentPage === 'security' && <Security isDark={isDark} onNavigate={setCurrentPage} />}
        {currentPage === 'admin' && <Admin />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Web3Provider>
        <Router>
          <Routes>
            {/* Exchange Routes */}
            <Route path="/exchange" element={
              <PrivateRoute>
                <Layout><TradingProNew /></Layout>
              </PrivateRoute>
            } />
            <Route path="/exchange/trading" element={
              <PrivateRoute>
                <Layout><TradingProNew /></Layout>
              </PrivateRoute>
            } />
            <Route path="/exchange/wallet" element={
              <PrivateRoute>
                <Layout><WalletNew /></Layout>
              </PrivateRoute>
            } />
            <Route path="/exchange/portfolios" element={
              <PrivateRoute>
                <Layout><Portfolios /></Layout>
              </PrivateRoute>
            } />
            <Route path="/exchange/leaderboard" element={
              <PrivateRoute>
                <Layout><Leaderboard /></Layout>
              </PrivateRoute>
            } />
            <Route path="/exchange/alerts" element={
              <PrivateRoute>
                <Layout><Alerts /></Layout>
              </PrivateRoute>
            } />
            <Route path="/exchange/history" element={
              <PrivateRoute>
                <Layout><History /></Layout>
              </PrivateRoute>
            } />
            <Route path="/exchange/projects" element={
              <PrivateRoute>
                <Layout><Projects /></Layout>
              </PrivateRoute>
            } />

            {/* Development & Testing Routes */}
            <Route path="/testnet-test" element={
              <PrivateRoute>
                <Layout><TestnetTest /></Layout>
              </PrivateRoute>
            } />
            <Route path="/mainnet-checklist" element={
              <PrivateRoute>
                <Layout><MainnetChecklist /></Layout>
              </PrivateRoute>
            } />

            {/* Main App Routes */}
            <Route path="/*" element={<MainAppRoutes />} />
          </Routes>
        </Router>
      </Web3Provider>
    </AuthProvider>
  );
}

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
import Presale from './pages/Presale';
import Tokenomics from './pages/Tokenomics';
import Roadmap from './pages/Roadmap';
import Community from './pages/Community';
import Team from './pages/Team';
import TokenAnalytics from './pages/TokenAnalytics';
import Security from './pages/Security';
import Admin from './pages/Admin';
import AdminLogin from './pages/AdminLogin';
import Exchange from './pages/Exchange';
import Navigation from './components/Navigation';
import { AuthProvider } from './contexts/AuthContext';

export default function App() {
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
    return (
      <AuthProvider>
        <Home onNavigate={setCurrentPage} />
      </AuthProvider>
    );
  }

  if (currentPage === 'admin-login') {
    return (
      <AuthProvider>
        <AdminLogin onNavigate={setCurrentPage} />
      </AuthProvider>
    );
  }

  return (
    <AuthProvider>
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
          {currentPage === 'presale' && <Presale isDark={isDark} />}
          {currentPage === 'tokenomics' && <Tokenomics isDark={isDark} />}
          {currentPage === 'roadmap' && <Roadmap isDark={isDark} />}
          {currentPage === 'community' && <Community isDark={isDark} />}
          {currentPage === 'team' && <Team isDark={isDark} onNavigate={setCurrentPage} />}
          {currentPage === 'token-analytics' && <TokenAnalytics isDark={isDark} onNavigate={setCurrentPage} />}
          {currentPage === 'security' && <Security isDark={isDark} onNavigate={setCurrentPage} />}
          {currentPage === 'admin' && <Admin />}
        </main>
      </div>
    </AuthProvider>
  );
}

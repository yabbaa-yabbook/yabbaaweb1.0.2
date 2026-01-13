import { useState } from 'react';
import { Moon, Sun, TrendingUp, Leaf, MapPin, Calculator, BookOpen, User, LogOut, Coins } from 'lucide-react';
import WalletConnect from './WalletConnect';
import LanguageSwitcher from './LanguageSwitcher';
import AuthModal from './AuthModal';
import { useAuth } from '../contexts/AuthContext';

interface NavigationProps {
  currentPage: string;
  setCurrentPage: (page: string) => void;
  isDark: boolean;
  setIsDark: (isDark: boolean) => void;
}

export default function Navigation({ currentPage, setCurrentPage, isDark, setIsDark }: NavigationProps) {
  const { user, profile, signOut } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
    { id: 'impact', label: 'Impact', icon: Leaf },
    { id: 'calculator', label: 'Calculator', icon: Calculator },
    { id: 'map', label: 'Map', icon: MapPin },
    { id: 'blog', label: 'Blog', icon: BookOpen },
  ];

  const handleSignOut = async () => {
    await signOut();
    setShowUserMenu(false);
  };

  return (
    <>
    <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${
      isDark
        ? 'bg-slate-900/95 border-slate-800'
        : 'bg-white/95 border-slate-200'
    } border-b backdrop-blur-sm`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <button
            onClick={() => setCurrentPage('home')}
            className="flex items-center gap-3 hover:opacity-80 transition"
          >
            <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 via-orange-600 to-red-600 shadow-lg flex items-center justify-center overflow-hidden">
              <img
                src="/MT_cat_white-removebg-preview.png"
                alt="Yabbaa Logo"
                className="w-10 h-10 object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                  if (fallback) fallback.classList.remove('hidden');
                }}
              />
              <Coins className="w-7 h-7 text-white hidden" strokeWidth={2.5} />
            </div>
            <h1 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Yabbaa Token
            </h1>
          </button>

          <div className="hidden sm:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentPage(item.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                    isActive
                      ? isDark
                        ? 'bg-green-600/20 text-green-400'
                        : 'bg-green-50 text-green-600'
                      : isDark
                      ? 'text-slate-400 hover:text-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <LanguageSwitcher />

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    isDark
                      ? 'bg-slate-800 text-white hover:bg-slate-700'
                      : 'bg-slate-200 text-slate-900 hover:bg-slate-300'
                  }`}
                >
                  <User className="w-5 h-5" />
                  <span className="text-sm font-medium">{profile?.username || 'User'}</span>
                </button>

                {showUserMenu && (
                  <div className={`absolute right-0 mt-2 w-48 rounded-lg shadow-lg border ${
                    isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                  }`}>
                    <div className="p-4 border-b border-slate-700">
                      <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {profile?.username}
                      </p>
                      <p className="text-xs text-slate-400 truncate">{profile?.email}</p>
                    </div>
                    <div className="p-2">
                      <WalletConnect isDark={isDark} />
                    </div>
                    <button
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Çıkış Yap
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="bg-gradient-to-r from-orange-500 to-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:from-orange-600 hover:to-red-700 transition-all"
              >
                Giriş Yap
              </button>
            )}

            <button
              onClick={() => setIsDark(!isDark)}
              className={`p-2 rounded-lg transition-all duration-300 ${
                isDark
                  ? 'bg-slate-800 text-yellow-400 hover:bg-slate-700'
                  : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
              }`}
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>
    </nav>
    </>
  );
}

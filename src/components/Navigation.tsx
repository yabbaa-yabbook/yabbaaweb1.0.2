import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Moon, Sun, TrendingUp, User, LogOut, Rocket, PieChart, ShoppingCart, Lock, Users, BarChart3, Newspaper, Shield, Store, Settings, ChevronDown, FileText, Mail, Info, BookOpen, Palette } from 'lucide-react';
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
  const navigate = useNavigate();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showContactMenu, setShowContactMenu] = useState(false);

  const navItems = [
    { id: 'presale', label: 'Presale', icon: ShoppingCart },
    { id: 'exchange', label: 'Exchange', icon: TrendingUp },
    { id: 'merchants', label: 'Isletmeler', icon: Store },
    { id: 'token-analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'staking', label: 'Staking', icon: Lock },
    { id: 'tokenomics', label: 'Tokenomics', icon: PieChart },
    { id: 'blog', label: 'Blog', icon: Newspaper },
    { id: 'security', label: 'Security', icon: Shield },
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
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20 gap-2 sm:gap-4">
          <button
            onClick={() => setCurrentPage('home')}
            className="flex items-center gap-2 sm:gap-3 hover:opacity-80 transition flex-shrink-0"
          >
            <div className="relative w-14 h-14 rounded-xl bg-gradient-to-br from-orange-500 via-orange-600 to-red-600 shadow-lg flex items-center justify-center overflow-hidden group p-1">
              <div className="absolute inset-0 bg-white/10 group-hover:bg-white/20 transition-all duration-300"></div>
              <img
                src="/mt_cat_white-removebg-preview.png"
                alt="Yabbaa Logo"
                className="w-full h-full relative z-10 object-contain"
              />
            </div>
            <h1 className={`hidden sm:block text-lg sm:text-xl font-bold whitespace-nowrap ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Yabbaa Token
            </h1>
          </button>

          <div className="hidden md:flex items-center gap-0.5 lg:gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.id === 'exchange') {
                      if (user) {
                        navigate('/exchange');
                      } else {
                        setShowAuthModal(true);
                      }
                    } else {
                      setCurrentPage(item.id);
                    }
                  }}
                  className={`flex items-center gap-1.5 px-3 lg:px-4 py-2 rounded-lg transition-all duration-200 text-xs lg:text-sm whitespace-nowrap ${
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
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="relative">
              <button
                onClick={() => setShowContactMenu(!showContactMenu)}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg transition-all text-xs sm:text-sm font-medium ${
                  isDark
                    ? 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Info className="w-4 h-4" />
                <span className="hidden lg:inline">Info</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showContactMenu ? 'rotate-180' : ''}`} />
              </button>

              {showContactMenu && (
                <div className={`absolute right-0 mt-2 w-56 rounded-lg shadow-xl border overflow-hidden ${
                  isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                }`}>
                  <button
                    onClick={() => {
                      setCurrentPage('home');
                      setShowContactMenu(false);
                      setTimeout(() => {
                        const contactBtn = document.querySelector('[data-contact]') as HTMLButtonElement;
                        contactBtn?.click();
                      }, 100);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                      isDark ? 'hover:bg-slate-700 text-slate-200' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <Mail className="w-4 h-4 text-orange-500" />
                    <span>Contact Us</span>
                  </button>

                  <button
                    onClick={() => {
                      setCurrentPage('home');
                      setShowContactMenu(false);
                      setTimeout(() => {
                        const privacyBtn = document.querySelector('[data-privacy-policy]') as HTMLButtonElement;
                        privacyBtn?.click();
                      }, 100);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                      isDark ? 'hover:bg-slate-700 text-slate-200' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <Shield className="w-4 h-4 text-blue-500" />
                    <span>Privacy Policy</span>
                  </button>

                  <button
                    onClick={() => {
                      setCurrentPage('home');
                      setShowContactMenu(false);
                      setTimeout(() => {
                        const termsBtn = document.querySelector('[data-terms]') as HTMLButtonElement;
                        termsBtn?.click();
                      }, 100);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                      isDark ? 'hover:bg-slate-700 text-slate-200' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <FileText className="w-4 h-4 text-green-500" />
                    <span>Terms of Use</span>
                  </button>

                  <button
                    onClick={() => {
                      setCurrentPage('home');
                      setShowContactMenu(false);
                      setTimeout(() => {
                        const cookieBtn = document.querySelector('[data-cookie]') as HTMLButtonElement;
                        cookieBtn?.click();
                      }, 100);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                      isDark ? 'hover:bg-slate-700 text-slate-200' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <Info className="w-4 h-4 text-purple-500" />
                    <span>Cookie Policy</span>
                  </button>

                  <button
                    onClick={() => {
                      setCurrentPage('home');
                      setShowContactMenu(false);
                      setTimeout(() => {
                        const whitepaperBtn = document.querySelector('[data-whitepaper]') as HTMLButtonElement;
                        whitepaperBtn?.click();
                      }, 100);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                      isDark ? 'hover:bg-slate-700 text-slate-200' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <BookOpen className="w-4 h-4 text-yellow-500" />
                    <span>Whitepaper</span>
                  </button>

                  <button
                    onClick={() => {
                      setCurrentPage('home');
                      setShowContactMenu(false);
                      setTimeout(() => {
                        const brandBtn = document.querySelector('[data-brand-kit]') as HTMLButtonElement;
                        brandBtn?.click();
                      }, 100);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                      isDark ? 'hover:bg-slate-700 text-slate-200' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <Palette className="w-4 h-4 text-pink-500" />
                    <span>Brand Kit</span>
                  </button>
                </div>
              )}
            </div>

            <LanguageSwitcher />

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className={`flex items-center gap-2 px-2.5 sm:px-4 py-2 rounded-lg transition-all text-sm ${
                    isDark
                      ? 'bg-slate-800 text-white hover:bg-slate-700'
                      : 'bg-slate-200 text-slate-900 hover:bg-slate-300'
                  }`}
                >
                  <User className="w-4 h-4 lg:w-5 lg:h-5" />
                  <span className="hidden sm:inline font-medium">{profile?.username || 'User'}</span>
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
                      Cikis Yap
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="bg-gradient-to-r from-orange-500 to-red-600 text-white px-3 sm:px-4 py-2 rounded-lg font-semibold text-sm hover:from-orange-600 hover:to-red-700 transition-all whitespace-nowrap"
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

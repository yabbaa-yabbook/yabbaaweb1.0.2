import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, FileText, Download, Leaf, Heart, Store, Globe, Waves, Wind, Lock, ArrowUp, Mail, CheckCircle2, ChevronDown, Shield, Network, Zap, Target, Smartphone, TrendingUp, Rocket, Users, LogIn, ArrowDownUp } from 'lucide-react';
import WhitepaperModal from '../components/WhitepaperModal';
import PrivacyPolicyModal from '../components/PrivacyPolicyModal';
import TermsOfUseModal from '../components/TermsOfUseModal';
import BrandKitModal from '../components/BrandKitModal';
import CookiePolicyModal from '../components/CookiePolicyModal';
import ContactModal from '../components/ContactModal';
import AuthModal from '../components/AuthModal';
import LiveCounter from '../components/LiveCounter';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { useIntersectionObserver } from '../hooks/useIntersectionObserver';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';

interface HomeProps {
  onNavigate?: (page: string) => void;
}

export default function Home({ onNavigate }: HomeProps) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showWhitepaper, setShowWhitepaper] = useState(false);
  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false);
  const [showTermsOfUse, setShowTermsOfUse] = useState(false);
  const [showBrandKit, setShowBrandKit] = useState(false);
  const [showCookiePolicy, setShowCookiePolicy] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const featuresSection = useIntersectionObserver();
  const tokenomicsSection = useIntersectionObserver();
  const roadmapSection = useIntersectionObserver();
  const testimonialsSection = useIntersectionObserver();

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubscribed(true);
    setTimeout(() => {
      setEmail('');
      setSubscribed(false);
    }, 3000);
  };

  const handleLaunchApp = () => {
    if (onNavigate) {
      onNavigate('dashboard');
    }
  };

  const handleStaking = () => {
    if (onNavigate) {
      onNavigate('staking');
    }
  };

  const handleExchange = () => {
    if (user) {
      navigate('/exchange');
    } else {
      setShowAuthModal(true);
    }
  };

  const smoothScrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <WhitepaperModal isOpen={showWhitepaper} onClose={() => setShowWhitepaper(false)} />
      <PrivacyPolicyModal isOpen={showPrivacyPolicy} onClose={() => setShowPrivacyPolicy(false)} />
      <TermsOfUseModal isOpen={showTermsOfUse} onClose={() => setShowTermsOfUse(false)} />
      <BrandKitModal isOpen={showBrandKit} onClose={() => setShowBrandKit(false)} />
      <CookiePolicyModal isOpen={showCookiePolicy} onClose={() => setShowCookiePolicy(false)} />
      <ContactModal isOpen={showContact} onClose={() => setShowContact(false)} />
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={() => navigate('/exchange')}
      />
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
      <nav className="fixed top-0 w-full bg-slate-900/80 backdrop-blur-md border-b border-slate-700/50 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <img src="/mt_cat_white-removebg-preview.png" alt="Yabbaa Logo" className="w-10 h-10" />
              <span className="text-2xl font-bold text-white">Yabbaa Token</span>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <button onClick={() => smoothScrollTo('features')} className="text-slate-300 hover:text-white transition">{t.nav.features}</button>
              <button onClick={() => smoothScrollTo('tokenomics')} className="text-slate-300 hover:text-white transition">{t.nav.tokenomics}</button>
              <button onClick={() => smoothScrollTo('roadmap')} className="text-slate-300 hover:text-white transition">{t.nav.roadmap}</button>
              <button onClick={() => smoothScrollTo('faq')} className="text-slate-300 hover:text-white transition">{t.nav.faq}</button>
              <LanguageSwitcher />
              <button
                onClick={handleExchange}
                className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-2 rounded-lg font-semibold hover:from-green-600 hover:to-emerald-700 transition flex items-center gap-2"
              >
                <ArrowDownUp className="w-4 h-4" />
                Exchange
              </button>
              <button
                onClick={handleStaking}
                className="bg-gradient-to-r from-orange-500 to-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:from-orange-600 hover:to-red-700 transition flex items-center gap-2"
              >
                <Lock className="w-4 h-4" />
                {t.nav.startStaking}
              </button>
              {!user && (
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-2 rounded-lg font-semibold hover:from-green-600 hover:to-emerald-700 transition flex items-center gap-2"
                >
                  <LogIn className="w-4 h-4" />
                  Giriş Yap
                </button>
              )}
              <button
                onClick={handleLaunchApp}
                className="bg-slate-800 text-white px-6 py-2 rounded-lg font-semibold hover:bg-slate-700 transition border border-slate-700"
              >
                {t.nav.launchApp}
              </button>
            </div>
          </div>
        </div>
      </nav>

      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <div className="inline-flex items-center space-x-2 bg-green-500/10 border border-green-500/30 rounded-full px-4 py-2 mb-8">
              <Leaf className="w-4 h-4 text-green-500" />
              <span className="text-green-400 text-sm font-medium">{t.hero.badge}</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
              {t.hero.title}
              <span className="block bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent">
                {t.hero.titleGreen}
              </span>
            </h1>
            <p className="text-xl text-slate-400 mb-10 max-w-3xl mx-auto">
              {t.hero.subtitle}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={handleExchange}
                className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:from-green-600 hover:to-emerald-700 transition flex items-center space-x-2 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <ArrowDownUp className="w-5 h-5" />
                <span>Start Trading</span>
              </button>
              <button
                onClick={handleStaking}
                className="bg-gradient-to-r from-orange-500 to-red-600 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:from-orange-600 hover:to-red-700 transition flex items-center space-x-2 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <Lock className="w-5 h-5" />
                <span>{t.hero.startStaking}</span>
              </button>
              <button
                onClick={handleLaunchApp}
                className="bg-slate-800 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-slate-700 transition flex items-center space-x-2 border border-slate-700"
              >
                <span>{t.hero.launchApp}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => setShowWhitepaper(true)}
                className="bg-slate-800 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-slate-700 transition flex items-center space-x-2 border border-slate-700"
              >
                <FileText className="w-5 h-5" />
                <span>{t.hero.readWhitepaper}</span>
              </button>
            </div>
          </div>

          <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 hover:border-green-500/50 transition">
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-14 h-14 rounded-xl flex items-center justify-center mb-6">
                <Leaf className="w-7 h-7 text-green-500" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">{t.features.ecoImpact}</h3>
              <p className="text-slate-400">{t.features.ecoImpactDesc}</p>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 hover:border-green-500/50 transition">
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-14 h-14 rounded-xl flex items-center justify-center mb-6">
                <Store className="w-7 h-7 text-green-500" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">{t.features.localCommerce}</h3>
              <p className="text-slate-400">{t.features.localCommerceDesc}</p>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 hover:border-green-500/50 transition">
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-14 h-14 rounded-xl flex items-center justify-center mb-6">
                <Heart className="w-7 h-7 text-green-500" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">{t.features.transparentGiving}</h3>
              <p className="text-slate-400">{t.features.transparentGivingDesc}</p>
            </div>
          </div>
        </div>
      </section>

      <LiveCounter />

      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900/50">
        <div ref={featuresSection.ref} className={`max-w-7xl mx-auto ${featuresSection.isVisible ? 'animate-slide-up' : 'opacity-0'}`}>
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Green Commerce Ecosystem</h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              Every transaction makes a positive impact on the environment and local economy
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8">
              <div className="flex items-start space-x-4">
                <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Leaf className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Environmental Donations</h3>
                  <p className="text-slate-400">0.5% of every transaction automatically funds verified reforestation, ocean cleanup, and renewable energy projects worldwide.</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8">
              <div className="flex items-start space-x-4">
                <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Globe className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Carbon Offset Tracking</h3>
                  <p className="text-slate-400">See your real-time environmental impact. Track trees planted, CO2 offset, and ocean plastic removed through your transactions.</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8">
              <div className="flex items-start space-x-4">
                <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Store className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Local Business Network</h3>
                  <p className="text-slate-400">Accepted by local merchants in your area. Earn loyalty points, exclusive discounts, and support your community economy.</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8">
              <div className="flex items-start space-x-4">
                <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Heart className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Merchant Rewards</h3>
                  <p className="text-slate-400">Local businesses earn staking rewards and reduced fees. Incentivizing sustainable, community-focused commerce.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="tokenomics" className="py-20 px-4 sm:px-6 lg:px-8">
        <div ref={tokenomicsSection.ref} className={`max-w-7xl mx-auto ${tokenomicsSection.isVisible ? 'animate-slide-up' : 'opacity-0'}`}>
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Tokenomics</h2>
            <p className="text-xl text-slate-400">Designed for sustainable growth and long-term value</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-slate-400 font-medium">Total Supply</span>
                  <span className="text-2xl font-bold text-white">1,000,000,000</span>
                </div>
                <div className="text-sm text-slate-500">Fixed maximum supply</div>
              </div>

              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-slate-400 font-medium">Eco Donation</span>
                  <span className="text-2xl font-bold text-green-500">0.5%</span>
                </div>
                <div className="text-sm text-slate-500">Per transaction to environment</div>
              </div>

              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-slate-400 font-medium">Merchant Fund</span>
                  <span className="text-2xl font-bold text-green-500">1%</span>
                </div>
                <div className="text-sm text-slate-500">Supports local business network</div>
              </div>

              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-slate-400 font-medium">Max Transaction</span>
                  <span className="text-2xl font-bold text-white">10,000,000</span>
                </div>
                <div className="text-sm text-slate-500">1% of total supply limit</div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-sm border border-slate-700 rounded-2xl p-8">
              <h3 className="text-2xl font-bold text-white mb-6">Token Distribution</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-400">Liquidity Pool</span>
                    <span className="text-white font-semibold">40%</span>
                  </div>
                  <div className="bg-slate-700 rounded-full h-3 overflow-hidden">
                    <div className="bg-gradient-to-r from-orange-500 to-red-600 h-full" style={{ width: '40%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-400">Staking Rewards</span>
                    <span className="text-white font-semibold">30%</span>
                  </div>
                  <div className="bg-slate-700 rounded-full h-3 overflow-hidden">
                    <div className="bg-gradient-to-r from-orange-500 to-red-600 h-full" style={{ width: '30%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-400">Treasury</span>
                    <span className="text-white font-semibold">15%</span>
                  </div>
                  <div className="bg-slate-700 rounded-full h-3 overflow-hidden">
                    <div className="bg-gradient-to-r from-orange-500 to-red-600 h-full" style={{ width: '15%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-400">Team & Development</span>
                    <span className="text-white font-semibold">10%</span>
                  </div>
                  <div className="bg-slate-700 rounded-full h-3 overflow-hidden">
                    <div className="bg-gradient-to-r from-orange-500 to-red-600 h-full" style={{ width: '10%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-400">Marketing</span>
                    <span className="text-white font-semibold">5%</span>
                  </div>
                  <div className="bg-slate-700 rounded-full h-3 overflow-hidden">
                    <div className="bg-gradient-to-r from-orange-500 to-red-600 h-full" style={{ width: '5%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="roadmap" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900/50">
        <div ref={roadmapSection.ref} className={`max-w-7xl mx-auto ${roadmapSection.isVisible ? 'animate-slide-up' : 'opacity-0'}`}>
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Roadmap</h2>
            <p className="text-xl text-slate-400">Building the future of green commerce</p>
          </div>

          <div className="relative">
            <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-1 bg-gradient-to-b from-green-500 to-emerald-600 hidden md:block"></div>

            <div className="space-y-12">
              <div className="relative flex items-center">
                <div className="md:w-1/2 md:pr-12 md:text-right">
                  <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 hover:border-green-500/50 transition">
                    <div className="inline-block bg-gradient-to-r from-green-500 to-emerald-600 text-white px-3 py-1 rounded-full text-sm font-semibold mb-3">
                      Q1 2026 - In Progress
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Token Launch</h3>
                    <ul className="text-slate-400 space-y-1">
                      <li>🔄 Token deployment on Polygon</li>
                      <li>🔄 DEX listing (QuickSwap)</li>
                      <li>🔄 Website & dashboard launch</li>
                      <li>🔄 First environmental partner secured</li>
                    </ul>
                  </div>
                </div>
                <div className="hidden md:block absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-green-500 rounded-full border-4 border-slate-900"></div>
                <div className="md:w-1/2"></div>
              </div>

              <div className="relative flex items-center">
                <div className="md:w-1/2"></div>
                <div className="hidden md:block absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-green-500 rounded-full border-4 border-slate-900"></div>
                <div className="md:w-1/2 md:pl-12">
                  <div className="bg-slate-800/50 backdrop-blur-sm border border-green-500 rounded-2xl p-6">
                    <div className="inline-block bg-slate-700 text-slate-400 px-3 py-1 rounded-full text-sm font-semibold mb-3">
                      Q2 2026
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Merchant Pilot</h3>
                    <ul className="text-slate-400 space-y-1">
                      <li>• 100 merchant pilot program launch</li>
                      <li>• Carbon tracking dashboard live</li>
                      <li>• CoinGecko/CoinMarketCap listing</li>
                      <li>• First impact report published</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="relative flex items-center">
                <div className="md:w-1/2 md:pr-12 md:text-right">
                  <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 hover:border-green-500/50 transition">
                    <div className="inline-block bg-slate-700 text-slate-400 px-3 py-1 rounded-full text-sm font-semibold mb-3">
                      Q3 2026
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Scale & Expansion</h3>
                    <ul className="text-slate-400 space-y-1">
                      <li>• 1,000+ merchant network</li>
                      <li>• Mobile payment app launch</li>
                      <li>• Major CEX listings (2-3 exchanges)</li>
                      <li>• 5 city regional expansion</li>
                    </ul>
                  </div>
                </div>
                <div className="hidden md:block absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-slate-700 rounded-full border-4 border-slate-900"></div>
                <div className="md:w-1/2"></div>
              </div>

              <div className="relative flex items-center">
                <div className="md:w-1/2"></div>
                <div className="hidden md:block absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-slate-700 rounded-full border-4 border-slate-900"></div>
                <div className="md:w-1/2 md:pl-12">
                  <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 hover:border-green-500/50 transition">
                    <div className="inline-block bg-slate-700 text-slate-400 px-3 py-1 rounded-full text-sm font-semibold mb-3">
                      Q4 2026 - Q1 2027
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Global Impact</h3>
                    <ul className="text-slate-400 space-y-1">
                      <li>• 10,000+ global merchant network</li>
                      <li>• NFT impact certificates launch</li>
                      <li>• DAO governance implementation</li>
                      <li>• $1M+ environmental fund</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Our Environmental Partners</h2>
            <p className="text-xl text-slate-400">Working with world-leading organizations to create real impact</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 hover:border-green-500/50 transition text-center">
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Leaf className="w-10 h-10 text-green-500" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">One Tree Planted</h3>
              <p className="text-slate-400 mb-4">Global reforestation partner planting trees across 5 continents</p>
              <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3">
                <div className="text-3xl font-bold text-green-400 mb-1">18,943</div>
                <div className="text-sm text-slate-400">Trees Planted</div>
              </div>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 hover:border-blue-500/50 transition text-center">
              <div className="bg-gradient-to-br from-blue-500/20 to-cyan-600/20 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Waves className="w-10 h-10 text-blue-500" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">The Ocean Cleanup</h3>
              <p className="text-slate-400 mb-4">Removing plastic pollution from oceans and rivers worldwide</p>
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                <div className="text-3xl font-bold text-blue-400 mb-1">3,856 kg</div>
                <div className="text-sm text-slate-400">Plastic Removed</div>
              </div>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 hover:border-orange-500/50 transition text-center">
              <div className="bg-gradient-to-br from-orange-500/20 to-amber-600/20 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Wind className="w-10 h-10 text-orange-500" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Solar Alliance</h3>
              <p className="text-slate-400 mb-4">Funding renewable energy projects in developing nations</p>
              <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-3">
                <div className="text-3xl font-bold text-orange-400 mb-1">1,247 tons</div>
                <div className="text-sm text-slate-400">CO2 Offset</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div ref={testimonialsSection.ref} className={`max-w-7xl mx-auto ${testimonialsSection.isVisible ? 'animate-slide-up' : 'opacity-0'}`}>
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">What People Are Saying</h2>
            <p className="text-xl text-slate-400">Join thousands of users making a positive impact</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 hover:border-green-500/50 transition">
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  SM
                </div>
                <div>
                  <h4 className="text-white font-semibold">Sarah Mitchell</h4>
                  <p className="text-slate-400 text-sm">Local Business Owner</p>
                </div>
              </div>
              <p className="text-slate-300 leading-relaxed mb-4">
                "Accepting YAB tokens has brought new customers to my coffee shop. The environmental impact tracking is incredible - we've already offset 2 tons of CO2!"
              </p>
              <div className="flex text-orange-500">
                {'★'.repeat(5)}
              </div>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 hover:border-green-500/50 transition">
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  JC
                </div>
                <div>
                  <h4 className="text-white font-semibold">James Chen</h4>
                  <p className="text-slate-400 text-sm">Crypto Investor</p>
                </div>
              </div>
              <p className="text-slate-300 leading-relaxed mb-4">
                "Finally, a token with real-world utility and environmental impact. The staking rewards are great, and I love knowing my investment helps plant trees."
              </p>
              <div className="flex text-orange-500">
                {'★'.repeat(5)}
              </div>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 hover:border-green-500/50 transition">
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  ER
                </div>
                <div>
                  <h4 className="text-white font-semibold">Emma Rodriguez</h4>
                  <p className="text-slate-400 text-sm">Environmental Activist</p>
                </div>
              </div>
              <p className="text-slate-300 leading-relaxed mb-4">
                "This is how cryptocurrency should work. Every purchase contributes to ocean cleanup and reforestation. Transparent, impactful, and easy to use."
              </p>
              <div className="flex text-orange-500">
                {'★'.repeat(5)}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Join Our Community</h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              Be part of the green commerce revolution. Get exclusive updates, early access, and community rewards.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 text-center hover:border-green-500/50 transition transform hover:scale-105">
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">15,000+</h3>
              <p className="text-slate-400">Community Members</p>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 text-center hover:border-green-500/50 transition transform hover:scale-105">
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Store className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">500+</h3>
              <p className="text-slate-400">Partner Merchants</p>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 text-center hover:border-green-500/50 transition transform hover:scale-105">
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Globe className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">25+</h3>
              <p className="text-slate-400">Countries Reached</p>
            </div>
          </div>

          <div className="max-w-2xl mx-auto">
            <div className="bg-gradient-to-br from-orange-500/10 to-red-600/10 border border-orange-500/30 rounded-3xl p-8 md:p-12">
              <Mail className="w-12 h-12 text-orange-500 mx-auto mb-4" />
              <h3 className="text-3xl font-bold text-white mb-3 text-center">Stay Updated</h3>
              <p className="text-slate-400 mb-6 text-center">
                Subscribe to get the latest news, token updates, and exclusive offers.
              </p>

              {subscribed ? (
                <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-6 flex items-center justify-center space-x-3">
                  <CheckCircle2 className="w-6 h-6 text-green-500" />
                  <span className="text-green-400 font-semibold">Successfully subscribed! Check your email.</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                    className="flex-1 px-6 py-4 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 transition"
                  />
                  <button
                    type="submit"
                    className="bg-gradient-to-r from-orange-500 to-red-600 text-white px-8 py-4 rounded-lg font-semibold hover:from-orange-600 hover:to-red-700 transition whitespace-nowrap"
                  >
                    Subscribe Now
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Frequently Asked Questions</h2>
            <p className="text-xl text-slate-400">Everything you need to know about Yabbaa Token</p>
          </div>

          <div className="space-y-4">
            {[
              {
                q: "What is Yabbaa Token (YAB)?",
                a: "Yabbaa Token is a green commerce cryptocurrency built on Polygon blockchain. It automatically funds environmental projects with 0.5% of every transaction while empowering local businesses through blockchain technology."
              },
              {
                q: "How do I buy YAB tokens?",
                a: "You can purchase YAB tokens on QuickSwap DEX on Polygon network. Connect your wallet (MetaMask recommended), ensure you have MATIC for gas fees, and swap your tokens for YAB. Detailed instructions are available in our dashboard."
              },
              {
                q: "What makes YAB different from other tokens?",
                a: "YAB uniquely combines environmental impact with local commerce. Every transaction automatically donates to verified environmental projects, supports local merchants, and provides transparent tracking of your carbon offset impact."
              },
              {
                q: "How does the environmental donation work?",
                a: "0.5% of every YAB transaction is automatically sent to our verified environmental wallet. These funds are distributed to partner organizations like One Tree Planted, The Ocean Cleanup, and renewable energy projects. All donations are tracked on-chain for full transparency."
              },
              {
                q: "Can I stake my YAB tokens?",
                a: "Yes! YAB offers staking with competitive APY rates. Lock your tokens for various periods (30, 90, or 180 days) to earn rewards while supporting the ecosystem. Visit our Staking page to get started."
              },
              {
                q: "How can my business accept YAB?",
                a: "Local merchants can register through our Merchant Program. Benefits include reduced transaction fees, staking rewards, and access to our growing customer base. Register on our Merchants page or contact our team."
              },
              {
                q: "Is YAB token secure?",
                a: "Absolutely. YAB smart contracts are built with OpenZeppelin security standards, audited by leading firms, and include anti-whale measures, emergency pause functionality, and transparent operations. All code is open-source and verified on Polygonscan."
              },
              {
                q: "What is the total supply of YAB?",
                a: "The total supply is fixed at 1,000,000,000 YAB tokens. The distribution includes 40% for liquidity, 30% for staking rewards, 15% treasury, 10% team (vested), and 5% marketing. No additional tokens can be minted."
              }
            ].map((faq, index) => (
              <div key={index} className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl overflow-hidden hover:border-green-500/50 transition">
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left"
                >
                  <span className="text-lg font-semibold text-white pr-4">{faq.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-green-500 flex-shrink-0 transition-transform ${
                      openFaq === index ? 'transform rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === index && (
                  <div className="px-6 pb-5">
                    <p className="text-slate-400 leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-orange-900/20 via-slate-900 to-green-900/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-block bg-gradient-to-r from-orange-500 to-green-500 text-white px-6 py-2 rounded-full text-sm font-semibold mb-4 animate-pulse">
              New Features
            </div>
            <h2 className="text-4xl md:text-6xl font-bold text-white mb-6 bg-gradient-to-r from-orange-500 via-green-500 to-orange-500 bg-clip-text text-transparent animate-gradient">
              Take Your Business to<br />Higher Levels
            </h2>
            <p className="text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed">
              YAB Token is a next-generation crypto payment tool for applications. It offers instant wallet transfers,
              multi-crypto asset support, and exchange opportunities with current prices on local and international exchanges.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            <div className="group bg-gradient-to-br from-orange-500/10 to-green-500/10 border border-orange-500/30 rounded-3xl p-8 hover:border-orange-500/50 hover:shadow-xl hover:shadow-orange-500/20 transition-all duration-300 transform hover:scale-105">
              <div className="bg-gradient-to-br from-orange-500 to-green-500 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform duration-300">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Payment Tool</h3>
              <p className="text-slate-300 leading-relaxed">
                YAB Token sharing and transfer can be made between wallets instantly in the application.
                Many crypto assets can be exchanged at current prices.
              </p>
            </div>

            <div className="group bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-3xl p-8 hover:border-green-500/50 hover:shadow-xl hover:shadow-green-500/20 transition-all duration-300 transform hover:scale-105">
              <div className="bg-gradient-to-br from-green-500 to-emerald-500 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform duration-300">
                <Rocket className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Investment Tool</h3>
              <p className="text-slate-300 leading-relaxed">
                YAB Token is not just a payment tool, it is also a powerful investment tool.
                We are determined to meet all our users' needs.
              </p>
            </div>
          </div>

          <div className="relative group bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-sm border border-green-500/30 rounded-3xl p-12 text-center hover:border-green-500/50 transition-all duration-300 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 to-green-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <Users className="w-16 h-16 text-green-500 mx-auto mb-6 group-hover:scale-110 transition-transform duration-300" />
              <h3 className="text-3xl font-bold text-white mb-4">
                Connecting Businesses and the People They Serve
              </h3>
              <p className="text-xl text-slate-300 max-w-3xl mx-auto mb-8 leading-relaxed">
                Together with our users, we are building a more inclusive financial system.
                YAB Token's global payment solutions help transform the way communities, remitters,
                and small businesses around the world send and receive money across borders.
              </p>
              <a href="mailto:info@yabbaatoken.org" className="bg-gradient-to-r from-orange-500 to-green-600 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:from-orange-600 hover:to-green-700 transition-all duration-300 inline-flex items-center space-x-2 hover:shadow-lg hover:shadow-green-500/50 transform hover:scale-105">
                <Mail className="w-5 h-5" />
                <span>info@yabbaatoken.org</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Analytics & Features</h2>
            <p className="text-xl text-slate-400">The Power of Blockchain Technology</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="group bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 hover:border-green-500/50 transition-all duration-300 transform hover:scale-105">
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform">
                <Shield className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">High Availability</h3>
              <p className="text-slate-300 leading-relaxed">
                A more reliable network structure, user assets, intrinsic value, and higher-level
                decentralized consensus come with an improved reward distribution mechanism.
              </p>
            </div>

            <div className="group bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 hover:border-orange-500/50 transition-all duration-300 transform hover:scale-105">
              <div className="bg-gradient-to-br from-orange-500/20 to-red-600/20 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform">
                <Network className="w-8 h-8 text-orange-500" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Versatile Applications</h3>
              <p className="text-slate-300 leading-relaxed">
                YAB Token offers more diverse deployment opportunities for applications thanks to its
                scalability and highly efficient smart contract. It can support numerous users.
              </p>
            </div>

            <div className="group bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 hover:border-green-500/50 transition-all duration-300 transform hover:scale-105">
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform">
                <Zap className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Powerful Innovation</h3>
              <p className="text-slate-300 leading-relaxed">
                Provides open-source code and developer tools to accelerate the creation of efficient
                and interoperable blockchain technology.
              </p>
            </div>

            <div className="group bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 hover:border-orange-500/50 transition-all duration-300 transform hover:scale-105">
              <div className="bg-gradient-to-br from-orange-500/20 to-red-600/20 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform">
                <Zap className="w-8 h-8 text-orange-500" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Accelerated Data Transfer</h3>
              <p className="text-slate-300 leading-relaxed">
                YAB Token blockchain is designed to scale for mass adoption.
                Millions of micro-transactions can be performed.
              </p>
            </div>

            <div className="group bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 hover:border-green-500/50 transition-all duration-300 transform hover:scale-105">
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform">
                <Users className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Customer Service</h3>
              <p className="text-slate-300 leading-relaxed">
                We work to improve rather than disrupt the existing financial system.
                We offer secure and compliant solutions.
              </p>
            </div>

            <div className="group bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 hover:border-orange-500/50 transition-all duration-300 transform hover:scale-105">
              <div className="bg-gradient-to-br from-orange-500/20 to-red-600/20 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform">
                <Target className="w-8 h-8 text-orange-500" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Unique Speed</h3>
              <p className="text-slate-300 leading-relaxed">
                Supporting products based on blockchain technology and decentralized ecosystem.
                Flawless reliability and performance.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">YAB Token Future</h2>
            <p className="text-xl text-slate-400">We envision the future of global finance</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="group bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-3xl p-10 hover:shadow-xl hover:shadow-green-500/20 transition-all duration-300 transform hover:scale-105">
              <div className="bg-gradient-to-br from-green-500 to-emerald-500 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:rotate-12 transition-transform">
                <Lock className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4 text-center">The Power of Blockchain</h3>
              <p className="text-slate-300 leading-relaxed text-center">
                Financial institutions can significantly increase the speed, cost, and reliability
                of global transactions by leveraging the power of blockchain and digital asset technology.
              </p>
            </div>

            <div className="group bg-gradient-to-br from-orange-500/10 to-red-500/10 border border-orange-500/30 rounded-3xl p-10 hover:shadow-xl hover:shadow-orange-500/20 transition-all duration-300 transform hover:scale-105">
              <div className="bg-gradient-to-br from-orange-500 to-red-500 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:rotate-12 transition-transform">
                <Globe className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4 text-center">Inclusive Financial System</h3>
              <p className="text-slate-300 leading-relaxed text-center">
                Thanks to the power of decentralized financial technology, organizations and the businesses they serve
                can access an open and inclusive system no matter where they are in the world.
              </p>
            </div>

            <div className="group bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-3xl p-10 hover:shadow-xl hover:shadow-green-500/20 transition-all duration-300 transform hover:scale-105">
              <div className="bg-gradient-to-br from-green-500 to-emerald-500 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:rotate-12 transition-transform">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4 text-center">The Value of the Internet</h3>
              <p className="text-slate-300 leading-relaxed text-center">
                Blockchain technology is shaping the Internet in a world where money behaves like information.
                It opens a new chapter in globalization and redefines all industries.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-900 via-green-900/20 to-slate-900">
        <div className="max-w-6xl mx-auto">
          <div className="group bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-3xl p-12 text-center hover:shadow-2xl hover:shadow-green-500/20 transition-all duration-300">
            <Smartphone className="w-20 h-20 text-green-500 mx-auto mb-6 group-hover:scale-110 transition-transform duration-300" />
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Yabbook Application</h2>
            <div className="inline-block bg-gradient-to-r from-orange-500 to-green-500 text-white px-6 py-3 rounded-full text-lg font-semibold mb-6 animate-pulse">
              Coming Soon...
            </div>
            <p className="text-2xl text-green-400 mb-8 font-semibold">
              www.yabbook.com
            </p>
            <p className="text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed mb-8">
              Next-generation blockchain-based social and commerce platform.
              Integrated solutions for users and businesses.
            </p>
            <button className="bg-gradient-to-r from-orange-500 to-green-600 text-white px-10 py-5 rounded-lg font-semibold text-lg hover:from-orange-600 hover:to-green-700 transition-all duration-300 inline-flex items-center space-x-3 hover:shadow-lg hover:shadow-green-500/50 transform hover:scale-105">
              <Rocket className="w-6 h-6" />
              <span>Follow Us</span>
            </button>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Use Cases</h2>
            <p className="text-xl text-slate-400">Why decentralized applications?</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="group bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-3xl p-10 hover:border-green-500/50 transition-all duration-300">
              <h3 className="text-2xl font-bold text-white mb-6">Decentralized System</h3>
              <p className="text-slate-300 leading-relaxed mb-6">
                YAB Token is designed to fulfill the Internet's original vision of creating a resilient
                and secure peer-to-peer computing system.
              </p>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="bg-green-500 rounded-full p-1 mt-1 group-hover:scale-110 transition-transform">
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-slate-300">Direct communication between individuals</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="bg-green-500 rounded-full p-1 mt-1 group-hover:scale-110 transition-transform">
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-slate-300">No single points of failure</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="bg-green-500 rounded-full p-1 mt-1 group-hover:scale-110 transition-transform">
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-slate-300">Collective coordination and reliability</p>
                </div>
              </div>
            </div>

            <div className="group bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-3xl p-10 hover:shadow-xl hover:shadow-green-500/20 transition-all duration-300">
              <h3 className="text-2xl font-bold text-white mb-6">Scalability</h3>
              <p className="text-slate-300 leading-relaxed mb-6">
                Achieves scalability and flexibility by mimicking living systems.
                Organic growth and adaptation.
              </p>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="bg-orange-500 rounded-full p-1 mt-1 group-hover:scale-110 transition-transform">
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-slate-300">Support for millions of users</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="bg-orange-500 rounded-full p-1 mt-1 group-hover:scale-110 transition-transform">
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-slate-300">High-performance smart contracts</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="bg-orange-500 rounded-full p-1 mt-1 group-hover:scale-110 transition-transform">
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-slate-300">Advanced data transfer technology</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 bg-gradient-to-r from-orange-500/10 to-green-600/10 border border-green-500/30 rounded-3xl p-12 text-center hover:border-green-500/50 transition-all duration-300">
            <h3 className="text-3xl font-bold text-white mb-4">Are You Ready to Accelerate Your Business?</h3>
            <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
              Join the next-generation blockchain-based financial system. Grow your business with YAB Token.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleLaunchApp}
                className="bg-gradient-to-r from-orange-500 to-green-600 text-white px-10 py-4 rounded-lg font-semibold text-lg hover:from-orange-600 hover:to-green-700 transition-all duration-300 inline-flex items-center justify-center space-x-2 hover:shadow-lg hover:shadow-green-500/50 transform hover:scale-105">
                <Rocket className="w-5 h-5" />
                <span>Get Started Now</span>
              </button>
              <button
                onClick={() => setShowContact(true)}
                className="bg-slate-800 border border-slate-700 text-white px-10 py-4 rounded-lg font-semibold text-lg hover:bg-slate-700 hover:border-green-500/50 transition-all duration-300 inline-flex items-center justify-center space-x-2 transform hover:scale-105">
                <Mail className="w-5 h-5" />
                <span>Contact Us</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section id="whitepaper" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900/50">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-gradient-to-br from-orange-500/10 to-red-600/10 border border-orange-500/30 rounded-3xl p-12">
            <FileText className="w-16 h-16 text-orange-500 mx-auto mb-6" />
            <h2 className="text-4xl font-bold text-white mb-4">Read Our Whitepaper</h2>
            <p className="text-xl text-slate-400 mb-8 max-w-2xl mx-auto">
              Dive deep into Yabbaa Token's technology, tokenomics, and vision for the future of green commerce.
            </p>
            <button
              onClick={() => setShowWhitepaper(true)}
              className="bg-gradient-to-r from-orange-500 to-red-600 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:from-orange-600 hover:to-red-700 transition flex items-center space-x-2 mx-auto"
            >
              <Download className="w-5 h-5" />
              <span>Download Whitepaper (PDF)</span>
            </button>
          </div>
        </div>
      </section>

      <footer className="bg-slate-900 border-t border-slate-800 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <img src="/mt_cat_white-removebg-preview.png" alt="YAB Logo" className="w-8 h-8" />
                <span className="text-xl font-bold text-white">Yabbaa Token</span>
              </div>
              <p className="text-slate-400 text-sm">
                The future of deflationary finance on Polygon blockchain.
              </p>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><button onClick={() => onNavigate?.('presale')} className="hover:text-white transition">Presale</button></li>
                <li><button onClick={() => onNavigate?.('staking')} className="hover:text-white transition">Staking</button></li>
                <li><button onClick={() => onNavigate?.('token-analytics')} className="hover:text-white transition">Token Analytics</button></li>
                <li><button onClick={() => onNavigate?.('tokenomics')} className="hover:text-white transition">Tokenomics</button></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><button onClick={() => setShowWhitepaper(true)} data-whitepaper className="hover:text-white transition">Whitepaper</button></li>
                <li><button onClick={() => onNavigate?.('security')} className="hover:text-white transition">Security & Audits</button></li>
                <li><button onClick={() => setShowBrandKit(true)} data-brand-kit className="hover:text-white transition">Brand Kit</button></li>
                <li><button onClick={() => onNavigate?.('blog')} className="hover:text-white transition">Blog & News</button></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><button onClick={() => onNavigate?.('team')} className="hover:text-white transition">Team</button></li>
                <li><button onClick={() => onNavigate?.('roadmap')} className="hover:text-white transition">Roadmap</button></li>
                <li><button onClick={() => onNavigate?.('community')} className="hover:text-white transition">Community</button></li>
                <li><button onClick={() => setShowContact(true)} className="hover:text-white transition">Contact Us</button></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-slate-500 text-sm mb-4 md:mb-0">
              © 2024 Yabbaa Token. All rights reserved.
            </p>
            <div className="flex space-x-6 text-slate-500 text-sm">
              <button onClick={() => setShowPrivacyPolicy(true)} data-privacy-policy className="hover:text-white transition">Privacy Policy</button>
              <button onClick={() => setShowTermsOfUse(true)} data-terms className="hover:text-white transition">Terms of Use</button>
              <button onClick={() => setShowCookiePolicy(true)} data-cookie className="hover:text-white transition">Cookie Policy</button>
              <button onClick={() => setShowContact(true)} data-contact className="hover:text-white transition">Contact</button>
              <button onClick={() => onNavigate?.('admin-login')} className="hover:text-amber-400 transition flex items-center gap-1">
                <Shield className="w-3 h-3" />
                Admin
              </button>
            </div>
          </div>
        </div>
      </footer>

      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 bg-gradient-to-r from-orange-500 to-red-600 text-white p-4 rounded-full shadow-lg hover:from-orange-600 hover:to-red-700 transition transform hover:scale-110 z-50 animate-fade-in"
          aria-label="Scroll to top"
        >
          <ArrowUp className="w-6 h-6" />
        </button>
      )}
    </div>
    </>
  );
}

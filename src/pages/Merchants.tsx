import { useState, useEffect } from 'react';
import { Store, MapPin, Star, TrendingUp, Users, Percent, Smartphone, Check, Search, Filter, CreditCard, Wallet, ArrowRight, Clock, Globe, Phone, X, Send, AlertCircle } from 'lucide-react';
import MerchantRegistrationModal from '../components/MerchantRegistrationModal';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Merchant {
  id: string;
  business_name: string;
  owner_name: string;
  email: string;
  phone: string;
  category: string;
  address: string;
  city: string;
  postal_code: string | null;
  description: string | null;
  website: string | null;
  wallet_address: string | null;
  status: string;
  rating: number | null;
  hours: string | null;
}

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  merchant: Merchant | null;
}

function PaymentModal({ isOpen, onClose, merchant }: PaymentModalProps) {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handlePayment = async () => {
    if (!merchant?.wallet_address) {
      setError('Bu isletmenin cuzdan adresi henuz tanimlanmamis.');
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      setError('Gecerli bir tutar girin.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (typeof window.ethereum === 'undefined') {
        setError('MetaMask yuklenmemis. Lutfen MetaMask yukleyin.');
        return;
      }

      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      if (!accounts || accounts.length === 0) {
        setError('Cuzdan baglantisi basarisiz.');
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        onClose();
        setSuccess(false);
        setAmount('');
      }, 2000);
    } catch (err) {
      setError('Odeme islemi basarisiz oldu. Lutfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !merchant) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-800 rounded-2xl max-w-md w-full border border-slate-700">
        <div className="p-6 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-12 h-12 rounded-xl flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">YAB ile Ode</h2>
              <p className="text-sm text-slate-400">{merchant.business_name}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition">
            <X className="w-6 h-6" />
          </button>
        </div>

        {success ? (
          <div className="p-8 text-center">
            <div className="bg-green-500/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-green-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Odeme Basarili!</h3>
            <p className="text-slate-400">
              {amount} YAB tutarindaki odemeniz {merchant.business_name} isletmesine gonderildi.
            </p>
          </div>
        ) : (
          <div className="p-6 space-y-6">
            <div className="bg-slate-900/50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-400 text-sm">Isletme</span>
                <span className="text-white font-medium">{merchant.business_name}</span>
              </div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-400 text-sm">Kategori</span>
                <span className="text-slate-300">{merchant.category}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">Konum</span>
                <span className="text-slate-300">{merchant.city}</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Odeme Tutari (YAB)
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-4 text-white text-2xl font-bold focus:border-green-500 focus:outline-none transition text-center"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500 font-semibold">YAB</span>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 flex items-center space-x-2">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Islem Ucreti</span>
                <span className="text-green-400 font-medium">0.5%</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                Geleneksel odeme yontemlerine kiyasla %75 daha dusuk ucret
              </p>
            </div>

            <button
              onClick={handlePayment}
              disabled={loading || !amount}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 rounded-lg font-semibold text-lg hover:from-green-600 hover:to-emerald-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {loading ? (
                <span>Isleniyor...</span>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  <span>Odeme Yap</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Merchants() {
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedMerchant, setSelectedMerchant] = useState<Merchant | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const categories = [
    'Tumu',
    'Veterinary',
    'Organic Grocery',
    'Cafe',
    'Restaurant',
    'Fashion',
    'Retail',
    'Services',
    'Health & Wellness',
    'Beauty',
    'Technology',
    'Other'
  ];

  useEffect(() => {
    fetchMerchants();
  }, []);

  const fetchMerchants = async () => {
    try {
      const { data, error } = await supabase
        .from('merchants')
        .select('*')
        .eq('status', 'approved')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMerchants(data || []);
    } catch (error) {
      console.error('Error fetching merchants:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredMerchants = merchants.filter(merchant => {
    const matchesSearch = merchant.business_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      merchant.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      merchant.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || selectedCategory === 'Tumu' || merchant.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handlePayClick = (merchant: Merchant) => {
    setSelectedMerchant(merchant);
    setShowPaymentModal(true);
  };

  return (
    <div className="min-h-screen bg-slate-900 pb-20">
      <div className="pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="mb-12 text-center">
          <div className="inline-flex items-center space-x-2 bg-green-500/10 border border-green-500/30 rounded-full px-4 py-2 mb-6">
            <Store className="w-4 h-4 text-green-500" />
            <span className="text-green-400 text-sm font-medium">Anlasmalti Isletmeler</span>
          </div>
          <h1 className="text-5xl font-bold text-white mb-4">YAB Kabul Eden Isletmeler</h1>
          <p className="text-xl text-slate-400 max-w-3xl mx-auto">
            YAB Token ile odeme yapabilecefiniz anlasmalii isletmeleri kesfedinn. Dusuk islem ucretleri ve aninda odeme avantajiyla alisveris yapin.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 hover:border-green-500/50 transition">
            <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-14 h-14 rounded-xl flex items-center justify-center mb-4">
              <Percent className="w-7 h-7 text-green-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">%0.5 Islem Ucreti</h3>
            <p className="text-slate-400">
              Kredi karti ucretlerine kiyasla %75 tasarruf. Sadece %0.5 yerine %2-3.
            </p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 hover:border-green-500/50 transition">
            <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-14 h-14 rounded-xl flex items-center justify-center mb-4">
              <TrendingUp className="w-7 h-7 text-green-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">%50'ye Kadar APY</h3>
            <p className="text-slate-400">
              YAB tutarak pasif gelir elde edin. Ne kadar uzun tutarsaniz, o kadar cok kazanirsiniz.
            </p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 hover:border-green-500/50 transition">
            <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-14 h-14 rounded-xl flex items-center justify-center mb-4">
              <Users className="w-7 h-7 text-green-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Aninda Odeme</h3>
            <p className="text-slate-400">
              2-3 gun beklemeyin. Blockchain teknolojisi ile paraniz aninda hesabinizda.
            </p>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Isletme ara (isim, sehir, kategori)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-12 pr-4 py-3 text-white focus:border-green-500 focus:outline-none transition"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full md:w-48 bg-slate-900 border border-slate-700 rounded-lg pl-12 pr-4 py-3 text-white focus:border-green-500 focus:outline-none transition appearance-none cursor-pointer"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Anlasmalii Isletmeler</h2>
            <span className="text-slate-400">{filteredMerchants.length} isletme bulundu</span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-slate-800/50 rounded-2xl p-6 animate-pulse">
                  <div className="flex items-start justify-between mb-4">
                    <div className="bg-slate-700 w-12 h-12 rounded-lg"></div>
                    <div className="bg-slate-700 w-16 h-6 rounded"></div>
                  </div>
                  <div className="bg-slate-700 h-6 w-3/4 rounded mb-2"></div>
                  <div className="bg-slate-700 h-4 w-1/2 rounded mb-4"></div>
                  <div className="bg-slate-700 h-4 w-full rounded"></div>
                </div>
              ))}
            </div>
          ) : filteredMerchants.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMerchants.map(merchant => (
                <div
                  key={merchant.id}
                  className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 hover:border-green-500/50 transition group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-12 h-12 rounded-lg flex items-center justify-center">
                      <Store className="w-6 h-6 text-green-500" />
                    </div>
                    {merchant.rating && (
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="text-white font-semibold">{merchant.rating}</span>
                      </div>
                    )}
                  </div>

                  <h3 className="text-xl font-bold text-white mb-2">{merchant.business_name}</h3>

                  <div className="flex items-center text-sm text-slate-400 mb-2">
                    <MapPin className="w-4 h-4 mr-1" />
                    {merchant.city}
                    {merchant.address && `, ${merchant.address}`}
                  </div>

                  <div className="inline-flex items-center px-2 py-1 bg-green-500/10 rounded-full text-xs text-green-400 mb-3">
                    {merchant.category}
                  </div>

                  {merchant.description && (
                    <p className="text-slate-400 text-sm mb-4 line-clamp-2">{merchant.description}</p>
                  )}

                  <div className="flex items-center space-x-2 text-xs text-slate-500 mb-4">
                    {merchant.hours && (
                      <div className="flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {merchant.hours}
                      </div>
                    )}
                    {merchant.website && (
                      <div className="flex items-center">
                        <Globe className="w-3 h-3 mr-1" />
                        Website
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handlePayClick(merchant)}
                      className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-lg font-semibold hover:from-green-600 hover:to-emerald-700 transition flex items-center justify-center space-x-2"
                    >
                      <Wallet className="w-4 h-4" />
                      <span>YAB ile Ode</span>
                    </button>
                    {merchant.phone && (
                      <a
                        href={`tel:${merchant.phone}`}
                        className="bg-slate-700 text-white p-3 rounded-lg hover:bg-slate-600 transition"
                      >
                        <Phone className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-12 text-center">
              <Store className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Isletme Bulunamadi</h3>
              <p className="text-slate-400 mb-6">
                {searchTerm || selectedCategory !== 'Tumu'
                  ? 'Arama kriterlerinize uygun isletme bulunamadi.'
                  : 'Henuz anlasmalii isletme bulunmuyor.'}
              </p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('');
                }}
                className="text-green-400 hover:text-green-300 transition"
              >
                Filtreleri Temizle
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8">
            <h2 className="text-3xl font-bold text-white mb-6">Isletme Avantajlari</h2>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="bg-green-500/20 rounded-full p-1 mt-1">
                  <Check className="w-4 h-4 text-green-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Dusuk Islem Maliyeti</h3>
                  <p className="text-slate-400 text-sm">%2-3 yerine sadece %0.5 ile yillik binlerce lira tasarruf</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-green-500/20 rounded-full p-1 mt-1">
                  <Check className="w-4 h-4 text-green-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Staking Odulleri</h3>
                  <p className="text-slate-400 text-sm">YAB birikimlerinizden pasif gelir elde edin</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-green-500/20 rounded-full p-1 mt-1">
                  <Check className="w-4 h-4 text-green-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Musteri Sadakat Programi</h3>
                  <p className="text-slate-400 text-sm">Musterilerinizi geri getiren yerlesik odul sistemi</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-green-500/20 rounded-full p-1 mt-1">
                  <Check className="w-4 h-4 text-green-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Pazarlama Destegi</h3>
                  <p className="text-slate-400 text-sm">YAB isletme dizininde ve mobil uygulamada one cikin</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-green-500/20 rounded-full p-1 mt-1">
                  <Check className="w-4 h-4 text-green-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Yesil Marka</h3>
                  <p className="text-slate-400 text-sm">Cevre dostu degerlerinizi musterilerinize gosterin</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-green-500/20 rounded-full p-1 mt-1">
                  <Check className="w-4 h-4 text-green-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Kolay Entegrasyon</h3>
                  <p className="text-slate-400 text-sm">Basit POS eklentileri ve online odeme cozumleri</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8">
            <h2 className="text-3xl font-bold text-white mb-6">Nasil Calisir?</h2>
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-green-500 font-bold">1</span>
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Kaydolun</h3>
                  <p className="text-slate-400 text-sm">Isletmenizi kaydedin ve KYC dogrulamasini tamamlayin</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-green-500 font-bold">2</span>
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Odeme Sistemini Kurun</h3>
                  <p className="text-slate-400 text-sm">POS eklentimizi veya online odeme agimizi dakikalar icinde ekleyin</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-green-500 font-bold">3</span>
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">YAB Kabul Etmeye Baslayin</h3>
                  <p className="text-slate-400 text-sm">Aninda odeme ile odemeleri kabul etmeye baslayin</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-green-500 font-bold">4</span>
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Stake Edin ve Kazanin</h3>
                  <p className="text-slate-400 text-sm">YAB birikimlerinizi kilitleyerek %50'ye kadar APY odul kazanin</p>
                </div>
              </div>
            </div>

            <div className="mt-8 p-4 bg-gradient-to-br from-green-500/10 to-emerald-600/10 border border-green-500/30 rounded-xl">
              <div className="flex items-center space-x-2 mb-2">
                <Smartphone className="w-5 h-5 text-green-500" />
                <span className="font-semibold text-white">Mobil Uygulama Cok Yakinda</span>
              </div>
              <p className="text-sm text-slate-400">
                Odemeleri yonetin, kazanclarinizi takip edin ve etkinizi dogrudan telefonunuzdan izleyin.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500/10 to-emerald-600/10 border border-green-500/30 rounded-2xl p-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Isletmenizi Kaydedin</h2>
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            YAB Token'i kabul eden ve birlikte surdurulebilir bir gelecek insa eden yuzlerce yerel isletmeye katilin.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:from-green-600 hover:to-emerald-700 transition flex items-center justify-center space-x-2"
            >
              <Store className="w-5 h-5" />
              <span>Hemen Basvur</span>
            </button>
            <button className="bg-slate-800 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-slate-700 transition border border-slate-700 flex items-center justify-center space-x-2">
              <ArrowRight className="w-5 h-5" />
              <span>Daha Fazla Bilgi</span>
            </button>
          </div>
          <p className="text-sm text-slate-500 mt-6">
            Sorulariniz mi var? merchants@yabtoken.com adresine e-posta gonderin
          </p>
        </div>
      </div>

      <MerchantRegistrationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        merchant={selectedMerchant}
      />
    </div>
  );
}

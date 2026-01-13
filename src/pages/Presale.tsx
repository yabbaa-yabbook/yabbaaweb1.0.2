import { useState, useEffect } from 'react';
import { Coins, TrendingUp, Users, Lock, Clock, Gift, CreditCard, Wallet, CheckCircle, AlertCircle, BarChart3, Zap, Shield, Network, ExternalLink, Smartphone, Flame, Target } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface PresaleProps {
  isDark: boolean;
}

export default function Presale({ isDark }: PresaleProps) {
  const { t } = useLanguage();
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<'ETH' | 'USDT' | 'CARD'>('ETH');
  const [referralCode, setReferralCode] = useState('');
  const [tokens, setTokens] = useState(0);
  const [bonus, setBonus] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);

  const presaleData = {
    totalSupply: 1000000000,
    currentPrice: 0.0001,
    raised: 2847563,
    goal: 5000000,
    endDate: new Date('2026-03-15'),
    minPurchase: 100,
    participants: 12847,
    marketCap: 150000000,
    fdv: 150000000
  };

  const dexExchanges = [
    {
      name: 'Uniswap V3',
      chain: 'Polygon',
      logo: '🦄',
      liquidity: 500000,
      volume24h: 100000,
      pairs: 'YAB/USDT, YAB/USDC, YAB/WETH',
      url: 'https://app.uniswap.org',
      launchDate: '2026-03-20'
    },
    {
      name: 'PancakeSwap',
      chain: 'BSC',
      logo: '🥞',
      liquidity: 750000,
      volume24h: 150000,
      pairs: 'YAB/BUSD, YAB/USDT',
      url: 'https://pancakeswap.finance',
      launchDate: '2026-03-20'
    },
    {
      name: 'SushiSwap',
      chain: 'Polygon',
      logo: '🍣',
      liquidity: 400000,
      volume24h: 80000,
      pairs: 'YAB/USDC, YAB/DAI',
      url: 'https://app.sushi.com',
      launchDate: '2026-03-25'
    }
  ];

  const tokenUtilities = [
    {
      title: 'Çevre Koruma',
      description: 'Her işlemde %2 çevre projelerine bağış',
      icon: Flame
    },
    {
      title: 'Stake Edilerek Kazanç',
      description: 'YAB token stake ederek yıllık %25 getiri',
      icon: Target
    },
    {
      title: 'DAO Yönetişimi',
      description: 'Token sahipleri protokol kararlarında oy hakkına sahip',
      icon: Network
    },
    {
      title: 'Ticari İşlemler',
      description: 'İş ortakları arasında ödeme ve transfer',
      icon: Wallet
    }
  ];

  const tokenomicsData = [
    { label: 'Presale', percentage: 25, amount: '250M' },
    { label: 'Likidite', percentage: 20, amount: '200M' },
    { label: 'Ekip', percentage: 15, amount: '150M' },
    { label: 'Marketing', percentage: 15, amount: '150M' },
    { label: 'Çevre Projesi', percentage: 15, amount: '150M' },
    { label: 'Rezerv', percentage: 10, amount: '100M' }
  ];

  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = presaleData.endDate.getTime() - now;

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000)
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (amount) {
      const numAmount = parseFloat(amount);
      if (!isNaN(numAmount)) {
        const tokenAmount = numAmount / presaleData.currentPrice;
        let bonusPercent = 0;

        if (numAmount >= 10000) bonusPercent = 30;
        else if (numAmount >= 5000) bonusPercent = 20;
        else if (numAmount >= 1000) bonusPercent = 10;
        else if (numAmount >= 500) bonusPercent = 5;

        if (referralCode) bonusPercent += 5;

        setTokens(tokenAmount);
        setBonus(bonusPercent);
      }
    } else {
      setTokens(0);
      setBonus(0);
    }
  }, [amount, referralCode]);

  const progress = (presaleData.raised / presaleData.goal) * 100;

  const handlePurchase = () => {
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 5000);
  };

  const bonusTiers = [
    { min: 500, bonus: 5, color: 'from-blue-500 to-cyan-500' },
    { min: 1000, bonus: 10, color: 'from-green-500 to-emerald-500' },
    { min: 5000, bonus: 20, color: 'from-orange-500 to-yellow-500' },
    { min: 10000, bonus: 30, color: 'from-purple-500 to-pink-500' }
  ];

  return (
    <div className={`min-h-screen pt-20 px-4 transition-colors duration-300 ${
      isDark ? 'bg-slate-900' : 'bg-gradient-to-br from-orange-50 via-white to-red-50'
    }`}>
      <div className="max-w-7xl mx-auto py-12">
        <div className="text-center mb-12 space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-orange-500 to-red-600 text-white text-sm font-semibold mb-4 animate-pulse">
            <Clock className="w-4 h-4" />
            Presale Aktif
          </div>
          <h1 className={`text-5xl md:text-6xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            <span className="bg-gradient-to-r from-orange-500 via-red-500 to-orange-600 bg-clip-text text-transparent">
              YAB Token
            </span> Presale
          </h1>
          <p className={`text-xl ${isDark ? 'text-slate-300' : 'text-slate-600'} max-w-2xl mx-auto`}>
            İlk yatırımcılara özel bonuslar ve avantajlarla token satın alın
          </p>
        </div>

        <div className={`rounded-3xl p-8 mb-8 ${
          isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200'
        } shadow-2xl`}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
            {[
              { label: 'Gün', value: timeLeft.days },
              { label: 'Saat', value: timeLeft.hours },
              { label: 'Dakika', value: timeLeft.minutes },
              { label: 'Saniye', value: timeLeft.seconds }
            ].map((item, i) => (
              <div key={i} className={`text-center p-4 rounded-xl ${
                isDark ? 'bg-slate-700' : 'bg-gradient-to-br from-orange-50 to-red-50'
              }`}>
                <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
                  {item.value.toString().padStart(2, '0')}
                </div>
                <div className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  {item.label}
                </div>
              </div>
            ))}
          </div>

          <div className="mb-6">
            <div className="flex justify-between mb-2">
              <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>
                Toplanan: ${presaleData.raised.toLocaleString()}
              </span>
              <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>
                Hedef: ${presaleData.goal.toLocaleString()}
              </span>
            </div>
            <div className="relative h-4 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="absolute h-full bg-gradient-to-r from-orange-500 via-red-500 to-orange-600 transition-all duration-1000 rounded-full"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute inset-0 bg-white/30 animate-pulse"></div>
              </div>
            </div>
            <div className="text-center mt-2 text-sm font-semibold bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
              {progress.toFixed(1)}% Tamamlandı
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4 mb-8">
            <div className={`p-4 rounded-xl text-center ${
              isDark ? 'bg-slate-700' : 'bg-gradient-to-br from-blue-50 to-cyan-50'
            }`}>
              <TrendingUp className="w-6 h-6 mx-auto mb-2 text-blue-500" />
              <div className="text-sm text-slate-500">Fiyat</div>
              <div className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                ${presaleData.currentPrice}
              </div>
            </div>
            <div className={`p-4 rounded-xl text-center ${
              isDark ? 'bg-slate-700' : 'bg-gradient-to-br from-green-50 to-emerald-50'
            }`}>
              <Users className="w-6 h-6 mx-auto mb-2 text-green-500" />
              <div className="text-sm text-slate-500">Katılımcılar</div>
              <div className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {presaleData.participants.toLocaleString()}
              </div>
            </div>
            <div className={`p-4 rounded-xl text-center ${
              isDark ? 'bg-slate-700' : 'bg-gradient-to-br from-orange-50 to-red-50'
            }`}>
              <Lock className="w-6 h-6 mx-auto mb-2 text-orange-500" />
              <div className="text-sm text-slate-500">Min. Alım</div>
              <div className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                ${presaleData.minPurchase}
              </div>
            </div>
          </div>

          <div className={`p-6 rounded-2xl mb-6 ${
            isDark ? 'bg-slate-700/50' : 'bg-gradient-to-br from-slate-50 to-slate-100'
          }`}>
            <h3 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Token Satın Al
            </h3>

            <div className="mb-4">
              <label className={`block text-sm mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Ödeme Yöntemi
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'ETH', icon: Wallet, label: 'Ethereum' },
                  { value: 'USDT', icon: Coins, label: 'USDT' },
                  { value: 'CARD', icon: CreditCard, label: 'Kredi Kartı' }
                ].map((method) => {
                  const Icon = method.icon;
                  return (
                    <button
                      key={method.value}
                      onClick={() => setCurrency(method.value as any)}
                      className={`p-3 rounded-lg transition-all ${
                        currency === method.value
                          ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white'
                          : isDark
                          ? 'bg-slate-600 text-slate-300 hover:bg-slate-500'
                          : 'bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Icon className="w-5 h-5 mx-auto mb-1" />
                      <div className="text-xs">{method.label}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mb-4">
              <label className={`block text-sm mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Miktar ({currency})
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="100"
                className={`w-full px-4 py-3 rounded-lg transition-all ${
                  isDark
                    ? 'bg-slate-600 text-white border-slate-500'
                    : 'bg-white text-slate-900 border-slate-300'
                } border focus:ring-2 focus:ring-orange-500 focus:border-transparent`}
              />
            </div>

            <div className="mb-4">
              <label className={`block text-sm mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Referans Kodu (Opsiyonel)
              </label>
              <input
                type="text"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value)}
                placeholder="Referans kodunu girin"
                className={`w-full px-4 py-3 rounded-lg transition-all ${
                  isDark
                    ? 'bg-slate-600 text-white border-slate-500'
                    : 'bg-white text-slate-900 border-slate-300'
                } border focus:ring-2 focus:ring-orange-500 focus:border-transparent`}
              />
            </div>

            {tokens > 0 && (
              <div className={`p-4 rounded-lg mb-4 ${
                isDark ? 'bg-slate-600' : 'bg-white'
              }`}>
                <div className="flex justify-between mb-2">
                  <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                    Alacağınız Token:
                  </span>
                  <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {tokens.toLocaleString()} YAB
                  </span>
                </div>
                {bonus > 0 && (
                  <div className="flex justify-between items-center">
                    <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                      Bonus:
                    </span>
                    <span className="font-bold text-green-500 flex items-center gap-1">
                      <Gift className="w-4 h-4" />
                      +{bonus}% ({(tokens * bonus / 100).toLocaleString()} YAB)
                    </span>
                  </div>
                )}
                <div className="border-t border-slate-300 dark:border-slate-500 mt-2 pt-2">
                  <div className="flex justify-between">
                    <span className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      Toplam:
                    </span>
                    <span className="font-bold text-xl bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
                      {(tokens * (1 + bonus / 100)).toLocaleString()} YAB
                    </span>
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={handlePurchase}
              disabled={!amount || parseFloat(amount) < presaleData.minPurchase}
              className="w-full py-4 rounded-lg font-semibold transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg hover:shadow-xl"
            >
              Satın Al
            </button>
          </div>

          {showSuccess && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className={`max-w-md w-full p-6 rounded-2xl ${
                isDark ? 'bg-slate-800' : 'bg-white'
              } shadow-2xl transform animate-bounce`}>
                <div className="text-center">
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <h3 className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    İşlem Başarılı!
                  </h3>
                  <p className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                    Token satın alma işleminiz başarıyla tamamlandı.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mb-8">
          <h3 className={`text-2xl font-bold mb-6 text-center ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Bonus Seviyeleri
          </h3>
          <div className="grid md:grid-cols-4 gap-4">
            {bonusTiers.map((tier, i) => (
              <div
                key={i}
                className={`p-6 rounded-2xl text-center transform hover:scale-105 transition-all ${
                  isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200'
                } shadow-lg hover:shadow-xl`}
              >
                <div className={`w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r ${tier.color} flex items-center justify-center`}>
                  <Gift className="w-8 h-8 text-white" />
                </div>
                <div className={`text-lg font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  ${tier.min.toLocaleString()}+
                </div>
                <div className={`text-3xl font-bold bg-gradient-to-r ${tier.color} bg-clip-text text-transparent mb-2`}>
                  +{tier.bonus}%
                </div>
                <div className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Bonus
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={`p-6 rounded-2xl ${
          isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200'
        }`}>
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-orange-500 flex-shrink-0 mt-1" />
            <div>
              <h4 className={`font-semibold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Önemli Bilgiler
              </h4>
              <ul className={`space-y-2 text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                <li>• Minimum satın alma tutarı ${presaleData.minPurchase}</li>
                <li>• Tokenlar presale bitiminde otomatik olarak cüzdanınıza gönderilecektir</li>
                <li>• Referans kodu kullanarak ekstra %5 bonus kazanabilirsiniz</li>
                <li>• Erken katılımcılara özel bonuslar geçerlidir</li>
                <li>• Smart contract güvenlik denetimleri tamamlanmıştır</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-16">
          <h2 className={`text-3xl font-bold mb-8 text-center ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Token Kullanım Alanları
          </h2>
          <div className="grid md:grid-cols-4 gap-4">
            {tokenUtilities.map((utility, i) => {
              const Icon = utility.icon;
              return (
                <div
                  key={i}
                  className={`p-6 rounded-2xl text-center transform hover:scale-105 transition-all ${
                    isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200'
                  } shadow-lg hover:shadow-xl`}
                >
                  <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <h4 className={`font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {utility.title}
                  </h4>
                  <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    {utility.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-16">
          <h2 className={`text-3xl font-bold mb-8 text-center ${isDark ? 'text-white' : 'text-slate-900'}`}>
            DEX & Borsa Listeleri
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {dexExchanges.map((dex, i) => (
              <div
                key={i}
                className={`p-6 rounded-2xl transform hover:scale-105 transition-all ${
                  isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200'
                } shadow-lg hover:shadow-xl`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-4xl mb-2">{dex.logo}</div>
                    <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {dex.name}
                    </h3>
                    <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      {dex.chain}
                    </p>
                  </div>
                  <a
                    href={dex.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg bg-orange-500/20 text-orange-500 hover:bg-orange-500/30 transition"
                  >
                    <ExternalLink className="w-5 h-5" />
                  </a>
                </div>

                <div className="space-y-3">
                  <div className="border-t border-slate-700 pt-3">
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      Likidite
                    </p>
                    <p className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      ${dex.liquidity.toLocaleString()}
                    </p>
                  </div>

                  <div className="border-t border-slate-700 pt-3">
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      24s Volume
                    </p>
                    <p className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      ${dex.volume24h.toLocaleString()}
                    </p>
                  </div>

                  <div className="border-t border-slate-700 pt-3">
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      Trading Pairs
                    </p>
                    <p className={`text-xs font-semibold text-green-500`}>
                      {dex.pairs}
                    </p>
                  </div>

                  <div className="border-t border-slate-700 pt-3">
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      Listeleme Tarihi
                    </p>
                    <p className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {dex.launchDate}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16">
          <h2 className={`text-3xl font-bold mb-8 text-center ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Token Dağılımı (Tokenomics)
          </h2>
          <div className={`p-8 rounded-2xl ${
            isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200'
          }`}>
            <div className="grid md:grid-cols-2 gap-12">
              <div>
                <div className="space-y-3">
                  {tokenomicsData.map((item, i) => (
                    <div key={i}>
                      <div className="flex justify-between mb-1">
                        <span className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          {item.label}
                        </span>
                        <span className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                          {item.percentage}%
                        </span>
                      </div>
                      <div className={`h-3 rounded-full overflow-hidden ${
                        isDark ? 'bg-slate-700' : 'bg-slate-200'
                      }`}>
                        <div
                          className="h-full bg-gradient-to-r from-orange-500 to-red-600 rounded-full transition-all"
                          style={{ width: `${item.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <div className={`p-4 rounded-xl ${isDark ? 'bg-slate-700' : 'bg-orange-50'}`}>
                  <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    Toplam Arz
                  </p>
                  <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    1,000,000,000 YAB
                  </p>
                </div>
                <div className={`p-4 rounded-xl ${isDark ? 'bg-slate-700' : 'bg-green-50'}`}>
                  <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    Pazar Değeri (FDV)
                  </p>
                  <p className={`text-2xl font-bold text-green-600`}>
                    ${(presaleData.fdv / 1000000).toFixed(1)}M
                  </p>
                </div>
                <div className={`p-4 rounded-xl ${isDark ? 'bg-slate-700' : 'bg-blue-50'}`}>
                  <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    Şu Anki Pazar Değeri
                  </p>
                  <p className={`text-2xl font-bold text-blue-600`}>
                    ${(presaleData.marketCap / 1000000).toFixed(1)}M
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16">
          <h2 className={`text-3xl font-bold mb-8 text-center ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Yol Haritası
          </h2>
          <div className="space-y-6">
            {[
              {
                phase: 'Q1 2026',
                title: 'Presale & Listeleme',
                items: [
                  'Presale başlangıcı',
                  'DEX listeleri (Uniswap, PancakeSwap, SushiSwap)',
                  'Likidite sağlama',
                  'İlk komunite etkinlikleri'
                ]
              },
              {
                phase: 'Q2 2026',
                title: 'Ticari Entegrasyon',
                items: [
                  'İlk iş ortakları ile anlaşmalar',
                  'Ödeme sistemi entegrasyonu',
                  'Mobil cüzdan güncelleme',
                  'Marketing kampanyaları'
                ]
              },
              {
                phase: 'Q3 2026',
                title: 'Çevre Projeleri',
                items: [
                  'İlk çevre projesi başlatma',
                  'DAO yönetişim sistemi',
                  'Stake mekanizması aktif',
                  'Protokol iyileştirmeleri'
                ]
              },
              {
                phase: 'Q4 2026',
                title: 'Genişleme & Sürdürülebilirlik',
                items: [
                  'Uluslararası ortaklıklar',
                  'Yeni blockchain ağlarına eklenti',
                  'Gelişmiş analytik dashboard',
                  'Kurumsal entegrasyonlar'
                ]
              }
            ].map((milestone, i) => (
              <div
                key={i}
                className={`p-6 rounded-2xl border-l-4 transform hover:scale-105 transition-all ${
                  isDark ? 'bg-slate-800 border-l-orange-500' : 'bg-white border-l-orange-500'
                } shadow-lg hover:shadow-xl`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-sm font-bold text-orange-500 mb-1">{milestone.phase}</p>
                    <h4 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {milestone.title}
                    </h4>
                  </div>
                  <Clock className="w-6 h-6 text-orange-500 flex-shrink-0" />
                </div>
                <ul className={`space-y-2 text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {milestone.items.map((item, j) => (
                    <li key={j} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className={`mt-16 p-8 rounded-2xl ${
          isDark ? 'bg-red-950 border border-red-800' : 'bg-red-50 border border-red-200'
        }`}>
          <div className="flex items-start gap-4">
            <Shield className={`w-6 h-6 flex-shrink-0 ${isDark ? 'text-red-400' : 'text-red-600'}`} />
            <div>
              <h4 className={`font-bold mb-2 ${isDark ? 'text-red-200' : 'text-red-900'}`}>
                Risk Uyarısı & Yasal Bilgiler
              </h4>
              <p className={`text-sm mb-3 ${isDark ? 'text-red-100' : 'text-red-800'}`}>
                Kripto para yatırımları yüksek risk taşımaktadır. Token fiyatı dalgalanabilir ve yatırımınızı kaybedebilirsiniz. Bu presale, Yabbaa Token'in kullanıcılar tarafından desteklenmesi için sunulmuştur.
                Lütfen yatırım yapmadan önce tüm detayları okuyun ve kendi araştırmanızı yapın.
              </p>
              <p className={`text-xs ${isDark ? 'text-red-200' : 'text-red-700'}`}>
                Smart contract denetimi: Audit raporu yakında yayınlanacak | Kontrat adresleri: Polygon ve BSC ağlarında mevcuttur
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

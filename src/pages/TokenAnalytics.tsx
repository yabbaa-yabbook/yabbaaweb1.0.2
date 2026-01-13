import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Activity, Users, Flame, DollarSign, ArrowLeft, BarChart3, PieChart, Clock, Zap } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface TokenAnalyticsProps {
  isDark: boolean;
  onNavigate: (page: string) => void;
}

interface PriceData {
  time: string;
  price: number;
}

interface Exchange {
  name: string;
  current_price: number;
  trading_volume_24h: number;
  liquidity: number;
  logo_url: string;
}

export default function TokenAnalytics({ isDark, onNavigate }: TokenAnalyticsProps) {
  const [priceData, setPriceData] = useState<PriceData[]>([]);
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [currentPrice, setCurrentPrice] = useState(0.0085);
  const [priceChange24h, setPriceChange24h] = useState(12.5);
  const [marketCap, setMarketCap] = useState(850000);
  const [volume24h, setVolume24h] = useState(125000);
  const [holders, setHolders] = useState(2847);
  const [totalBurned, setTotalBurned] = useState(15000000);
  const [selectedTimeframe, setSelectedTimeframe] = useState('24h');

  useEffect(() => {
    generateMockPriceData();
    fetchExchanges();
    const interval = setInterval(() => {
      updateLiveData();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const generateMockPriceData = () => {
    const data: PriceData[] = [];
    let price = 0.0075;
    for (let i = 24; i >= 0; i--) {
      const change = (Math.random() - 0.45) * 0.0005;
      price = Math.max(0.005, price + change);
      data.push({
        time: `${i}h`,
        price: parseFloat(price.toFixed(6))
      });
    }
    setPriceData(data);
  };

  const fetchExchanges = async () => {
    const { data, error } = await supabase
      .from('dex_exchanges')
      .select('name, current_price, trading_volume_24h, liquidity, logo_url')
      .eq('is_active', true);

    if (!error && data) {
      setExchanges(data);
    }
  };

  const updateLiveData = () => {
    const randomChange = (Math.random() - 0.5) * 0.0002;
    setCurrentPrice(prev => Math.max(0.001, prev + randomChange));
    setPriceChange24h(prev => prev + (Math.random() - 0.5) * 0.5);
    setVolume24h(prev => prev + (Math.random() - 0.5) * 1000);
    setHolders(prev => prev + Math.floor(Math.random() * 3));
  };

  const maxPrice = Math.max(...priceData.map(d => d.price));
  const minPrice = Math.min(...priceData.map(d => d.price));
  const priceRange = maxPrice - minPrice || 0.001;

  const timeframes = ['1h', '24h', '7d', '30d', 'All'];

  const holderDistribution = [
    { label: 'Top 10 Wallets', percentage: 15, color: 'from-orange-500 to-red-500' },
    { label: 'Top 11-50', percentage: 12, color: 'from-amber-500 to-orange-500' },
    { label: 'Top 51-100', percentage: 8, color: 'from-yellow-500 to-amber-500' },
    { label: 'Others', percentage: 65, color: 'from-green-500 to-emerald-500' },
  ];

  const transactions = [
    { type: 'buy', amount: 25000, price: 0.0084, time: '2 min ago', wallet: '0x7a3...f2d1' },
    { type: 'sell', amount: 12500, price: 0.0085, time: '5 min ago', wallet: '0x4b2...a8e3' },
    { type: 'buy', amount: 50000, price: 0.0083, time: '8 min ago', wallet: '0x9c1...d4f7' },
    { type: 'buy', amount: 8000, price: 0.0085, time: '12 min ago', wallet: '0x2e5...b9c2' },
    { type: 'sell', amount: 30000, price: 0.0086, time: '15 min ago', wallet: '0x6f8...e1a4' },
  ];

  return (
    <div className={`min-h-screen ${isDark ? 'bg-slate-950' : 'bg-gradient-to-br from-slate-50 to-slate-100'}`}>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <button
          onClick={() => onNavigate('home')}
          className={`flex items-center gap-2 mb-8 transition-colors ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Home</span>
        </button>

        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>YAB Token Analytics</h1>
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Real-time market data</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/20 text-green-400">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-sm font-medium">Live</span>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className={`rounded-2xl p-6 ${isDark ? 'bg-slate-800/50 border border-slate-700' : 'bg-white border border-slate-200'}`}>
            <div className="flex items-center justify-between mb-4">
              <DollarSign className={`w-5 h-5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`} />
              <span className={`text-xs px-2 py-1 rounded-full ${priceChange24h >= 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                {priceChange24h >= 0 ? '+' : ''}{priceChange24h.toFixed(2)}%
              </span>
            </div>
            <p className={`text-sm mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Current Price</p>
            <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>${currentPrice.toFixed(6)}</p>
          </div>

          <div className={`rounded-2xl p-6 ${isDark ? 'bg-slate-800/50 border border-slate-700' : 'bg-white border border-slate-200'}`}>
            <div className="flex items-center justify-between mb-4">
              <Activity className={`w-5 h-5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`} />
              <TrendingUp className="w-4 h-4 text-green-400" />
            </div>
            <p className={`text-sm mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Market Cap</p>
            <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>${(marketCap / 1000).toFixed(0)}K</p>
          </div>

          <div className={`rounded-2xl p-6 ${isDark ? 'bg-slate-800/50 border border-slate-700' : 'bg-white border border-slate-200'}`}>
            <div className="flex items-center justify-between mb-4">
              <BarChart3 className={`w-5 h-5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`} />
              <Zap className="w-4 h-4 text-orange-400" />
            </div>
            <p className={`text-sm mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>24h Volume</p>
            <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>${(volume24h / 1000).toFixed(1)}K</p>
          </div>

          <div className={`rounded-2xl p-6 ${isDark ? 'bg-slate-800/50 border border-slate-700' : 'bg-white border border-slate-200'}`}>
            <div className="flex items-center justify-between mb-4">
              <Users className={`w-5 h-5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`} />
              <span className="text-xs text-green-400">+12 today</span>
            </div>
            <p className={`text-sm mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Total Holders</p>
            <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{holders.toLocaleString()}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <div className={`lg:col-span-2 rounded-2xl p-6 ${isDark ? 'bg-slate-800/50 border border-slate-700' : 'bg-white border border-slate-200'}`}>
            <div className="flex items-center justify-between mb-6">
              <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Price Chart</h3>
              <div className="flex gap-1">
                {timeframes.map((tf) => (
                  <button
                    key={tf}
                    onClick={() => setSelectedTimeframe(tf)}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition ${
                      selectedTimeframe === tf
                        ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white'
                        : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative h-64">
              <svg className="w-full h-full" viewBox="0 0 400 200" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="priceGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="rgb(249, 115, 22)" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="rgb(249, 115, 22)" stopOpacity="0" />
                  </linearGradient>
                </defs>

                <path
                  d={`M 0 ${200 - ((priceData[0]?.price || minPrice) - minPrice) / priceRange * 180} ${priceData.map((d, i) => `L ${(i / (priceData.length - 1)) * 400} ${200 - ((d.price - minPrice) / priceRange) * 180}`).join(' ')} L 400 200 L 0 200 Z`}
                  fill="url(#priceGradient)"
                />

                <path
                  d={`M 0 ${200 - ((priceData[0]?.price || minPrice) - minPrice) / priceRange * 180} ${priceData.map((d, i) => `L ${(i / (priceData.length - 1)) * 400} ${200 - ((d.price - minPrice) / priceRange) * 180}`).join(' ')}`}
                  fill="none"
                  stroke="rgb(249, 115, 22)"
                  strokeWidth="2"
                />
              </svg>

              <div className="absolute top-0 left-0 text-xs text-slate-400">${maxPrice.toFixed(6)}</div>
              <div className="absolute bottom-0 left-0 text-xs text-slate-400">${minPrice.toFixed(6)}</div>
            </div>
          </div>

          <div className={`rounded-2xl p-6 ${isDark ? 'bg-slate-800/50 border border-slate-700' : 'bg-white border border-slate-200'}`}>
            <div className="flex items-center gap-2 mb-6">
              <PieChart className="w-5 h-5 text-orange-500" />
              <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Holder Distribution</h3>
            </div>

            <div className="space-y-4">
              {holderDistribution.map((item, i) => (
                <div key={i}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>{item.label}</span>
                    <span className={isDark ? 'text-white' : 'text-slate-900'}>{item.percentage}%</span>
                  </div>
                  <div className={`h-2 rounded-full overflow-hidden ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${item.color}`}
                      style={{ width: `${item.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>

            <div className={`mt-6 pt-6 border-t ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-orange-500" />
                  <span className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>Total Burned</span>
                </div>
                <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {(totalBurned / 1000000).toFixed(1)}M YAB
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className={`rounded-2xl p-6 ${isDark ? 'bg-slate-800/50 border border-slate-700' : 'bg-white border border-slate-200'}`}>
            <div className="flex items-center gap-2 mb-6">
              <Clock className="w-5 h-5 text-orange-500" />
              <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Recent Transactions</h3>
            </div>

            <div className="space-y-4">
              {transactions.map((tx, i) => (
                <div key={i} className={`flex items-center justify-between p-4 rounded-xl ${isDark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === 'buy' ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                      {tx.type === 'buy' ? (
                        <TrendingUp className="w-5 h-5 text-green-400" />
                      ) : (
                        <TrendingDown className="w-5 h-5 text-red-400" />
                      )}
                    </div>
                    <div>
                      <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {tx.type === 'buy' ? 'Buy' : 'Sell'} {tx.amount.toLocaleString()} YAB
                      </p>
                      <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{tx.wallet}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>${tx.price}</p>
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{tx.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`rounded-2xl p-6 ${isDark ? 'bg-slate-800/50 border border-slate-700' : 'bg-white border border-slate-200'}`}>
            <h3 className={`text-lg font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>Trading Pairs</h3>

            <div className="space-y-4">
              {exchanges.length > 0 ? exchanges.map((ex, i) => (
                <div key={i} className={`flex items-center justify-between p-4 rounded-xl ${isDark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-600 flex items-center justify-center overflow-hidden">
                      {ex.logo_url ? (
                        <img src={ex.logo_url} alt={ex.name} className="w-8 h-8 object-contain" />
                      ) : (
                        <span className="text-white font-bold">{ex.name.charAt(0)}</span>
                      )}
                    </div>
                    <div>
                      <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{ex.name}</p>
                      <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>YAB/MATIC</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>${Number(ex.current_price).toFixed(6)}</p>
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      Vol: ${(Number(ex.trading_volume_24h) / 1000).toFixed(1)}K
                    </p>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8">
                  <p className={`${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Loading exchanges...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

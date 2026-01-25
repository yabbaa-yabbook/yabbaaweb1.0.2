import { useState, useEffect } from 'react';
import { ArrowDownUp, TrendingUp, Clock, Check, AlertCircle, RefreshCw, Info, ArrowRight, Zap } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface ExchangeProps {
  onNavigate: (page: string) => void;
}

interface Token {
  symbol: string;
  name: string;
  balance: number;
  price: number;
  icon: string;
}

const tokens: Token[] = [
  { symbol: 'YAB', name: 'Yabbaa Token', balance: 0, price: 0.0012, icon: '🌿' },
  { symbol: 'MATIC', name: 'Polygon', balance: 0, price: 0.85, icon: '🔷' },
  { symbol: 'USDC', name: 'USD Coin', balance: 0, price: 1.00, icon: '💵' },
  { symbol: 'USDT', name: 'Tether', balance: 0, price: 1.00, icon: '💲' },
  { symbol: 'ETH', name: 'Ethereum', balance: 0, price: 2250.00, icon: '💎' },
  { symbol: 'BTC', name: 'Bitcoin', balance: 0, price: 45000.00, icon: '₿' }
];

export default function Exchange({ onNavigate }: ExchangeProps) {
  const { user } = useAuth();
  const [fromToken, setFromToken] = useState<Token>(tokens[0]);
  const [toToken, setToToken] = useState<Token>(tokens[1]);
  const [fromAmount, setFromAmount] = useState('');
  const [toAmount, setToAmount] = useState('');
  const [slippage, setSlippage] = useState(0.5);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [recentTrades, setRecentTrades] = useState<any[]>([]);

  useEffect(() => {
    if (fromAmount && fromToken && toToken) {
      const rate = fromToken.price / toToken.price;
      const calculatedAmount = (parseFloat(fromAmount) * rate).toFixed(6);
      setToAmount(calculatedAmount);
    } else {
      setToAmount('');
    }
  }, [fromAmount, fromToken, toToken]);

  useEffect(() => {
    loadRecentTrades();
  }, [user]);

  const loadRecentTrades = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('exchange_trades')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setRecentTrades(data || []);
    } catch (err) {
      console.error('Error loading trades:', err);
    }
  };

  const handleSwap = async () => {
    if (!user) {
      setError('Please sign in to trade');
      return;
    }

    if (!fromAmount || parseFloat(fromAmount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { error: tradeError } = await supabase
        .from('exchange_trades')
        .insert({
          user_id: user.id,
          from_token: fromToken.symbol,
          to_token: toToken.symbol,
          from_amount: parseFloat(fromAmount),
          to_amount: parseFloat(toAmount),
          price: fromToken.price / toToken.price,
          slippage: slippage,
          status: 'completed'
        });

      if (tradeError) throw tradeError;

      setSuccess(true);
      setFromAmount('');
      setToAmount('');
      loadRecentTrades();

      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || 'Swap failed');
    } finally {
      setLoading(false);
    }
  };

  const switchTokens = () => {
    const temp = fromToken;
    setFromToken(toToken);
    setToToken(temp);
    setFromAmount(toAmount);
  };

  const exchangeRate = fromToken && toToken ? fromToken.price / toToken.price : 0;
  const minReceived = toAmount ? (parseFloat(toAmount) * (1 - slippage / 100)).toFixed(6) : '0';
  const priceImpact = 0.1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMiI+PHBhdGggZD0iTTM2IDM0djItMnptMCAwdjItMnptMCAwdjItMnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-40"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <button
          onClick={() => onNavigate('home')}
          className="mb-8 text-slate-400 hover:text-white transition flex items-center gap-2"
        >
          <ArrowRight className="w-4 h-4 rotate-180" />
          Back to Home
        </button>

        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl shadow-2xl mb-6">
            <ArrowDownUp className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-4">Yabbaa Exchange</h1>
          <p className="text-xl text-slate-400">Swap tokens instantly with the best rates</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-2xl p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Swap Tokens</h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSlippage(0.5)}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition ${
                      slippage === 0.5
                        ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                        : 'bg-slate-800 text-slate-400 border border-slate-700 hover:border-green-500/50'
                    }`}
                  >
                    0.5%
                  </button>
                  <button
                    onClick={() => setSlippage(1)}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition ${
                      slippage === 1
                        ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                        : 'bg-slate-800 text-slate-400 border border-slate-700 hover:border-green-500/50'
                    }`}
                  >
                    1%
                  </button>
                </div>
              </div>

              {error && (
                <div className="mb-6 bg-red-500/10 border border-red-500/50 rounded-xl p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}

              {success && (
                <div className="mb-6 bg-green-500/10 border border-green-500/50 rounded-xl p-4 flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-green-400">Swap completed successfully!</p>
                </div>
              )}

              <div className="space-y-4">
                <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                  <div className="flex justify-between items-center mb-3">
                    <label className="text-sm font-medium text-slate-400">From</label>
                    <span className="text-sm text-slate-500">Balance: {fromToken.balance.toFixed(4)}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <input
                      type="number"
                      value={fromAmount}
                      onChange={(e) => setFromAmount(e.target.value)}
                      placeholder="0.00"
                      className="flex-1 bg-transparent text-3xl font-bold text-white placeholder-slate-600 focus:outline-none"
                    />
                    <select
                      value={fromToken.symbol}
                      onChange={(e) => setFromToken(tokens.find(t => t.symbol === e.target.value) || tokens[0])}
                      className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer"
                    >
                      {tokens.map(token => (
                        <option key={token.symbol} value={token.symbol}>
                          {token.icon} {token.symbol}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mt-2 text-sm text-slate-500">
                    ≈ ${fromAmount ? (parseFloat(fromAmount) * fromToken.price).toFixed(2) : '0.00'}
                  </div>
                </div>

                <div className="flex justify-center -my-2 relative z-10">
                  <button
                    onClick={switchTokens}
                    className="bg-slate-800 border-4 border-slate-900 p-3 rounded-xl hover:bg-slate-700 transition transform hover:scale-110"
                  >
                    <RefreshCw className="w-5 h-5 text-green-400" />
                  </button>
                </div>

                <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                  <div className="flex justify-between items-center mb-3">
                    <label className="text-sm font-medium text-slate-400">To</label>
                    <span className="text-sm text-slate-500">Balance: {toToken.balance.toFixed(4)}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <input
                      type="number"
                      value={toAmount}
                      readOnly
                      placeholder="0.00"
                      className="flex-1 bg-transparent text-3xl font-bold text-white placeholder-slate-600 focus:outline-none"
                    />
                    <select
                      value={toToken.symbol}
                      onChange={(e) => setToToken(tokens.find(t => t.symbol === e.target.value) || tokens[1])}
                      className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer"
                    >
                      {tokens.map(token => (
                        <option key={token.symbol} value={token.symbol}>
                          {token.icon} {token.symbol}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mt-2 text-sm text-slate-500">
                    ≈ ${toAmount ? (parseFloat(toAmount) * toToken.price).toFixed(2) : '0.00'}
                  </div>
                </div>
              </div>

              {fromAmount && toAmount && (
                <div className="mt-6 space-y-3 bg-slate-800/30 rounded-xl p-4 border border-slate-700/50">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Exchange Rate</span>
                    <span className="text-white font-medium">
                      1 {fromToken.symbol} = {exchangeRate.toFixed(6)} {toToken.symbol}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400 flex items-center gap-1">
                      Price Impact
                      <Info className="w-3 h-3" />
                    </span>
                    <span className="text-green-400 font-medium">{priceImpact}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Min Received</span>
                    <span className="text-white font-medium">{minReceived} {toToken.symbol}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Slippage Tolerance</span>
                    <span className="text-white font-medium">{slippage}%</span>
                  </div>
                </div>
              )}

              <button
                onClick={handleSwap}
                disabled={loading || !fromAmount || !user}
                className="w-full mt-6 bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 rounded-xl font-semibold text-lg hover:from-green-600 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Swapping...</span>
                  </div>
                ) : !user ? (
                  'Please Sign In to Trade'
                ) : (
                  'Swap Tokens'
                )}
              </button>

              {!user && (
                <div className="mt-4 bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-amber-400">
                      You need to sign in to use the exchange
                    </div>
                  </div>
                </div>
              )}
            </div>

            {user && recentTrades.length > 0 && (
              <div className="mt-8 bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-2xl p-8">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                  <Clock className="w-6 h-6 text-green-400" />
                  Recent Trades
                </h2>
                <div className="space-y-3">
                  {recentTrades.map((trade, index) => (
                    <div key={index} className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 hover:border-green-500/50 transition">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="bg-green-500/10 p-2 rounded-lg">
                            <ArrowDownUp className="w-4 h-4 text-green-400" />
                          </div>
                          <div>
                            <div className="text-white font-medium">
                              {trade.from_amount.toFixed(4)} {trade.from_token} → {trade.to_amount.toFixed(4)} {trade.to_token}
                            </div>
                            <div className="text-sm text-slate-500">
                              {new Date(trade.created_at).toLocaleDateString()} {new Date(trade.created_at).toLocaleTimeString()}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-lg text-xs font-medium">
                            {trade.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-gradient-to-br from-green-500/10 to-emerald-600/10 border border-green-500/30 rounded-2xl p-6">
              <Zap className="w-10 h-10 text-green-400 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Why Yabbaa Exchange?</h3>
              <ul className="space-y-3 text-slate-300">
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                  <span>Best rates across all DEXs</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                  <span>Zero platform fees</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                  <span>Instant swaps</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                  <span>Secure and non-custodial</span>
                </li>
              </ul>
            </div>

            <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6">
              <TrendingUp className="w-10 h-10 text-orange-400 mb-4" />
              <h3 className="text-xl font-bold text-white mb-4">Token Prices</h3>
              <div className="space-y-3">
                {tokens.slice(0, 4).map((token) => (
                  <div key={token.symbol} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{token.icon}</span>
                      <div>
                        <div className="text-white font-medium">{token.symbol}</div>
                        <div className="text-xs text-slate-500">{token.name}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-white font-semibold">${token.price.toFixed(4)}</div>
                      <div className="text-xs text-green-400">+2.4%</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-orange-500/10 to-red-600/10 border border-orange-500/30 rounded-2xl p-6">
              <AlertCircle className="w-10 h-10 text-orange-400 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Important Notice</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                This is a demo exchange. Real token swaps will be enabled after mainnet launch.
                All trades are simulated for demonstration purposes.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import {
  ArrowDownUp, TrendingUp, Clock, Check, AlertCircle, RefreshCw, Info, ArrowRight,
  Zap, Coins, Users, Lock, Gift, CreditCard, Wallet, ShoppingCart, BarChart3
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useWeb3 } from '../contexts/Web3Context';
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

interface PresaleConfig {
  id: string;
  name: string;
  current_price: number;
  raised: number;
  goal: number;
  min_purchase: number;
  max_purchase: number;
  start_date: string;
  end_date: string;
  total_supply: number;
  sold_tokens: number;
  is_active: boolean;
  participants: number;
}

interface BonusTier {
  id: string;
  min_amount: number;
  bonus_percent: number;
  color: string;
  is_active: boolean;
}

const defaultTokens: Token[] = [
  { symbol: 'YAB', name: 'Yabbaa Token', balance: 0, price: 0.005, icon: 'Y' },
  { symbol: 'MATIC', name: 'Polygon', balance: 0, price: 0.85, icon: 'M' },
  { symbol: 'USDC', name: 'USD Coin', balance: 0, price: 1.00, icon: '$' },
  { symbol: 'USDT', name: 'Tether', balance: 0, price: 1.00, icon: 'T' },
  { symbol: 'ETH', name: 'Ethereum', balance: 0, price: 2250.00, icon: 'E' },
  { symbol: 'BTC', name: 'Bitcoin', balance: 0, price: 45000.00, icon: 'B' }
];

const defaultPresaleConfig: PresaleConfig = {
  id: '',
  name: 'YAB Token Presale',
  current_price: 0.0001,
  raised: 0,
  goal: 5000000,
  min_purchase: 100,
  max_purchase: 100000,
  start_date: new Date().toISOString(),
  end_date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
  total_supply: 1000000000,
  sold_tokens: 0,
  is_active: true,
  participants: 0
};

const defaultBonusTiers: BonusTier[] = [
  { id: '1', min_amount: 500, bonus_percent: 5, color: 'from-blue-500 to-cyan-500', is_active: true },
  { id: '2', min_amount: 1000, bonus_percent: 10, color: 'from-green-500 to-emerald-500', is_active: true },
  { id: '3', min_amount: 5000, bonus_percent: 20, color: 'from-orange-500 to-amber-500', is_active: true },
  { id: '4', min_amount: 10000, bonus_percent: 30, color: 'from-rose-500 to-red-500', is_active: true }
];

type TabType = 'buy' | 'swap';

export default function Exchange({ onNavigate }: ExchangeProps) {
  const { user } = useAuth();
  const { walletInfo, isConnecting, connectWallet, ethBalance } = useWeb3();

  const [activeTab, setActiveTab] = useState<TabType>('buy');
  const [presaleConfig, setPresaleConfig] = useState<PresaleConfig>(defaultPresaleConfig);
  const [bonusTiers, setBonusTiers] = useState<BonusTier[]>(defaultBonusTiers);
  const [presaleLoading, setPresaleLoading] = useState(true);
  const [tokens, setTokens] = useState<Token[]>(defaultTokens);
  const [walletBalances, setWalletBalances] = useState<any>(null);

  const [fromToken, setFromToken] = useState<Token>(defaultTokens[2]);
  const [toToken, setToToken] = useState<Token>(defaultTokens[0]);
  const [fromAmount, setFromAmount] = useState('');
  const [toAmount, setToAmount] = useState('');
  const [slippage, setSlippage] = useState(0.5);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [recentTrades, setRecentTrades] = useState<any[]>([]);

  const [buyAmount, setBuyAmount] = useState('');
  const [buyCurrency, setBuyCurrency] = useState<'ETH' | 'USDT' | 'CARD'>('ETH');
  const [referralCode, setReferralCode] = useState('');
  const [purchasedTokens, setPurchasedTokens] = useState(0);
  const [bonusPercent, setBonusPercent] = useState(0);
  const [showPurchaseSuccess, setShowPurchaseSuccess] = useState(false);

  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    loadPresaleData();
    if (user) {
      loadWalletBalances();
    }
  }, [user]);

  const loadWalletBalances = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', user.id)
        .eq('wallet_type', 'simulated')
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setWalletBalances(data);
        const updatedTokens = defaultTokens.map(token => {
          let balance = 0;
          switch (token.symbol) {
            case 'YAB':
              balance = parseFloat(data.balance_yab || 0);
              break;
            case 'MATIC':
              balance = parseFloat(data.balance_matic || 0);
              break;
            case 'USDC':
              balance = parseFloat(data.balance_usdc || 0);
              break;
            case 'USDT':
              balance = parseFloat(data.balance_usdt || 0);
              break;
            case 'ETH':
              balance = parseFloat(data.balance_eth || 0);
              break;
            case 'BTC':
              balance = parseFloat(data.balance_btc || 0);
              break;
          }
          return { ...token, balance };
        });
        setTokens(updatedTokens);

        const newFromToken = updatedTokens.find(t => t.symbol === fromToken.symbol);
        const newToToken = updatedTokens.find(t => t.symbol === toToken.symbol);
        if (newFromToken) setFromToken(newFromToken);
        if (newToToken) setToToken(newToToken);
      }
    } catch (err) {
      console.error('Error loading wallet balances:', err);
    }
  };

  const loadPresaleData = async () => {
    try {
      setPresaleLoading(true);
      const { data: configData, error: configError } = await supabase
        .from('presale_config')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (configError) throw configError;
      if (configData) {
        setPresaleConfig(configData);
      }

      const { data: tiersData, error: tiersError } = await supabase
        .from('presale_bonus_tiers')
        .select('*')
        .eq('is_active', true)
        .order('min_amount', { ascending: true });

      if (tiersError) throw tiersError;
      if (tiersData && tiersData.length > 0) {
        setBonusTiers(tiersData);
      }
    } catch (err) {
      console.error('Error loading presale data:', err);
    } finally {
      setPresaleLoading(false);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const endDate = new Date(presaleConfig.end_date).getTime();
      const distance = endDate - now;
      if (distance > 0) {
        setTimeLeft({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000)
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [presaleConfig.end_date]);

  useEffect(() => {
    if (buyAmount) {
      const numAmount = parseFloat(buyAmount);
      if (!isNaN(numAmount)) {
        const tokenAmount = numAmount / presaleConfig.current_price;
        let bonus = 0;
        const sortedTiers = [...bonusTiers].sort((a, b) => b.min_amount - a.min_amount);
        for (const tier of sortedTiers) {
          if (numAmount >= tier.min_amount) {
            bonus = tier.bonus_percent;
            break;
          }
        }
        if (referralCode) bonus += 5;
        setPurchasedTokens(tokenAmount);
        setBonusPercent(bonus);
      }
    } else {
      setPurchasedTokens(0);
      setBonusPercent(0);
    }
  }, [buyAmount, referralCode, presaleConfig.current_price, bonusTiers]);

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
    if (!walletBalances) {
      setError('Please wait for wallet to load');
      return;
    }
    if (!fromAmount || parseFloat(fromAmount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    if (parseFloat(fromAmount) > fromToken.balance) {
      setError(`Insufficient ${fromToken.symbol} balance`);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const fromAmountNum = parseFloat(fromAmount);
      const toAmountNum = parseFloat(toAmount);

      const fromBalanceField = `balance_${fromToken.symbol.toLowerCase()}`;
      const toBalanceField = `balance_${toToken.symbol.toLowerCase()}`;

      const newFromBalance = parseFloat(walletBalances[fromBalanceField]) - fromAmountNum;
      const newToBalance = parseFloat(walletBalances[toBalanceField]) + toAmountNum;

      const updateData: any = {};
      updateData[fromBalanceField] = newFromBalance;
      updateData[toBalanceField] = newToBalance;

      const { error: walletError } = await supabase
        .from('wallets')
        .update(updateData)
        .eq('user_id', user.id)
        .eq('wallet_type', 'simulated');

      if (walletError) throw walletError;

      const { error: tradeError } = await supabase
        .from('exchange_trades')
        .insert({
          user_id: user.id,
          from_token: fromToken.symbol,
          to_token: toToken.symbol,
          from_amount: fromAmountNum,
          to_amount: toAmountNum,
          price: fromToken.price / toToken.price,
          slippage: slippage,
          status: 'completed'
        });
      if (tradeError) throw tradeError;

      await loadWalletBalances();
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

  const handleBuyYAB = async () => {
    if (!user) {
      setError('Please sign in to purchase');
      return;
    }
    if (!walletInfo) {
      setError('Please connect your wallet first');
      return;
    }
    if (!buyAmount || parseFloat(buyAmount) < presaleConfig.min_purchase) {
      setError(`Minimum purchase is $${presaleConfig.min_purchase}`);
      return;
    }
    if (parseFloat(buyAmount) > presaleConfig.max_purchase) {
      setError(`Maximum purchase is $${presaleConfig.max_purchase}`);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const totalTokens = purchasedTokens * (1 + bonusPercent / 100);
      const amountUsd = parseFloat(buyAmount);

      const { error: purchaseError } = await supabase
        .from('presale_purchases')
        .insert({
          user_id: user.id,
          amount_usd: amountUsd,
          payment_method: buyCurrency,
          tokens_purchased: purchasedTokens,
          bonus_percent: bonusPercent,
          total_tokens: totalTokens,
          referral_code: referralCode || null,
          status: 'completed'
        });
      if (purchaseError) throw purchaseError;

      const { error: tradeError } = await supabase
        .from('exchange_trades')
        .insert({
          user_id: user.id,
          from_token: buyCurrency,
          to_token: 'YAB',
          from_amount: amountUsd,
          to_amount: totalTokens,
          price: presaleConfig.current_price,
          slippage: 0,
          status: 'completed'
        });
      if (tradeError) console.error('Trade log error:', tradeError);

      await loadPresaleData();
      setShowPurchaseSuccess(true);
      setBuyAmount('');
      setReferralCode('');
      loadRecentTrades();
      setTimeout(() => setShowPurchaseSuccess(false), 5000);
    } catch (err: any) {
      setError(err.message || 'Purchase failed');
    } finally {
      setLoading(false);
    }
  };

  const switchTokens = () => {
    const newFromToken = tokens.find(t => t.symbol === toToken.symbol) || toToken;
    const newToToken = tokens.find(t => t.symbol === fromToken.symbol) || fromToken;
    setFromToken(newFromToken);
    setToToken(newToToken);
    setFromAmount(toAmount);
  };

  const handleConnectWallet = async () => {
    try {
      await connectWallet();
    } catch (err: any) {
      setError(err.message || 'Failed to connect wallet');
    }
  };

  const progress = presaleConfig.goal > 0 ? (presaleConfig.raised / presaleConfig.goal) * 100 : 0;
  const exchangeRate = fromToken && toToken ? fromToken.price / toToken.price : 0;
  const minReceived = toAmount ? (parseFloat(toAmount) * (1 - slippage / 100)).toFixed(6) : '0';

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

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl shadow-2xl mb-6">
            <Coins className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-4">Yabbaa Exchange</h1>
          <p className="text-xl text-slate-400">Buy YAB tokens or swap between cryptocurrencies</p>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-2 mb-8 max-w-md mx-auto">
          <div className="flex">
            <button
              onClick={() => setActiveTab('buy')}
              className={`flex-1 py-3 px-6 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'buy'
                  ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ShoppingCart className="w-5 h-5" />
              Buy YAB
            </button>
            <button
              onClick={() => setActiveTab('swap')}
              className={`flex-1 py-3 px-6 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'swap'
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ArrowDownUp className="w-5 h-5" />
              Swap
            </button>
          </div>
        </div>

        {!walletInfo && (
          <div className="mb-8 bg-slate-900/50 backdrop-blur-xl border border-amber-500/30 rounded-2xl p-6 max-w-2xl mx-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-amber-400" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">Connect Your Wallet</h3>
                  <p className="text-slate-400 text-sm">Connect to start trading</p>
                </div>
              </div>
              <button
                onClick={handleConnectWallet}
                disabled={isConnecting || !user}
                className="bg-gradient-to-r from-amber-500 to-orange-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-amber-600 hover:to-orange-700 transition-all disabled:opacity-50"
              >
                {isConnecting ? 'Connecting...' : !user ? 'Sign In First' : 'Connect Wallet'}
              </button>
            </div>
          </div>
        )}

        {walletInfo && (
          <div className="mb-8 bg-slate-900/50 backdrop-blur-xl border border-green-500/30 rounded-2xl p-4 max-w-2xl mx-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-500/20 rounded-xl flex items-center justify-center">
                  <Check className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <p className="text-slate-400 text-xs">Connected Wallet</p>
                  <p className="text-white font-mono text-sm">
                    {walletInfo.address.slice(0, 6)}...{walletInfo.address.slice(-4)}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-slate-400 text-xs">Balance</p>
                <p className="text-white font-semibold">{parseFloat(ethBalance).toFixed(4)} ETH</p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 max-w-2xl mx-auto bg-red-500/10 border border-red-500/50 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-400">{error}</p>
            <button onClick={() => setError('')} className="ml-auto text-red-400 hover:text-red-300">
              &times;
            </button>
          </div>
        )}

        {activeTab === 'buy' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-orange-500 to-red-600 text-white text-xs font-semibold animate-pulse">
                      <Clock className="w-3 h-3" />
                      Presale Active
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-400 text-xs">Current Price</p>
                    <p className="text-2xl font-bold text-white">${presaleConfig.current_price}</p>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-3 mb-6">
                  {[
                    { label: 'Days', value: timeLeft.days },
                    { label: 'Hours', value: timeLeft.hours },
                    { label: 'Mins', value: timeLeft.minutes },
                    { label: 'Secs', value: timeLeft.seconds }
                  ].map((item, i) => (
                    <div key={i} className="bg-slate-800/50 rounded-xl p-3 text-center">
                      <div className="text-2xl font-bold bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
                        {item.value.toString().padStart(2, '0')}
                      </div>
                      <div className="text-xs text-slate-500">{item.label}</div>
                    </div>
                  ))}
                </div>

                <div className="mb-6">
                  <div className="flex justify-between mb-2 text-sm">
                    <span className="text-slate-400">Raised: ${presaleConfig.raised.toLocaleString()}</span>
                    <span className="text-slate-400">Goal: ${presaleConfig.goal.toLocaleString()}</span>
                  </div>
                  <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-orange-500 to-red-600 rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-center text-sm mt-2 text-orange-400 font-semibold">{progress.toFixed(1)}% Complete</p>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="bg-slate-800/50 rounded-xl p-3 text-center">
                    <TrendingUp className="w-5 h-5 mx-auto mb-1 text-blue-400" />
                    <p className="text-xs text-slate-500">Price</p>
                    <p className="text-white font-bold">${presaleConfig.current_price}</p>
                  </div>
                  <div className="bg-slate-800/50 rounded-xl p-3 text-center">
                    <Users className="w-5 h-5 mx-auto mb-1 text-green-400" />
                    <p className="text-xs text-slate-500">Participants</p>
                    <p className="text-white font-bold">{presaleConfig.participants.toLocaleString()}</p>
                  </div>
                  <div className="bg-slate-800/50 rounded-xl p-3 text-center">
                    <Lock className="w-5 h-5 mx-auto mb-1 text-orange-400" />
                    <p className="text-xs text-slate-500">Min. Buy</p>
                    <p className="text-white font-bold">${presaleConfig.min_purchase}</p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6">
                <h3 className="text-xl font-bold text-white mb-4">Buy YAB Tokens</h3>

                <div className="mb-4">
                  <label className="block text-sm text-slate-400 mb-2">Payment Method</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: 'ETH', icon: Wallet, label: 'ETH' },
                      { value: 'USDT', icon: Coins, label: 'USDT' },
                      { value: 'CARD', icon: CreditCard, label: 'Card' }
                    ].map((method) => {
                      const Icon = method.icon;
                      return (
                        <button
                          key={method.value}
                          onClick={() => setBuyCurrency(method.value as any)}
                          className={`p-3 rounded-xl transition-all flex flex-col items-center gap-1 ${
                            buyCurrency === method.value
                              ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white'
                              : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                          <span className="text-xs font-medium">{method.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm text-slate-400 mb-2">Amount (USD)</label>
                  <input
                    type="number"
                    value={buyAmount}
                    onChange={(e) => setBuyAmount(e.target.value)}
                    placeholder="Enter amount"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm text-slate-400 mb-2">Referral Code (Optional)</label>
                  <input
                    type="text"
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value)}
                    placeholder="Enter referral code"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                {purchasedTokens > 0 && (
                  <div className="bg-slate-800/50 rounded-xl p-4 mb-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Tokens:</span>
                      <span className="text-white font-semibold">{purchasedTokens.toLocaleString()} YAB</span>
                    </div>
                    {bonusPercent > 0 && (
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">Bonus:</span>
                        <span className="text-green-400 font-semibold flex items-center gap-1">
                          <Gift className="w-4 h-4" />
                          +{bonusPercent}% ({(purchasedTokens * bonusPercent / 100).toLocaleString()} YAB)
                        </span>
                      </div>
                    )}
                    <div className="border-t border-slate-700 pt-2 flex justify-between">
                      <span className="text-white font-semibold">Total:</span>
                      <span className="text-xl font-bold bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
                        {(purchasedTokens * (1 + bonusPercent / 100)).toLocaleString()} YAB
                      </span>
                    </div>
                  </div>
                )}

                <button
                  onClick={handleBuyYAB}
                  disabled={loading || !buyAmount || parseFloat(buyAmount) < presaleConfig.min_purchase || !user || !walletInfo}
                  className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white py-4 rounded-xl font-semibold text-lg hover:from-orange-600 hover:to-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Processing...
                    </div>
                  ) : !user ? (
                    'Sign In to Purchase'
                  ) : !walletInfo ? (
                    'Connect Wallet First'
                  ) : (
                    'Buy YAB Tokens'
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Gift className="w-5 h-5 text-orange-400" />
                  Bonus Tiers
                </h3>
                <div className="space-y-3">
                  {bonusTiers.map((tier) => (
                    <div
                      key={tier.id}
                      className={`p-3 rounded-xl border transition-all ${
                        buyAmount && parseFloat(buyAmount) >= tier.min_amount
                          ? 'border-green-500/50 bg-green-500/10'
                          : 'border-slate-700 bg-slate-800/30'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">${tier.min_amount.toLocaleString()}+</span>
                        <span className={`font-bold bg-gradient-to-r ${tier.color} bg-clip-text text-transparent`}>
                          +{tier.bonus_percent}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-slate-500 mt-3">
                  Use a referral code for extra +5% bonus
                </p>
              </div>

              <div className="bg-gradient-to-br from-orange-500/10 to-red-600/10 border border-orange-500/30 rounded-2xl p-6">
                <Zap className="w-8 h-8 text-orange-400 mb-3" />
                <h3 className="text-lg font-bold text-white mb-2">Why Buy YAB?</h3>
                <ul className="space-y-2 text-sm text-slate-300">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
                    <span>2% of transactions fund environmental projects</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
                    <span>Up to 25% APY through staking</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
                    <span>DAO governance voting rights</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
                    <span>Early investor bonuses</span>
                  </li>
                </ul>
              </div>

              <div className="bg-gradient-to-br from-red-500/10 to-rose-600/10 border border-red-500/30 rounded-2xl p-6">
                <AlertCircle className="w-8 h-8 text-red-400 mb-3" />
                <h3 className="text-lg font-bold text-white mb-2">Risk Warning</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Cryptocurrency investments carry high risk. Token prices can fluctuate and you may lose your investment.
                  Please do your own research before investing.
                </p>
              </div>
            </div>
          </div>
        ) : (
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
                      ~ ${fromAmount ? (parseFloat(fromAmount) * fromToken.price).toFixed(2) : '0.00'}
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
                      ~ ${toAmount ? (parseFloat(toAmount) * toToken.price).toFixed(2) : '0.00'}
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
                      <span className="text-green-400 font-medium">0.1%</span>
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
                  disabled={loading || !fromAmount || !user || !walletInfo}
                  className="w-full mt-6 bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 rounded-xl font-semibold text-lg hover:from-green-600 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Swapping...
                    </div>
                  ) : !user ? (
                    'Sign In to Trade'
                  ) : !walletInfo ? (
                    'Connect Wallet First'
                  ) : (
                    'Swap Tokens'
                  )}
                </button>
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
                          <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-lg text-xs font-medium">
                            {trade.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="bg-gradient-to-br from-orange-500/10 to-red-600/10 border border-orange-500/30 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-white">YAB Token</h3>
                    <p className="text-sm text-slate-400">Yabbaa Token</p>
                  </div>
                  <div className="text-4xl">🌿</div>
                </div>
                <div className="bg-slate-800/50 rounded-xl p-4 mb-4">
                  <div className="text-sm text-slate-400 mb-1">Market Price</div>
                  <div className="text-3xl font-bold bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
                    ${tokens.find(t => t.symbol === 'YAB')?.price.toFixed(4)}
                  </div>
                  <div className="text-sm text-green-400 mt-1">+24% (24h)</div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-slate-800/30 rounded-lg p-3">
                    <div className="text-slate-400 mb-1">Presale Price</div>
                    <div className="text-white font-semibold">${presaleConfig.current_price}</div>
                  </div>
                  <div className="bg-slate-800/30 rounded-lg p-3">
                    <div className="text-slate-400 mb-1">Your Balance</div>
                    <div className="text-white font-semibold">{tokens.find(t => t.symbol === 'YAB')?.balance.toLocaleString() || 0}</div>
                  </div>
                </div>
              </div>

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
                <BarChart3 className="w-10 h-10 text-orange-400 mb-4" />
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

              <div className="bg-gradient-to-br from-blue-500/10 to-cyan-600/10 border border-blue-500/30 rounded-2xl p-6">
                <Info className="w-10 h-10 text-blue-400 mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">Simulated Trading</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Practice trading with simulated funds. All trades update your virtual wallet balances. Real blockchain trading will be enabled after mainnet launch.
                </p>
              </div>
            </div>
          </div>
        )}

        {showPurchaseSuccess && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="max-w-md w-full bg-slate-900 border border-slate-700 p-8 rounded-2xl shadow-2xl text-center">
              <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="w-10 h-10 text-green-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Purchase Successful!</h3>
              <p className="text-slate-400 mb-6">
                Your YAB tokens have been added to your wallet. You can now trade them on the Exchange.
              </p>
              <button
                onClick={() => setShowPurchaseSuccess(false)}
                className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-3 rounded-xl font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

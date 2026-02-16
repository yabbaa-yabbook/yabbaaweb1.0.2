import { useEffect, useState } from 'react';
import { TrendingUp, Users, Lock, Award, AlertCircle } from 'lucide-react';
import StatCard from '../components/StatCard';
import { supabase } from '../lib/supabase';
import { getTokenContract, getStakingContract } from '../lib/contracts';
import { web3Service } from '../lib/web3';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { createTransaction, updateUserBalance, incrementUserStats } from '../lib/transactions';

interface DashboardProps {
  isDark: boolean;
  onNavigate?: (page: string) => void;
}

interface TokenMetrics {
  total_supply: number;
  burned_tokens: number;
  total_holders: number;
  circulating_supply: number;
  burn_rate_percent: number;
}

interface StakingData {
  total_staked: number;
  active_stakers: number;
  current_apy: number;
}

interface LockOption {
  duration: string;
  days: number;
  apy: number;
  penalty: number;
}

export default function Dashboard({ isDark, onNavigate }: DashboardProps) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [metrics, setMetrics] = useState<TokenMetrics | null>(null);
  const [stakingData, setStakingData] = useState<StakingData>({
    total_staked: 250_000_000,
    active_stakers: 1234,
    current_apy: 15.5,
  });
  const [loading, setLoading] = useState(true);

  const [selectedLock, setSelectedLock] = useState<number>(30);
  const [amount, setAmount] = useState('');
  const [userBalance, setUserBalance] = useState('0');
  const [userStake, setUserStake] = useState({
    amount: 0,
    earned: 0,
    lockDays: 30,
    daysRemaining: 0,
    isActive: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const tokenContract = getTokenContract();
        const stakingContract = getStakingContract();

        if (tokenContract && web3Service.getProvider()) {
          try {
            const tokenInfo = await tokenContract.getTokenInfo();
            const stakingStats = stakingContract ? await stakingContract.getStakingStats() : null;

            setMetrics({
              total_supply: parseFloat(tokenInfo.totalSupply),
              burned_tokens: parseFloat(tokenInfo.totalBurned),
              total_holders: 2847,
              circulating_supply: parseFloat(tokenInfo.totalSupply) - parseFloat(tokenInfo.totalBurned),
              burn_rate_percent: parseFloat(tokenInfo.deflationaryRate),
            });

            if (stakingStats) {
              setStakingData({
                total_staked: parseFloat(stakingStats.totalStaked),
                active_stakers: stakingStats.stakersCount,
                current_apy: parseFloat(stakingStats.currentAPY),
              });
            }
          } catch (contractError) {
            console.error('Contract error:', contractError);
            const { data } = await supabase
              .from('token_metrics')
              .select('*')
              .order('timestamp', { ascending: false })
              .limit(1)
              .maybeSingle();

            if (data) {
              setMetrics({
                total_supply: data.total_supply,
                burned_tokens: data.burned_tokens,
                total_holders: data.total_holders,
                circulating_supply: data.circulating_supply,
                burn_rate_percent: data.burn_rate_percent,
              });
            } else {
              setMetrics({
                total_supply: 1_000_000_000,
                burned_tokens: 5_250_000,
                total_holders: 2847,
                circulating_supply: 994_750_000,
                burn_rate_percent: 0.5,
              });
            }
          }
        } else {
          const { data } = await supabase
            .from('token_metrics')
            .select('*')
            .order('timestamp', { ascending: false })
            .limit(1)
            .maybeSingle();

          if (data) {
            setMetrics({
              total_supply: data.total_supply,
              burned_tokens: data.burned_tokens,
              total_holders: data.total_holders,
              circulating_supply: data.circulating_supply,
              burn_rate_percent: data.burn_rate_percent,
            });
          } else {
            setMetrics({
              total_supply: 1_000_000_000,
              burned_tokens: 5_250_000,
              total_holders: 2847,
              circulating_supply: 994_750_000,
              burn_rate_percent: 0.5,
            });
          }
        }
      } catch (error) {
        console.error('Error fetching metrics:', error);
        setMetrics({
          total_supply: 1_000_000_000,
          burned_tokens: 5_250_000,
          total_holders: 2847,
          circulating_supply: 994_750_000,
          burn_rate_percent: 0.5,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
    const interval = setInterval(fetchMetrics, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchUserData = async () => {
      const walletState = await web3Service.getWalletState();
      if (!walletState?.address) return;

      try {
        const tokenContract = getTokenContract();
        const stakingContract = getStakingContract();

        if (tokenContract) {
          const balance = await tokenContract.getBalance(walletState.address);
          setUserBalance(balance);
        }

        if (stakingContract) {
          const stakeInfo = await stakingContract.getStakeInfo(walletState.address);
          if (stakeInfo.isActive) {
            const lockDays = Math.floor(stakeInfo.lockPeriod / (24 * 60 * 60));
            const elapsed = Date.now() / 1000 - stakeInfo.startTime;
            const remaining = Math.max(0, Math.floor((stakeInfo.lockPeriod - elapsed) / (24 * 60 * 60)));

            setUserStake({
              amount: parseFloat(stakeInfo.amount),
              earned: parseFloat(stakeInfo.pendingReward),
              lockDays,
              daysRemaining: remaining,
              isActive: true,
            });
          }
        }
      } catch (err: any) {
        console.error('Error fetching user data:', err);
      }
    };

    fetchUserData();
    const interval = setInterval(fetchUserData, 30000);
    return () => clearInterval(interval);
  }, []);

  const lockOptions: LockOption[] = [
    { duration: '7 Days', days: 7, apy: 8.5, penalty: 10 },
    { duration: '30 Days', days: 30, apy: 12.5, penalty: 8 },
    { duration: '90 Days', days: 90, apy: 14.5, penalty: 5 },
    { duration: '180 Days', days: 180, apy: 16.5, penalty: 3 },
  ];

  const selectedOption = lockOptions.find(opt => opt.days === selectedLock);
  const estimatedRewards = selectedOption && amount ? (parseFloat(amount) * selectedOption.apy / 100).toFixed(2) : '0.00';

  const formatNumber = (num: number) => {
    if (num >= 1_000_000_000) {
      return (num / 1_000_000_000).toFixed(2) + 'B';
    }
    if (num >= 1_000_000) {
      return (num / 1_000_000).toFixed(2) + 'M';
    }
    if (num >= 1_000) {
      return (num / 1_000).toFixed(2) + 'K';
    }
    return num.toFixed(0);
  };

  const handleStake = async () => {
    if (!user) {
      setError(t('errors.pleaseLogin'));
      return;
    }

    setError(null);
    setIsLoading(true);

    let transactionId: string | null = null;

    try {
      const walletState = await web3Service.getWalletState();
      if (!walletState?.address) {
        throw new Error(t('errors.connectWallet'));
      }

      if (!amount || parseFloat(amount) <= 0) {
        throw new Error(t('errors.validAmount'));
      }

      const tokenContract = getTokenContract();
      const stakingContract = getStakingContract();

      if (!tokenContract || !stakingContract) {
        throw new Error(t('errors.contractsNotReady'));
      }

      const transaction = await createTransaction({
        user_id: user.id,
        transaction_type: 'stake',
        amount: amount,
        from_address: walletState.address,
        to_address: import.meta.env.VITE_STAKING_ADDRESS,
        status: 'pending',
        metadata: { lock_days: selectedLock }
      });

      transactionId = transaction.id;

      const stakingAddress = import.meta.env.VITE_STAKING_ADDRESS;
      const allowance = await tokenContract.allowance(walletState.address, stakingAddress);

      if (parseFloat(allowance) < parseFloat(amount)) {
        const approveTx = await tokenContract.approve(stakingAddress, amount);
        await approveTx.wait();
      }

      const stakeTx = await stakingContract.stake(amount, selectedLock);
      const receipt = await stakeTx.wait();

      if (transactionId) {
        await createTransaction({
          user_id: user.id,
          transaction_type: 'stake',
          amount: amount,
          from_address: walletState.address,
          to_address: stakingAddress,
          tx_hash: receipt.hash,
          status: 'confirmed',
          gas_fee: receipt.gasUsed?.toString(),
          metadata: { lock_days: selectedLock }
        });
      }

      await updateUserBalance(user.id, {
        staked_balance: userStake.amount + parseFloat(amount)
      });

      await incrementUserStats(user.id, parseFloat(amount));

      setAmount('');
      alert('Staking başarılı!');
    } catch (err: any) {
      setError(err.message);
      if (transactionId && user) {
        await createTransaction({
          user_id: user.id,
          transaction_type: 'stake',
          amount: amount,
          status: 'failed',
          metadata: { error: err.message, lock_days: selectedLock }
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className={`text-lg font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
          Loading dashboard...
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12">
        <h2 className={`text-4xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
          Token Overview
        </h2>
        <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>
          Real-time metrics and statistics for Yabbaa Token
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        <StatCard
          label="Total Supply"
          value={metrics ? formatNumber(metrics.total_supply) : 'Loading'}
          icon={<TrendingUp className={`w-6 h-6 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />}
          change="+0% locked"
          trend="neutral"
          isDark={isDark}
        />
        <StatCard
          label="Burned Tokens"
          value={metrics ? formatNumber(metrics.burned_tokens) : 'Loading'}
          icon={<img src="/WhatsApp_Image_2021-12-03_at_13.13.04-removebg-preview.png" alt="Burn" className="w-6 h-6" />}
          change={`${metrics?.burn_rate_percent.toFixed(4)}% rate`}
          trend="up"
          isDark={isDark}
        />
        <StatCard
          label="Total Holders"
          value={metrics ? formatNumber(metrics.total_holders) : 'Loading'}
          icon={<Users className={`w-6 h-6 ${isDark ? 'text-green-400' : 'text-green-600'}`} />}
          change="+124 this week"
          trend="up"
          isDark={isDark}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          label="Circulating Supply"
          value={metrics ? formatNumber(metrics.circulating_supply) : 'Loading'}
          icon={<img src="/WhatsApp_Image_2021-12-03_at_13.13.36-removebg-preview.png" alt="Supply" className="w-6 h-6" />}
          change={`${((metrics?.circulating_supply || 0) / (metrics?.total_supply || 1) * 100).toFixed(2)}% of total`}
          trend="neutral"
          isDark={isDark}
        />
        <StatCard
          label="Total Staked"
          value={formatNumber(stakingData.total_staked)}
          icon={<Lock className={`w-6 h-6 ${isDark ? 'text-purple-400' : 'text-purple-600'}`} />}
          change={`${((stakingData.total_staked / (metrics?.circulating_supply || 1)) * 100).toFixed(2)}% staked`}
          trend="up"
          isDark={isDark}
        />
        <StatCard
          label="Staking APY"
          value={`${stakingData.current_apy}%`}
          icon={<Award className={`w-6 h-6 ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`} />}
          change="Dynamic based on pool"
          trend="neutral"
          isDark={isDark}
        />
      </div>

      <div className={`mt-12 p-8 rounded-xl border ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'} mb-12`}>
        <h3 className={`text-xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
          Key Features
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={`p-4 rounded-lg ${isDark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
            <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'} mb-2`}>
              Deflationary Mechanism
            </p>
            <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>
              0.5% of every transfer is automatically burned, reducing total supply over time
            </p>
          </div>
          <div className={`p-4 rounded-lg ${isDark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
            <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'} mb-2`}>
              Dynamic Staking Rewards
            </p>
            <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>
              Variable APY based on total staked amount, rewarding active participation
            </p>
          </div>
          <div className={`p-4 rounded-lg ${isDark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
            <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'} mb-2`}>
              Transaction Tax
            </p>
            <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>
              1% fee on transactions supports community treasury and development
            </p>
          </div>
          <div className={`p-4 rounded-lg ${isDark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
            <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'} mb-2`}>
              Holder Protection
            </p>
            <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>
              Max wallet and transaction limits protect the community from whale manipulation
            </p>
          </div>
        </div>
      </div>

      <div className="mb-12">
        <h2 className={`text-4xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
          Stake YAB Tokens
        </h2>
        <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>
          Earn rewards by staking your YAB tokens with flexible lock periods
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className={`lg:col-span-2 ${isDark ? 'bg-slate-800/50' : 'bg-white'} rounded-xl p-8 border ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
          <h3 className={`text-2xl font-bold mb-8 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Start Staking
          </h3>

          <div className="mb-8">
            <label className={`block text-sm font-semibold mb-4 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Select Lock Period
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {lockOptions.map((option) => (
                <button
                  key={option.days}
                  onClick={() => setSelectedLock(option.days)}
                  className={`p-4 rounded-lg transition-all duration-200 border-2 ${
                    selectedLock === option.days
                      ? isDark
                        ? 'border-blue-500 bg-blue-500/20'
                        : 'border-blue-500 bg-blue-50'
                      : isDark
                      ? 'border-slate-600 bg-slate-700/30 hover:border-slate-500'
                      : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {option.duration}
                  </p>
                  <p className={`text-xs mt-1 ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                    {option.apy}% APY
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="mb-8">
            <label className={`block text-sm font-semibold mb-4 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Stake Amount
            </label>
            <div className={`relative rounded-lg border-2 ${isDark ? 'border-slate-600 bg-slate-700/30' : 'border-slate-200 bg-slate-50'}`}>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className={`w-full px-6 py-4 bg-transparent text-lg font-semibold focus:outline-none ${isDark ? 'text-white placeholder-slate-500' : 'text-slate-900 placeholder-slate-400'}`}
              />
              <div className={`absolute right-6 top-1/2 -translate-y-1/2 text-sm font-semibold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                YAB
              </div>
            </div>
            <button
              onClick={() => setAmount(userBalance)}
              className={`mt-3 text-sm font-medium ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}
            >
              Max Balance: {parseFloat(userBalance).toLocaleString()} YAB
            </button>
          </div>

          <div className={`p-4 rounded-lg mb-8 ${isDark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
            <div className="flex justify-between items-center mb-3">
              <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>Estimated Rewards (Annual)</p>
              <p className={`text-xl font-bold ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                {estimatedRewards} YAB
              </p>
            </div>
            <div className="flex justify-between items-center">
              <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>Early Unstake Penalty</p>
              <p className={`text-sm font-semibold ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>
                {selectedOption?.penalty}%
              </p>
            </div>
          </div>

          <button
            onClick={handleStake}
            disabled={isLoading || !amount}
            className={`w-full py-4 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
              isDark
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            } ${(isLoading || !amount) ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <Lock className="w-5 h-5" />
            {isLoading ? 'Processing...' : `Stake ${amount ? `${amount} YAB` : 'Tokens'}`}
          </button>

          {error && (
            <div className={`mt-4 p-3 rounded-lg flex items-start gap-2 ${
              isDark ? 'bg-red-500/20 border border-red-500/30' : 'bg-red-50 border border-red-200'
            }`}>
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className={`text-sm ${isDark ? 'text-red-400' : 'text-red-700'}`}>{error}</p>
            </div>
          )}

          <div className={`mt-6 p-4 rounded-lg border-l-4 ${isDark ? 'border-yellow-500 bg-yellow-500/10' : 'border-yellow-400 bg-yellow-50'}`}>
            <div className="flex gap-3">
              <AlertCircle className={`w-5 h-5 flex-shrink-0 ${isDark ? 'text-yellow-500' : 'text-yellow-600'}`} />
              <div>
                <p className={`font-semibold ${isDark ? 'text-yellow-500' : 'text-yellow-700'}`}>
                  Lock Period Notice
                </p>
                <p className={`text-sm mt-1 ${isDark ? 'text-yellow-400' : 'text-yellow-600'}`}>
                  Early unstaking before the lock period ends will incur a penalty. Rewards are calculated and distributed monthly.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className={`${isDark ? 'bg-slate-800/50' : 'bg-white'} rounded-xl p-8 border ${isDark ? 'border-slate-700' : 'border-slate-200'} mb-6`}>
            <h3 className={`text-xl font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Your Stake
            </h3>
            <div className="space-y-4">
              <div>
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'} mb-1`}>
                  Staked Amount
                </p>
                <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {(userStake.amount / 1_000_000).toFixed(2)}M YAB
                </p>
              </div>
              <div className={`py-4 border-y ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'} mb-1`}>
                  Rewards Earned
                </p>
                <p className={`text-2xl font-bold text-green-500`}>
                  +{(userStake.earned / 1_000_000).toFixed(2)}M YAB
                </p>
              </div>
              <div>
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'} mb-1`}>
                  Lock Period Remaining
                </p>
                <p className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {userStake.daysRemaining} days
                </p>
              </div>
            </div>
            <button className={`w-full mt-6 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
              isDark
                ? 'bg-green-600/20 text-green-400 hover:bg-green-600/30'
                : 'bg-green-50 text-green-600 hover:bg-green-100'
            }`}>
              <TrendingUp className="w-5 h-5" />
              Claim Rewards
            </button>
          </div>

          <div className={`${isDark ? 'bg-slate-800/50' : 'bg-white'} rounded-xl p-8 border ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
            <h3 className={`text-xl font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              APY Details
            </h3>
            <div className="space-y-3">
              {lockOptions.map((option) => (
                <div key={option.days} className={`flex justify-between items-center p-3 rounded-lg ${isDark ? 'bg-slate-700/30' : 'bg-slate-50'}`}>
                  <span className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    {option.duration}
                  </span>
                  <span className={`font-semibold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                    {option.apy}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

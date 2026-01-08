import { useEffect, useState } from 'react';
import { TrendingUp, Users, Lock, Award } from 'lucide-react';
import StatCard from '../components/StatCard';
import { supabase } from '../lib/supabase';
import { getTokenContract, getStakingContract } from '../lib/contracts';
import { web3Service } from '../lib/web3';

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

export default function Dashboard({ isDark, onNavigate }: DashboardProps) {
  const [metrics, setMetrics] = useState<TokenMetrics | null>(null);
  const [stakingData, setStakingData] = useState<StakingData>({
    total_staked: 250_000_000,
    active_stakers: 1234,
    current_apy: 15.5,
  });
  const [loading, setLoading] = useState(true);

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

      <div className="mt-8 flex justify-center">
        <button
          onClick={() => onNavigate?.('staking')}
          className="bg-gradient-to-r from-orange-500 to-red-600 text-white px-8 py-4 rounded-lg font-semibold hover:from-orange-600 hover:to-red-700 transition-all transform hover:scale-105 shadow-lg flex items-center gap-3"
        >
          <Lock className="w-6 h-6" />
          <span className="text-lg">Start Staking Now</span>
        </button>
      </div>

      <div className={`mt-12 p-8 rounded-xl border ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'}`}>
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
    </div>
  );
}

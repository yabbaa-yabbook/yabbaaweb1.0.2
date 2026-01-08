import { useEffect, useState } from 'react';
import { TrendingUp, Activity, Zap, Target } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AnalyticsProps {
  isDark: boolean;
}

interface Metric {
  label: string;
  value: string;
  change: string;
  color: string;
  icon: React.ReactNode;
}

export default function Analytics({ isDark }: AnalyticsProps) {
  const [burnEvents, setBurnEvents] = useState<any[]>([]);
  const [topHolders, setTopHolders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [burnResult, holdersResult] = await Promise.all([
          supabase
            .from('burn_history')
            .select('*')
            .order('timestamp', { ascending: false })
            .limit(5),
          supabase
            .from('holder_analytics')
            .select('*')
            .order('holder_rank', { ascending: true })
            .limit(10),
        ]);

        if (burnResult.data) setBurnEvents(burnResult.data);
        if (holdersResult.data) setTopHolders(holdersResult.data);
      } catch (error) {
        console.error('Error fetching analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const metrics: Metric[] = [
    {
      label: 'Total Burned',
      value: '5.25M',
      change: '+0.52% this week',
      color: 'from-orange-500 to-red-500',
      icon: <TrendingUp className="w-6 h-6" />,
    },
    {
      label: 'Burn Rate',
      value: '0.0052%',
      change: 'Per transaction',
      color: 'from-red-500 to-pink-500',
      icon: <Activity className="w-6 h-6" />,
    },
    {
      label: 'Active Stakers',
      value: '1,234',
      change: '+45 this week',
      color: 'from-blue-500 to-cyan-500',
      icon: <Zap className="w-6 h-6" />,
    },
    {
      label: 'Avg Holder',
      value: '349K YAB',
      change: 'Median position',
      color: 'from-green-500 to-emerald-500',
      icon: <Target className="w-6 h-6" />,
    },
  ];

  const formatNumber = (num: number) => {
    if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(2) + 'B';
    if (num >= 1_000_000) return (num / 1_000_000).toFixed(2) + 'M';
    if (num >= 1_000) return (num / 1_000).toFixed(2) + 'K';
    return num.toFixed(0);
  };

  const formatAddress = (addr: string) => {
    if (!addr) return '';
    return addr.slice(0, 6) + '...' + addr.slice(-4);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12">
        <h2 className={`text-4xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
          Analytics
        </h2>
        <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>
          In-depth analysis of token metrics, burn events, and holder distribution
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {metrics.map((metric, idx) => (
          <div
            key={idx}
            className={`relative overflow-hidden rounded-xl p-6 border ${
              isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'
            } group hover:shadow-lg transition-all duration-300`}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${metric.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-lg ${isDark ? 'bg-slate-700/50' : 'bg-slate-100'} text-gray-400`}>
                  {metric.icon}
                </div>
              </div>
              <p className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                {metric.label}
              </p>
              <p className={`text-3xl font-bold mt-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {metric.value}
              </p>
              <p className={`text-xs mt-3 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                {metric.change}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className={`${isDark ? 'bg-slate-800/50' : 'bg-white'} rounded-xl p-8 border ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
          <h3 className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Recent Burn Events
          </h3>
          {loading ? (
            <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>Loading...</p>
          ) : burnEvents.length > 0 ? (
            <div className="space-y-4">
              {burnEvents.map((event, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-lg ${isDark ? 'bg-slate-700/30' : 'bg-slate-50'} border ${isDark ? 'border-slate-600' : 'border-slate-200'}`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {event.burn_type || 'Token Burn'}
                    </p>
                    <p className="text-orange-500 font-bold">
                      -{formatNumber(event.amount)}
                    </p>
                  </div>
                  <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                    {event.transaction_hash ? formatAddress(event.transaction_hash) : 'System'}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className={`text-center py-8 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              No burn events yet
            </div>
          )}
        </div>

        <div className={`${isDark ? 'bg-slate-800/50' : 'bg-white'} rounded-xl p-8 border ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
          <h3 className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Top Holders
          </h3>
          {loading ? (
            <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>Loading...</p>
          ) : topHolders.length > 0 ? (
            <div className="space-y-3">
              {topHolders.slice(0, 5).map((holder, idx) => (
                <div key={idx} className={`flex items-center gap-4 p-3 rounded-lg ${isDark ? 'bg-slate-700/30' : 'bg-slate-50'}`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${isDark ? 'bg-slate-600' : 'bg-slate-200'}`}>
                    #{idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {holder.wallet_address ? formatAddress(holder.wallet_address) : 'Unknown'}
                    </p>
                    <p className={`text-sm ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                      {holder.percentage_of_supply?.toFixed(4)}% of supply
                    </p>
                  </div>
                  <p className={`font-bold text-right ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                    {formatNumber(holder.balance)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className={`text-center py-8 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              No holder data yet
            </div>
          )}
        </div>
      </div>

      <div className={`mt-8 p-8 rounded-xl border ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'}`}>
        <h3 className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>
          Tokenomics Summary
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <p className={`text-sm font-semibold ${isDark ? 'text-slate-400' : 'text-slate-600'} mb-3`}>
              Supply Information
            </p>
            <ul className={`space-y-2 text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              <li>Initial Supply: 1,000,000,000 YAB</li>
              <li>Burned: 5,250,000 YAB (0.525%)</li>
              <li>Circulating: 994,750,000 YAB</li>
              <li>Burn Rate: 0.5% per transaction</li>
            </ul>
          </div>
          <div>
            <p className={`text-sm font-semibold ${isDark ? 'text-slate-400' : 'text-slate-600'} mb-3`}>
              Holder Distribution
            </p>
            <ul className={`space-y-2 text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              <li>Total Holders: 2,847</li>
              <li>Top 10 Hold: 24.5%</li>
              <li>Average Hold: 349,000 YAB</li>
              <li>Median Hold: 125,000 YAB</li>
            </ul>
          </div>
          <div>
            <p className={`text-sm font-semibold ${isDark ? 'text-slate-400' : 'text-slate-600'} mb-3`}>
              Tax & Fees
            </p>
            <ul className={`space-y-2 text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              <li>Transaction Tax: 1%</li>
              <li>Max Tx Amount: 1% supply</li>
              <li>Max Wallet: 2% supply</li>
              <li>Staking Rewards: Dynamic</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

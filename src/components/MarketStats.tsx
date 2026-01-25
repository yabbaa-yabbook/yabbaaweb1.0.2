import { TrendingUp, Activity, DollarSign } from 'lucide-react';
import { CryptoPrice } from '../lib/types';

interface MarketStatsProps {
  crypto: CryptoPrice;
}

export default function MarketStats({ crypto }: MarketStatsProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    }).format(price);
  };

  const formatLargeNumber = (num: number) => {
    if (num >= 1e9) {
      return `$${(num / 1e9).toFixed(2)}B`;
    } else if (num >= 1e6) {
      return `$${(num / 1e6).toFixed(2)}M`;
    }
    return formatPrice(num);
  };

  const high24h = crypto.current_price * (1 + Math.abs(crypto.price_change_percentage_24h ?? 0) / 100);
  const low24h = crypto.current_price * (1 - Math.abs(crypto.price_change_percentage_24h ?? 0) / 100);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
        <div className="flex items-center gap-2 mb-2">
          <Activity className="w-4 h-4 text-blue-500" />
          <span className="text-xs text-slate-400">24h High</span>
        </div>
        <div className="text-lg font-bold text-white">
          {formatPrice(high24h)}
        </div>
      </div>

      <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
        <div className="flex items-center gap-2 mb-2">
          <Activity className="w-4 h-4 text-orange-500" />
          <span className="text-xs text-slate-400">24h Low</span>
        </div>
        <div className="text-lg font-bold text-white">
          {formatPrice(low24h)}
        </div>
      </div>

      <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
        <div className="flex items-center gap-2 mb-2">
          <DollarSign className="w-4 h-4 text-green-500" />
          <span className="text-xs text-slate-400">24h Volume</span>
        </div>
        <div className="text-lg font-bold text-white">
          {formatLargeNumber(crypto.total_volume)}
        </div>
      </div>

      <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="w-4 h-4 text-purple-500" />
          <span className="text-xs text-slate-400">Market Cap</span>
        </div>
        <div className="text-lg font-bold text-white">
          {formatLargeNumber(crypto.market_cap)}
        </div>
      </div>
    </div>
  );
}

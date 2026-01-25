import { TrendingUp, TrendingDown } from 'lucide-react';
import { CryptoPrice } from '../lib/types';

interface TopGainersLosersProps {
  cryptos: CryptoPrice[];
}

export default function TopGainersLosers({ cryptos }: TopGainersLosersProps) {
  const topGainers = [...cryptos]
    .sort((a, b) => (b.price_change_percentage_24h ?? 0) - (a.price_change_percentage_24h ?? 0))
    .slice(0, 5);

  const topLosers = [...cryptos]
    .sort((a, b) => (a.price_change_percentage_24h ?? 0) - (b.price_change_percentage_24h ?? 0))
    .slice(0, 5);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    }).format(price);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-700 bg-green-600/10">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-500" />
            <h3 className="text-sm font-semibold text-white">Top Gainers</h3>
          </div>
        </div>

        <div className="p-4 space-y-2">
          {topGainers.map((crypto, index) => (
            <div
              key={crypto.id}
              className="flex items-center justify-between p-3 bg-slate-900 rounded-lg hover:bg-slate-700/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-slate-500 w-6">#{index + 1}</span>
                <img src={crypto.image} alt={crypto.name} className="w-8 h-8 rounded-full" />
                <div>
                  <div className="font-medium text-white">{crypto.symbol.toUpperCase()}</div>
                  <div className="text-xs text-slate-400">{formatPrice(crypto.current_price)}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-green-500 font-bold">
                  +{(crypto.price_change_percentage_24h ?? 0).toFixed(2)}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-700 bg-red-600/10">
          <div className="flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-red-500" />
            <h3 className="text-sm font-semibold text-white">Top Losers</h3>
          </div>
        </div>

        <div className="p-4 space-y-2">
          {topLosers.map((crypto, index) => (
            <div
              key={crypto.id}
              className="flex items-center justify-between p-3 bg-slate-900 rounded-lg hover:bg-slate-700/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-slate-500 w-6">#{index + 1}</span>
                <img src={crypto.image} alt={crypto.name} className="w-8 h-8 rounded-full" />
                <div>
                  <div className="font-medium text-white">{crypto.symbol.toUpperCase()}</div>
                  <div className="text-xs text-slate-400">{formatPrice(crypto.current_price)}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-red-500 font-bold">
                  {(crypto.price_change_percentage_24h ?? 0).toFixed(2)}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

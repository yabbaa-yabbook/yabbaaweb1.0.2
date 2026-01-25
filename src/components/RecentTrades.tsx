import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface RecentTradesProps {
  symbol: string;
  currentPrice: number;
}

interface Trade {
  id: number;
  price: number;
  amount: number;
  time: string;
  type: 'buy' | 'sell';
}

export default function RecentTrades({ currentPrice }: RecentTradesProps) {
  const [trades, setTrades] = useState<Trade[]>([]);

  useEffect(() => {
    generateTrades();
    const interval = setInterval(generateTrades, 2000);
    return () => clearInterval(interval);
  }, [currentPrice]);

  const generateTrades = () => {
    const newTrade: Trade = {
      id: Date.now(),
      price: currentPrice * (0.998 + Math.random() * 0.004),
      amount: Math.random() * 5 + 0.1,
      time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      type: Math.random() > 0.5 ? 'buy' : 'sell',
    };

    setTrades(prev => [newTrade, ...prev.slice(0, 29)]);
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const formatAmount = (amount: number) => {
    return amount.toFixed(4);
  };

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-700">
        <h3 className="text-sm font-semibold text-white">Recent Trades</h3>
      </div>

      <div className="p-4">
        <div className="grid grid-cols-3 gap-4 mb-2 text-xs text-slate-400 font-medium">
          <div className="text-left">Price (USD)</div>
          <div className="text-right">Amount</div>
          <div className="text-right">Time</div>
        </div>

        <div className="space-y-px max-h-[400px] overflow-y-auto custom-scrollbar">
          {trades.map((trade) => (
            <div
              key={trade.id}
              className="grid grid-cols-3 gap-4 py-1.5 text-xs hover:bg-slate-700/50 transition-colors rounded"
            >
              <div className={`font-medium flex items-center gap-1 ${
                trade.type === 'buy' ? 'text-green-500' : 'text-red-500'
              }`}>
                {trade.type === 'buy' ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {formatPrice(trade.price)}
              </div>
              <div className="text-slate-300 text-right">{formatAmount(trade.amount)}</div>
              <div className="text-slate-400 text-right">{trade.time}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

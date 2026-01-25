import { useEffect, useState } from 'react';

interface OrderBookProps {
  symbol: string;
  currentPrice: number;
}

interface OrderBookEntry {
  price: number;
  amount: number;
  total: number;
}

export default function OrderBook({ symbol, currentPrice }: OrderBookProps) {
  const [bids, setBids] = useState<OrderBookEntry[]>([]);
  const [asks, setAsks] = useState<OrderBookEntry[]>([]);

  useEffect(() => {
    generateOrderBook();
    const interval = setInterval(generateOrderBook, 3000);
    return () => clearInterval(interval);
  }, [currentPrice]);

  const generateOrderBook = () => {
    const newBids: OrderBookEntry[] = [];
    const newAsks: OrderBookEntry[] = [];

    let totalBid = 0;
    let totalAsk = 0;

    for (let i = 0; i < 15; i++) {
      const bidPrice = currentPrice * (1 - (i + 1) * 0.0005);
      const bidAmount = Math.random() * 10 + 1;
      totalBid += bidAmount;
      newBids.push({
        price: bidPrice,
        amount: bidAmount,
        total: totalBid,
      });

      const askPrice = currentPrice * (1 + (i + 1) * 0.0005);
      const askAmount = Math.random() * 10 + 1;
      totalAsk += askAmount;
      newAsks.push({
        price: askPrice,
        amount: askAmount,
        total: totalAsk,
      });
    }

    setBids(newBids);
    setAsks(newAsks.reverse());
  };

  const maxTotal = Math.max(
    ...bids.map(b => b.total),
    ...asks.map(a => a.total)
  );

  const formatPrice = (price: number) => {
    return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const formatAmount = (amount: number) => {
    return amount.toFixed(4);
  };

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-700">
        <h3 className="text-sm font-semibold text-white">Order Book</h3>
      </div>

      <div className="p-4">
        <div className="grid grid-cols-3 gap-4 mb-2 text-xs text-slate-400 font-medium">
          <div className="text-left">Price (USD)</div>
          <div className="text-right">Amount ({symbol.toUpperCase()})</div>
          <div className="text-right">Total</div>
        </div>

        <div className="space-y-px mb-3">
          {asks.map((ask, i) => (
            <div key={`ask-${i}`} className="relative grid grid-cols-3 gap-4 py-1 text-xs">
              <div
                className="absolute inset-0 bg-red-500/10"
                style={{ width: `${(ask.total / maxTotal) * 100}%`, right: 0, left: 'auto' }}
              />
              <div className="text-red-500 font-medium relative z-10">{formatPrice(ask.price)}</div>
              <div className="text-slate-300 text-right relative z-10">{formatAmount(ask.amount)}</div>
              <div className="text-slate-400 text-right relative z-10">{formatAmount(ask.total)}</div>
            </div>
          ))}
        </div>

        <div className="py-3 px-4 bg-slate-900 rounded-lg mb-3 flex items-center justify-between">
          <div className="text-lg font-bold text-white">
            ${formatPrice(currentPrice)}
          </div>
          <div className="text-xs text-slate-400">Spread: 0.05%</div>
        </div>

        <div className="space-y-px">
          {bids.map((bid, i) => (
            <div key={`bid-${i}`} className="relative grid grid-cols-3 gap-4 py-1 text-xs">
              <div
                className="absolute inset-0 bg-green-500/10"
                style={{ width: `${(bid.total / maxTotal) * 100}%`, right: 0, left: 'auto' }}
              />
              <div className="text-green-500 font-medium relative z-10">{formatPrice(bid.price)}</div>
              <div className="text-slate-300 text-right relative z-10">{formatAmount(bid.amount)}</div>
              <div className="text-slate-400 text-right relative z-10">{formatAmount(bid.total)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

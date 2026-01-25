import { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface PriceChartProps {
  symbol: string;
  currentPrice: number;
  priceChange24h: number | null;
}

interface ChartDataPoint {
  time: string;
  price: number;
}

export default function PriceChart({ symbol, currentPrice, priceChange24h }: PriceChartProps) {
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [timeframe, setTimeframe] = useState<'1H' | '24H' | '7D' | '30D'>('24H');

  useEffect(() => {
    generateMockData();
  }, [currentPrice, timeframe]);

  const generateMockData = () => {
    const points = timeframe === '1H' ? 60 : timeframe === '24H' ? 24 : timeframe === '7D' ? 7 : 30;
    const safeChange = priceChange24h ?? 0;
    const volatility = Math.abs(safeChange) / 100;

    const data: ChartDataPoint[] = [];
    let price = currentPrice * (1 - (safeChange / 100));

    for (let i = 0; i < points; i++) {
      const change = (Math.random() - 0.5) * price * volatility * 0.1;
      price += change;

      const timeLabel =
        timeframe === '1H' ? `${i}m` :
        timeframe === '24H' ? `${i}h` :
        timeframe === '7D' ? `D${i + 1}` :
        `D${i + 1}`;

      data.push({
        time: timeLabel,
        price: price,
      });
    }

    data[points - 1].price = currentPrice;
    setChartData(data);
  };

  const isPositive = (priceChange24h ?? 0) >= 0;

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-white mb-1">{symbol.toUpperCase()}/USD</h3>
          <div className="flex items-center gap-3">
            <span className="text-2xl font-bold text-white">
              ${currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
            </span>
            <span className={`text-sm font-medium ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
              {isPositive ? '+' : ''}{(priceChange24h ?? 0).toFixed(2)}%
            </span>
          </div>
        </div>

        <div className="flex gap-2">
          {(['1H', '24H', '7D', '30D'] as const).map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                timeframe === tf
                  ? 'bg-primary-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id={`gradient-${symbol}`} x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor={isPositive ? '#10b981' : '#ef4444'}
                stopOpacity={0.3}
              />
              <stop
                offset="95%"
                stopColor={isPositive ? '#10b981' : '#ef4444'}
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="time"
            stroke="#64748b"
            style={{ fontSize: '12px' }}
            tickLine={false}
          />
          <YAxis
            stroke="#64748b"
            style={{ fontSize: '12px' }}
            tickLine={false}
            domain={['auto', 'auto']}
            tickFormatter={(value) => `$${value.toFixed(2)}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
              color: '#fff',
            }}
            formatter={(value: number) => [
              `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}`,
              'Price'
            ]}
          />
          <Area
            type="monotone"
            dataKey="price"
            stroke={isPositive ? '#10b981' : '#ef4444'}
            strokeWidth={2}
            fill={`url(#gradient-${symbol})`}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

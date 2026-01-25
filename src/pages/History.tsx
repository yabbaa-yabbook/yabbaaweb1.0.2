import { useEffect, useState } from 'react';
import { History as HistoryIcon } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Trade {
  id: string;
  symbol: string;
  type: string;
  amount: number;
  price: number;
  total_value: number;
  profit_loss: number;
  created_at: string;
}

export default function History() {
  const { user } = useAuth();
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, [user]);

  const loadHistory = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('trade_history')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(100);

    setTrades(data || []);
    setLoading(false);
  };

  if (loading) {
    return <div className="text-white">Yükleniyor...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <HistoryIcon className="w-8 h-8 text-primary-500" />
        <h1 className="text-3xl font-bold text-white">İşlem Geçmişi</h1>
      </div>

      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        {trades.length === 0 ? (
          <div className="p-8 text-center">
            <HistoryIcon className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">Henüz işlem geçmişiniz yok.</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-900">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Tarih</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Kripto</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Tür</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">Miktar</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">Fiyat</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">Toplam</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">Kar/Zarar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {trades.map((trade) => (
                <tr key={trade.id} className="hover:bg-slate-700/50 transition-colors">
                  <td className="px-6 py-4 text-slate-300">
                    {new Date(trade.created_at).toLocaleDateString('tr-TR')}
                  </td>
                  <td className="px-6 py-4 text-white font-semibold">
                    {trade.symbol.toUpperCase()}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        trade.type === 'buy'
                          ? 'bg-green-900/50 text-green-400'
                          : 'bg-red-900/50 text-red-400'
                      }`}
                    >
                      {trade.type === 'buy' ? 'ALIŞ' : 'SATIŞ'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-slate-300">
                    {trade.amount.toFixed(4)}
                  </td>
                  <td className="px-6 py-4 text-right text-slate-300">
                    ${trade.price.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-right text-white font-semibold">
                    ${trade.total_value.toFixed(2)}
                  </td>
                  <td
                    className={`px-6 py-4 text-right font-semibold ${
                      trade.profit_loss >= 0 ? 'text-green-500' : 'text-red-500'
                    }`}
                  >
                    ${trade.profit_loss.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface LeaderboardEntry {
  id: string;
  user_id: string;
  total_profit_loss: number;
  total_trades: number;
  win_rate: number;
  profiles: {
    username: string;
  };
}

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const loadLeaderboard = async () => {
    const { data } = await supabase
      .from('leaderboard')
      .select('*, profiles(username)')
      .order('total_profit_loss', { ascending: false })
      .limit(50);

    setLeaderboard(data || []);
    setLoading(false);
  };

  if (loading) {
    return <div className="text-white">Yükleniyor...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Trophy className="w-8 h-8 text-yellow-500" />
        <h1 className="text-3xl font-bold text-white">Lider Tablosu</h1>
      </div>

      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-900">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Sıra</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Kullanıcı</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">Kar/Zarar</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">İşlemler</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">Kazanma Oranı</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {leaderboard.map((entry, index) => (
              <tr key={entry.id} className="hover:bg-slate-700/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    {index === 0 && <Trophy className="w-5 h-5 text-yellow-500" />}
                    {index === 1 && <Trophy className="w-5 h-5 text-gray-400" />}
                    {index === 2 && <Trophy className="w-5 h-5 text-orange-600" />}
                    <span className="text-white font-semibold">{index + 1}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-white">{entry.profiles.username}</td>
                <td className={`px-6 py-4 text-right font-semibold ${
                  entry.total_profit_loss >= 0 ? 'text-green-500' : 'text-red-500'
                }`}>
                  ${entry.total_profit_loss.toFixed(2)}
                </td>
                <td className="px-6 py-4 text-right text-slate-300">{entry.total_trades}</td>
                <td className="px-6 py-4 text-right text-slate-300">{entry.win_rate.toFixed(1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import { PieChart, TrendingUp, Lock, Users, Rocket, Award, Shield } from 'lucide-react';

interface TokenomicsProps {
  isDark: boolean;
}

export default function Tokenomics({ isDark }: TokenomicsProps) {
  const distribution = [
    { label: 'Presale', percent: 30, color: 'from-orange-500 to-red-500', icon: TrendingUp },
    { label: 'Likidite Havuzu', percent: 25, color: 'from-blue-500 to-cyan-500', icon: PieChart },
    { label: 'Staking Ödülleri', percent: 20, color: 'from-green-500 to-emerald-500', icon: Award },
    { label: 'Ekosistem Gelişimi', percent: 15, color: 'from-purple-500 to-pink-500', icon: Rocket },
    { label: 'Takım & Danışmanlar', percent: 7, color: 'from-yellow-500 to-orange-500', icon: Users },
    { label: 'Marketing', percent: 3, color: 'from-indigo-500 to-purple-500', icon: Users }
  ];

  const features = [
    {
      icon: Shield,
      title: 'Güvenli & Şeffaf',
      description: 'Smart contract denetimlerinden geçmiş, açık kaynak kodlu'
    },
    {
      icon: Lock,
      title: 'Token Kilitleme',
      description: 'Takım tokenları 2 yıl süreyle kilitli'
    },
    {
      icon: Award,
      title: 'Yüksek Staking APY',
      description: '%120\'ye varan yıllık staking ödülleri'
    },
    {
      icon: TrendingUp,
      title: 'Deflationist Sistem',
      description: 'Her işlemden %2 yakılma ile azalan arz'
    }
  ];

  const vestingSchedule = [
    { month: 'Presale', team: 0, ecosystem: 30, liquidity: 25 },
    { month: '3 Ay', team: 0, ecosystem: 40, liquidity: 25 },
    { month: '6 Ay', team: 10, ecosystem: 50, liquidity: 25 },
    { month: '12 Ay', team: 30, ecosystem: 70, liquidity: 25 },
    { month: '18 Ay', team: 60, ecosystem: 90, liquidity: 25 },
    { month: '24 Ay', team: 100, ecosystem: 100, liquidity: 25 }
  ];

  return (
    <div className={`min-h-screen pt-20 px-4 transition-colors duration-300 ${
      isDark ? 'bg-slate-900' : 'bg-gradient-to-br from-orange-50 via-white to-red-50'
    }`}>
      <div className="max-w-7xl mx-auto py-12">
        <div className="text-center mb-12">
          <h1 className={`text-5xl md:text-6xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            <span className="bg-gradient-to-r from-orange-500 via-red-500 to-orange-600 bg-clip-text text-transparent">
              Tokenomics
            </span>
          </h1>
          <p className={`text-xl ${isDark ? 'text-slate-300' : 'text-slate-600'} max-w-2xl mx-auto`}>
            YAB Token dağılımı ve ekonomik modeli
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          <div className={`p-8 rounded-3xl ${
            isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200'
          } shadow-2xl`}>
            <h2 className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Token Dağılımı
            </h2>
            <div className="space-y-4">
              {distribution.map((item, i) => {
                const Icon = item.icon;
                return (
                  <div key={i} className="group">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${item.color} flex items-center justify-center transform group-hover:scale-110 transition-transform`}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <span className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          {item.label}
                        </span>
                      </div>
                      <span className={`text-xl font-bold bg-gradient-to-r ${item.color} bg-clip-text text-transparent`}>
                        {item.percent}%
                      </span>
                    </div>
                    <div className="relative h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`absolute h-full bg-gradient-to-r ${item.color} transition-all duration-1000 rounded-full`}
                        style={{ width: `${item.percent}%` }}
                      >
                        <div className="absolute inset-0 bg-white/30 animate-pulse"></div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className={`mt-8 p-6 rounded-2xl ${
              isDark ? 'bg-slate-700/50' : 'bg-gradient-to-br from-orange-50 to-red-50'
            }`}>
              <h3 className={`font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Token Bilgileri
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>Toplam Arz:</span>
                  <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    1.000.000.000 YAB
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>Network:</span>
                  <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    Polygon
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>Token Standardı:</span>
                  <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    ERC-20
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>Başlangıç Fiyatı:</span>
                  <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    $0.0001
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className={`p-8 rounded-3xl ${
              isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200'
            } shadow-2xl relative overflow-hidden`}>
              <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-orange-500/10 to-red-500/10 rounded-full blur-3xl"></div>
              <h2 className={`text-2xl font-bold mb-6 relative ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Temel Özellikler
              </h2>
              <div className="space-y-4 relative">
                {features.map((feature, i) => {
                  const Icon = feature.icon;
                  return (
                    <div
                      key={i}
                      className={`p-4 rounded-xl transition-all hover:scale-105 ${
                        isDark ? 'bg-slate-700/50' : 'bg-gradient-to-br from-slate-50 to-slate-100'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center flex-shrink-0">
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className={`font-bold mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            {feature.title}
                          </h3>
                          <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                            {feature.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className={`p-8 rounded-3xl ${
              isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200'
            } shadow-2xl`}>
              <h2 className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                İşlem Vergilendirme
              </h2>
              <div className="space-y-4">
                <div className={`p-4 rounded-xl ${
                  isDark ? 'bg-slate-700/50' : 'bg-gradient-to-br from-green-50 to-emerald-50'
                }`}>
                  <div className="flex justify-between items-center mb-2">
                    <span className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      Alış Vergisi
                    </span>
                    <span className="text-2xl font-bold text-green-500">2%</span>
                  </div>
                  <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    %1 Likidite + %1 Marketing
                  </p>
                </div>

                <div className={`p-4 rounded-xl ${
                  isDark ? 'bg-slate-700/50' : 'bg-gradient-to-br from-blue-50 to-cyan-50'
                }`}>
                  <div className="flex justify-between items-center mb-2">
                    <span className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      Satış Vergisi
                    </span>
                    <span className="text-2xl font-bold text-blue-500">3%</span>
                  </div>
                  <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    %1 Likidite + %1 Marketing + %1 Yakma
                  </p>
                </div>

                <div className={`p-4 rounded-xl ${
                  isDark ? 'bg-slate-700/50' : 'bg-gradient-to-br from-orange-50 to-red-50'
                }`}>
                  <div className="flex justify-between items-center mb-2">
                    <span className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      Staking Transfer
                    </span>
                    <span className="text-2xl font-bold text-orange-500">0%</span>
                  </div>
                  <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    Staking işlemlerinde vergi yok
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={`p-8 rounded-3xl mb-12 ${
          isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200'
        } shadow-2xl`}>
          <h2 className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Vesting Programı
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={isDark ? 'border-b border-slate-700' : 'border-b border-slate-200'}>
                  <th className={`text-left py-3 px-4 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    Zaman
                  </th>
                  <th className={`text-left py-3 px-4 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    Takım
                  </th>
                  <th className={`text-left py-3 px-4 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    Ekosistem
                  </th>
                  <th className={`text-left py-3 px-4 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    Likidite
                  </th>
                </tr>
              </thead>
              <tbody>
                {vestingSchedule.map((row, i) => (
                  <tr
                    key={i}
                    className={`transition-colors ${
                      isDark ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50'
                    } ${i !== vestingSchedule.length - 1 ? (isDark ? 'border-b border-slate-700' : 'border-b border-slate-200') : ''}`}
                  >
                    <td className={`py-3 px-4 font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {row.month}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-yellow-500 to-orange-500 transition-all duration-1000"
                            style={{ width: `${row.team}%` }}
                          ></div>
                        </div>
                        <span className={`text-sm font-semibold min-w-[3rem] ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          {row.team}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-1000"
                            style={{ width: `${row.ecosystem}%` }}
                          ></div>
                        </div>
                        <span className={`text-sm font-semibold min-w-[3rem] ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          {row.ecosystem}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 transition-all duration-1000"
                            style={{ width: `${row.liquidity}%` }}
                          ></div>
                        </div>
                        <span className={`text-sm font-semibold min-w-[3rem] ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          {row.liquidity}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

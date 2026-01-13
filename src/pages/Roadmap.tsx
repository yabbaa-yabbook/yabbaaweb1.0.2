import { CheckCircle, Circle, Clock, Rocket, Users, Globe, Zap, Trophy } from 'lucide-react';

interface RoadmapProps {
  isDark: boolean;
}

export default function Roadmap({ isDark }: RoadmapProps) {
  const phases = [
    {
      phase: 'Q1 2026',
      status: 'completed',
      icon: Rocket,
      title: 'Platform Lansmanı',
      items: [
        { text: 'Smart Contract geliştirme ve denetim', done: true },
        { text: 'Website ve dApp lansmanı', done: true },
        { text: 'Whitepaper yayını', done: true },
        { text: 'Sosyal medya kampanyası', done: true },
        { text: 'İlk topluluk oluşumu', done: true }
      ],
      color: 'from-green-500 to-emerald-500'
    },
    {
      phase: 'Q2 2026',
      status: 'active',
      icon: Users,
      title: 'Presale & Topluluk',
      items: [
        { text: 'Token presale başlangıcı', done: true },
        { text: 'Staking platformu lansmanı', done: true },
        { text: 'İlk 10,000 kullanıcı hedefi', done: false },
        { text: 'İşbirliği anlaşmaları', done: false },
        { text: 'Influencer kampanyaları', done: false }
      ],
      color: 'from-orange-500 to-red-500'
    },
    {
      phase: 'Q3 2026',
      status: 'upcoming',
      icon: Globe,
      title: 'Borsa Listelemeleri',
      items: [
        { text: 'DEX listeleme (Uniswap, PancakeSwap)', done: false },
        { text: 'İlk CEX listeleme', done: false },
        { text: 'CoinGecko ve CoinMarketCap listeleme', done: false },
        { text: 'Merchant entegrasyonları', done: false },
        { text: 'Mobil uygulama beta', done: false }
      ],
      color: 'from-blue-500 to-cyan-500'
    },
    {
      phase: 'Q4 2026',
      status: 'upcoming',
      icon: Zap,
      title: 'Ekosistem Genişletme',
      items: [
        { text: 'NFT marketplace lansmanı', done: false },
        { text: 'Governance sistemi aktifleşmesi', done: false },
        { text: 'Çoklu chain desteği', done: false },
        { text: '100+ merchant partneri', done: false },
        { text: 'Uluslararası pazarlara giriş', done: false }
      ],
      color: 'from-purple-500 to-pink-500'
    },
    {
      phase: '2027',
      status: 'future',
      icon: Trophy,
      title: 'Küresel Genişleme',
      items: [
        { text: 'Major CEX listelemeleri', done: false },
        { text: 'Fiziksel ödeme kartı lansmanı', done: false },
        { text: 'DeFi ürünleri (lending, borrowing)', done: false },
        { text: '1M+ aktif kullanıcı hedefi', done: false },
        { text: 'Metaverse entegrasyonları', done: false }
      ],
      color: 'from-yellow-500 to-orange-500'
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-6 h-6 text-green-500" />;
      case 'active':
        return <Clock className="w-6 h-6 text-orange-500 animate-pulse" />;
      default:
        return <Circle className="w-6 h-6 text-slate-400" />;
    }
  };

  const milestones = [
    { value: '10K+', label: 'Topluluk Üyeleri', reached: true },
    { value: '50K+', label: 'Hedef Kullanıcı', reached: false },
    { value: '100+', label: 'Merchant Partner', reached: false },
    { value: '$10M+', label: 'Hedef Market Cap', reached: false }
  ];

  return (
    <div className={`min-h-screen pt-20 px-4 transition-colors duration-300 ${
      isDark ? 'bg-slate-900' : 'bg-gradient-to-br from-orange-50 via-white to-red-50'
    }`}>
      <div className="max-w-7xl mx-auto py-12">
        <div className="text-center mb-12">
          <h1 className={`text-5xl md:text-6xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            <span className="bg-gradient-to-r from-orange-500 via-red-500 to-orange-600 bg-clip-text text-transparent">
              Roadmap
            </span>
          </h1>
          <p className={`text-xl ${isDark ? 'text-slate-300' : 'text-slate-600'} max-w-2xl mx-auto`}>
            Yabbaa Token'ın geleceği için büyük planlarımız var
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-4 mb-16">
          {milestones.map((milestone, i) => (
            <div
              key={i}
              className={`p-6 rounded-2xl text-center transform hover:scale-105 transition-all ${
                milestone.reached
                  ? 'bg-gradient-to-br from-green-500 to-emerald-500 text-white'
                  : isDark
                  ? 'bg-slate-800 border border-slate-700'
                  : 'bg-white border border-slate-200'
              } shadow-lg hover:shadow-xl`}
            >
              {milestone.reached && (
                <CheckCircle className="w-6 h-6 mx-auto mb-2 text-white" />
              )}
              <div className={`text-3xl font-bold mb-2 ${
                milestone.reached
                  ? 'text-white'
                  : 'bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent'
              }`}>
                {milestone.value}
              </div>
              <div className={`text-sm ${
                milestone.reached
                  ? 'text-white/90'
                  : isDark
                  ? 'text-slate-400'
                  : 'text-slate-600'
              }`}>
                {milestone.label}
              </div>
            </div>
          ))}
        </div>

        <div className="relative">
          <div className={`absolute left-8 top-0 bottom-0 w-1 ${
            isDark ? 'bg-slate-700' : 'bg-slate-200'
          }`}></div>

          <div className="space-y-12">
            {phases.map((phase, i) => {
              const Icon = phase.icon;
              return (
                <div key={i} className="relative pl-20">
                  <div className={`absolute left-0 w-16 h-16 rounded-2xl bg-gradient-to-r ${phase.color} flex items-center justify-center shadow-lg z-10`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>

                  <div className={`p-8 rounded-3xl transition-all hover:scale-[1.02] ${
                    phase.status === 'active'
                      ? 'ring-2 ring-orange-500 shadow-2xl shadow-orange-500/20'
                      : ''
                  } ${
                    isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200'
                  } shadow-xl`}>
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            {phase.phase}
                          </h3>
                          {getStatusIcon(phase.status)}
                        </div>
                        <h4 className={`text-lg font-semibold bg-gradient-to-r ${phase.color} bg-clip-text text-transparent`}>
                          {phase.title}
                        </h4>
                      </div>
                      {phase.status === 'active' && (
                        <div className="px-4 py-2 rounded-full bg-gradient-to-r from-orange-500 to-red-600 text-white text-sm font-semibold animate-pulse">
                          Aktif
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      {phase.items.map((item, j) => (
                        <div
                          key={j}
                          className={`flex items-start gap-3 p-3 rounded-lg transition-all ${
                            item.done
                              ? isDark
                                ? 'bg-green-500/10'
                                : 'bg-green-50'
                              : isDark
                              ? 'bg-slate-700/30'
                              : 'bg-slate-50'
                          }`}
                        >
                          {item.done ? (
                            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                          ) : (
                            <Circle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                              isDark ? 'text-slate-500' : 'text-slate-400'
                            }`} />
                          )}
                          <span className={`${
                            item.done
                              ? isDark
                                ? 'text-green-400'
                                : 'text-green-700'
                              : isDark
                              ? 'text-slate-300'
                              : 'text-slate-700'
                          }`}>
                            {item.text}
                          </span>
                        </div>
                      ))}
                    </div>

                    {phase.status === 'completed' && (
                      <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                        <div className="flex items-center gap-2 text-green-500">
                          <CheckCircle className="w-5 h-5" />
                          <span className="font-semibold">Tamamlandı</span>
                        </div>
                      </div>
                    )}

                    {phase.status === 'active' && (
                      <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                        <div className="flex items-center justify-between">
                          <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                            İlerleme
                          </span>
                          <span className="font-semibold text-orange-500">
                            {Math.round((phase.items.filter(i => i.done).length / phase.items.length) * 100)}%
                          </span>
                        </div>
                        <div className="mt-2 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-orange-500 to-red-600 transition-all duration-1000 rounded-full"
                            style={{
                              width: `${(phase.items.filter(i => i.done).length / phase.items.length) * 100}%`
                            }}
                          >
                            <div className="h-full bg-white/30 animate-pulse"></div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className={`mt-16 p-8 rounded-3xl text-center ${
          isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200'
        } shadow-2xl`}>
          <Rocket className="w-16 h-16 mx-auto mb-4 text-orange-500" />
          <h3 className={`text-2xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Gelecek Daha Parlak
          </h3>
          <p className={`text-lg ${isDark ? 'text-slate-300' : 'text-slate-600'} max-w-2xl mx-auto mb-6`}>
            Bu roadmap sürekli güncellenmekte ve topluluk geri bildirimlerine göre şekillenmektedir.
            Yabbaa Token ekosisteminin bir parçası olun ve geleceği birlikte inşa edelim!
          </p>
          <button className="px-8 py-4 rounded-xl font-semibold transition-all transform hover:scale-105 bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg hover:shadow-xl">
            Topluluğa Katıl
          </button>
        </div>
      </div>
    </div>
  );
}

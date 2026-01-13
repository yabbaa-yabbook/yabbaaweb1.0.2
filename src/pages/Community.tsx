import TeamSection from '../components/TeamSection';
import FAQ from '../components/FAQ';
import SocialMediaLinks from '../components/SocialMediaLinks';
import { Users, MessageCircle, Trophy, TrendingUp } from 'lucide-react';

interface CommunityProps {
  isDark: boolean;
}

export default function Community({ isDark }: CommunityProps) {
  const stats = [
    {
      icon: Users,
      value: '50K+',
      label: 'Topluluk Üyeleri',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: MessageCircle,
      value: '1K+',
      label: 'Günlük Mesaj',
      color: 'from-green-500 to-emerald-500'
    },
    {
      icon: Trophy,
      value: '100+',
      label: 'Aktif Katkıcılar',
      color: 'from-orange-500 to-red-500'
    },
    {
      icon: TrendingUp,
      value: '%250',
      label: 'Aylık Büyüme',
      color: 'from-purple-500 to-pink-500'
    }
  ];

  return (
    <div className={`min-h-screen pt-20 transition-colors duration-300 ${
      isDark ? 'bg-slate-900' : 'bg-gradient-to-br from-orange-50 via-white to-red-50'
    }`}>
      <div className="max-w-7xl mx-auto py-12 px-4">
        <div className="text-center mb-16">
          <h1 className={`text-5xl md:text-6xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            <span className="bg-gradient-to-r from-orange-500 via-red-500 to-orange-600 bg-clip-text text-transparent">
              Topluluk
            </span> & Ekibimiz
          </h1>
          <p className={`text-xl ${isDark ? 'text-slate-300' : 'text-slate-600'} max-w-2xl mx-auto`}>
            Güçlü topluluğumuz ve deneyimli ekibimizle birlikte geleceği inşa ediyoruz
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-20">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div
                key={i}
                className={`p-6 rounded-2xl text-center transform hover:scale-105 transition-all ${
                  isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200'
                } shadow-xl hover:shadow-2xl`}
              >
                <div className={`w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r ${stat.color} flex items-center justify-center`}>
                  <Icon className="w-8 h-8 text-white" />
                </div>
                <div className={`text-3xl font-bold mb-2 bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                  {stat.value}
                </div>
                <div className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  {stat.label}
                </div>
              </div>
            );
          })}
        </div>

        <div className={`rounded-3xl p-8 mb-20 ${
          isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200'
        } shadow-2xl`}>
          <h2 className={`text-3xl font-bold text-center mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Sosyal Medyada Bizi Takip Edin
          </h2>
          <p className={`text-center mb-8 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            Güncel haberler, duyurular ve topluluk etkinlikleri için bizi takip edin
          </p>
          <SocialMediaLinks isDark={isDark} size="md" showLabels />
        </div>
      </div>

      <TeamSection isDark={isDark} />
      <FAQ isDark={isDark} />

      <div className={`py-20 px-4 ${isDark ? 'bg-slate-800' : 'bg-gradient-to-br from-orange-50 to-red-50'}`}>
        <div className="max-w-4xl mx-auto text-center">
          <h2 className={`text-4xl font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Topluluğumuza Katılın
          </h2>
          <p className={`text-lg mb-8 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            Binlerce kullanıcının oluşturduğu canlı topluluğumuzun bir parçası olun.
            Sorularınızı sorun, deneyimlerinizi paylaşın ve projemizin geleceğini şekillendirin.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <a
              href="https://t.me/yabbaatoken"
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 rounded-xl font-semibold transition-all transform hover:scale-105 bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg hover:shadow-xl"
            >
              Telegram'a Katıl
            </a>
            <a
              href="https://discord.gg/yabbaatoken"
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 rounded-xl font-semibold transition-all transform hover:scale-105 bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg hover:shadow-xl"
            >
              Discord'a Katıl
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

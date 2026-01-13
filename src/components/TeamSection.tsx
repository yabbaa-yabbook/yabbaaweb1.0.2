import { Users, Linkedin, Twitter, Github } from 'lucide-react';

interface TeamSectionProps {
  isDark: boolean;
}

export default function TeamSection({ isDark }: TeamSectionProps) {
  const team = [
    {
      name: 'Ahmet Yılmaz',
      role: 'CEO & Founder',
      image: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=400',
      bio: 'Blockchain teknolojisi ve fintech alanında 10+ yıl deneyim',
      social: {
        linkedin: '#',
        twitter: '#'
      }
    },
    {
      name: 'Zeynep Demir',
      role: 'CTO',
      image: 'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?auto=compress&cs=tinysrgb&w=400',
      bio: 'Smart contract güvenliği uzmanı, eski Ethereum core developer',
      social: {
        linkedin: '#',
        github: '#'
      }
    },
    {
      name: 'Mehmet Kaya',
      role: 'Head of Marketing',
      image: 'https://images.pexels.com/photos/3785079/pexels-photo-3785079.jpeg?auto=compress&cs=tinysrgb&w=400',
      bio: 'Kripto pazarlama ve topluluk yönetimi alanında uzman',
      social: {
        linkedin: '#',
        twitter: '#'
      }
    },
    {
      name: 'Elif Arslan',
      role: 'Lead Developer',
      image: 'https://images.pexels.com/photos/3756681/pexels-photo-3756681.jpeg?auto=compress&cs=tinysrgb&w=400',
      bio: 'Full-stack blockchain developer, DeFi protocol uzmanı',
      social: {
        linkedin: '#',
        github: '#'
      }
    }
  ];

  const advisors = [
    {
      name: 'Dr. Can Öztürk',
      role: 'Teknoloji Danışmanı',
      company: 'MIT Blockchain Lab'
    },
    {
      name: 'Ayşe Şahin',
      role: 'Finans Danışmanı',
      company: 'Goldman Sachs'
    },
    {
      name: 'Burak Yıldırım',
      role: 'Hukuk Danışmanı',
      company: 'Crypto Legal Advisors'
    }
  ];

  const partners = [
    {
      name: 'Polygon',
      logo: 'https://cryptologos.cc/logos/polygon-matic-logo.png',
      description: 'Layer 2 Scaling Solution'
    },
    {
      name: 'Chainlink',
      logo: 'https://cryptologos.cc/logos/chainlink-link-logo.png',
      description: 'Oracle Network'
    },
    {
      name: 'Uniswap',
      logo: 'https://cryptologos.cc/logos/uniswap-uni-logo.png',
      description: 'DEX Platform'
    },
    {
      name: 'CoinGecko',
      logo: 'https://static.coingecko.com/s/coingecko-logo-8903d34ce19ca4be1c81f0db30e924154750d208683fad7ae6f2ce06c76d0a56.png',
      description: 'Price Tracking'
    }
  ];

  return (
    <div className={`py-20 px-4 ${isDark ? 'bg-slate-900' : 'bg-gradient-to-br from-slate-50 to-slate-100'}`}>
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-orange-500 to-red-600 text-white text-sm font-semibold mb-4">
            <Users className="w-4 h-4" />
            Ekibimiz
          </div>
          <h2 className={`text-4xl md:text-5xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            <span className="bg-gradient-to-r from-orange-500 via-red-500 to-orange-600 bg-clip-text text-transparent">
              Deneyimli
            </span> Ekibimizle Tanışın
          </h2>
          <p className={`text-lg ${isDark ? 'text-slate-300' : 'text-slate-600'} max-w-2xl mx-auto`}>
            Blockchain ve fintech alanında uzman profesyonellerden oluşan ekibimiz
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
          {team.map((member, i) => (
            <div
              key={i}
              className={`rounded-2xl overflow-hidden transition-all hover:scale-105 ${
                isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200'
              } shadow-xl hover:shadow-2xl group`}
            >
              <div className="relative h-64 overflow-hidden">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="text-xl font-bold text-white mb-1">{member.name}</h3>
                  <p className="text-orange-400 text-sm font-semibold">{member.role}</p>
                </div>
              </div>
              <div className="p-6">
                <p className={`text-sm mb-4 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {member.bio}
                </p>
                <div className="flex gap-3">
                  {member.social.linkedin && (
                    <a
                      href={member.social.linkedin}
                      className="w-10 h-10 rounded-full bg-gradient-to-r from-orange-500 to-red-600 flex items-center justify-center text-white hover:scale-110 transition-transform"
                    >
                      <Linkedin className="w-5 h-5" />
                    </a>
                  )}
                  {member.social.twitter && (
                    <a
                      href={member.social.twitter}
                      className="w-10 h-10 rounded-full bg-gradient-to-r from-orange-500 to-red-600 flex items-center justify-center text-white hover:scale-110 transition-transform"
                    >
                      <Twitter className="w-5 h-5" />
                    </a>
                  )}
                  {member.social.github && (
                    <a
                      href={member.social.github}
                      className="w-10 h-10 rounded-full bg-gradient-to-r from-orange-500 to-red-600 flex items-center justify-center text-white hover:scale-110 transition-transform"
                    >
                      <Github className="w-5 h-5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className={`rounded-3xl p-8 mb-20 ${
          isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200'
        } shadow-2xl`}>
          <h3 className={`text-3xl font-bold text-center mb-8 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Danışmanlarımız
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            {advisors.map((advisor, i) => (
              <div
                key={i}
                className={`p-6 rounded-xl transition-all hover:scale-105 ${
                  isDark ? 'bg-slate-700/50' : 'bg-gradient-to-br from-slate-50 to-slate-100'
                }`}
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white text-2xl font-bold mb-4">
                  {advisor.name.charAt(0)}
                </div>
                <h4 className={`text-xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {advisor.name}
                </h4>
                <p className="text-orange-500 font-semibold mb-2">{advisor.role}</p>
                <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {advisor.company}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className={`text-3xl font-bold text-center mb-12 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Partnerlerimiz
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {partners.map((partner, i) => (
              <div
                key={i}
                className={`p-6 rounded-2xl transition-all hover:scale-105 flex flex-col items-center justify-center ${
                  isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200'
                } shadow-lg hover:shadow-xl`}
              >
                <div className="w-20 h-20 mb-4 flex items-center justify-center">
                  <img
                    src={partner.logo}
                    alt={partner.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                <h4 className={`font-bold mb-1 text-center ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {partner.name}
                </h4>
                <p className={`text-sm text-center ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  {partner.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

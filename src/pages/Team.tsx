import { useState, useEffect } from 'react';
import { Users, Linkedin, Twitter, ArrowLeft, Briefcase, Award, Building2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface TeamPageProps {
  isDark: boolean;
  onNavigate: (page: string) => void;
}

interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  avatar_url: string;
  linkedin_url: string;
  twitter_url: string;
  display_order: number;
}

export default function Team({ isDark, onNavigate }: TeamPageProps) {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeamMembers();
  }, []);

  const fetchTeamMembers = async () => {
    const { data, error } = await supabase
      .from('team_members')
      .select('*')
      .order('display_order', { ascending: true });

    if (!error && data) {
      setTeamMembers(data);
    }
    setLoading(false);
  };

  const advisors = [
    { name: 'Dr. Can Ozturk', role: 'Technology Advisor', company: 'MIT Blockchain Lab', image: 'https://images.pexels.com/photos/3778603/pexels-photo-3778603.jpeg?auto=compress&cs=tinysrgb&w=400' },
    { name: 'Ayse Sahin', role: 'Finance Advisor', company: 'Goldman Sachs', image: 'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?auto=compress&cs=tinysrgb&w=400' },
    { name: 'Burak Yildirim', role: 'Legal Advisor', company: 'Crypto Legal Advisors', image: 'https://images.pexels.com/photos/3785079/pexels-photo-3785079.jpeg?auto=compress&cs=tinysrgb&w=400' },
  ];

  const partners = [
    { name: 'Polygon', logo: 'https://cryptologos.cc/logos/polygon-matic-logo.png', type: 'Blockchain Partner' },
    { name: 'Chainlink', logo: 'https://cryptologos.cc/logos/chainlink-link-logo.png', type: 'Oracle Partner' },
    { name: 'QuickSwap', logo: 'https://cryptologos.cc/logos/quickswap-quick-logo.png', type: 'DEX Partner' },
    { name: 'CoinGecko', logo: 'https://static.coingecko.com/s/coingecko-logo-8903d34ce19ca4be1c81f0db30e924154750d208683fad7ae6f2ce06c76d0a56.png', type: 'Data Partner' },
  ];

  return (
    <div className={`min-h-screen ${isDark ? 'bg-slate-950' : 'bg-gradient-to-br from-slate-50 to-slate-100'}`}>
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-600/20 via-transparent to-red-600/20"></div>
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-red-500/10 rounded-full blur-3xl"></div>

        <div className="relative max-w-7xl mx-auto px-4 py-12">
          <button
            onClick={() => onNavigate('home')}
            className={`flex items-center gap-2 mb-8 transition-colors ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Home</span>
          </button>

          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-orange-500 to-red-600 text-white text-sm font-semibold mb-6">
              <Users className="w-4 h-4" />
              Our Team
            </div>
            <h1 className={`text-4xl md:text-6xl font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Meet the <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">People</span> Behind Yabbaa
            </h1>
            <p className={`text-xl max-w-3xl mx-auto ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              A diverse team of blockchain experts, engineers, and visionaries working together to revolutionize green commerce.
            </p>
          </div>

          <section className="mb-20">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <h2 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Core Team</h2>
            </div>

            {loading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className={`rounded-2xl p-6 animate-pulse ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
                    <div className="w-32 h-32 rounded-full bg-slate-700 mx-auto mb-4"></div>
                    <div className="h-6 bg-slate-700 rounded mb-2"></div>
                    <div className="h-4 bg-slate-700 rounded w-2/3 mx-auto"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {teamMembers.map((member) => (
                  <div
                    key={member.id}
                    className={`group rounded-2xl overflow-hidden transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl ${
                      isDark ? 'bg-slate-800/50 border border-slate-700 hover:border-orange-500/50' : 'bg-white border border-slate-200 hover:border-orange-500/50'
                    }`}
                  >
                    <div className="relative">
                      <div className="aspect-[4/3] overflow-hidden">
                        <img
                          src={member.avatar_url}
                          alt={member.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        />
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-transparent"></div>
                      <div className="absolute bottom-0 left-0 right-0 p-6">
                        <h3 className="text-2xl font-bold text-white mb-1">{member.name}</h3>
                        <p className="text-orange-400 font-semibold">{member.role}</p>
                      </div>
                    </div>
                    <div className="p-6">
                      <p className={`text-sm mb-6 leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                        {member.bio}
                      </p>
                      <div className="flex gap-3">
                        {member.linkedin_url && (
                          <a
                            href={member.linkedin_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-orange-500 to-red-600 text-white text-sm font-medium hover:opacity-90 transition"
                          >
                            <Linkedin className="w-4 h-4" />
                            LinkedIn
                          </a>
                        )}
                        {member.twitter_url && (
                          <a
                            href={member.twitter_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
                              isDark ? 'bg-slate-700 text-white hover:bg-slate-600' : 'bg-slate-100 text-slate-900 hover:bg-slate-200'
                            }`}
                          >
                            <Twitter className="w-4 h-4" />
                            Twitter
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="mb-20">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl">
                <Award className="w-6 h-6 text-white" />
              </div>
              <h2 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Advisors</h2>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {advisors.map((advisor, i) => (
                <div
                  key={i}
                  className={`rounded-2xl p-8 text-center transition-all hover:scale-[1.02] ${
                    isDark ? 'bg-slate-800/50 border border-slate-700' : 'bg-white border border-slate-200'
                  }`}
                >
                  <img
                    src={advisor.image}
                    alt={advisor.name}
                    className="w-24 h-24 rounded-full object-cover mx-auto mb-6 ring-4 ring-orange-500/30"
                  />
                  <h3 className={`text-xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {advisor.name}
                  </h3>
                  <p className="text-orange-500 font-semibold mb-2">{advisor.role}</p>
                  <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{advisor.company}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-8">
              <div className="p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <h2 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Partners & Integrations</h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {partners.map((partner, i) => (
                <div
                  key={i}
                  className={`rounded-2xl p-8 text-center transition-all hover:scale-105 ${
                    isDark ? 'bg-slate-800/50 border border-slate-700' : 'bg-white border border-slate-200'
                  }`}
                >
                  <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                    <img src={partner.logo} alt={partner.name} className="w-full h-full object-contain" />
                  </div>
                  <h4 className={`font-bold mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>{partner.name}</h4>
                  <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{partner.type}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-20">
            <div className={`rounded-3xl p-12 text-center bg-gradient-to-br from-orange-500/10 to-red-600/10 border ${isDark ? 'border-orange-500/30' : 'border-orange-500/20'}`}>
              <h3 className={`text-3xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Want to Join Our Team?
              </h3>
              <p className={`text-lg mb-8 max-w-2xl mx-auto ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                We're always looking for talented individuals passionate about blockchain and sustainable commerce.
              </p>
              <a
                href="mailto:careers@yabbaatoken.org"
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-xl font-semibold hover:opacity-90 transition"
              >
                View Open Positions
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

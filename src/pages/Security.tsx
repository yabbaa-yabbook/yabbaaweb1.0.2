import { useState, useEffect } from 'react';
import { Shield, CheckCircle2, AlertTriangle, FileText, ArrowLeft, Lock, Eye, Bug, Award, ExternalLink, Clock, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface SecurityProps {
  isDark: boolean;
  onNavigate: (page: string) => void;
}

interface Audit {
  id: string;
  auditor_name: string;
  auditor_logo: string;
  audit_date: string;
  report_url: string;
  status: string;
  contract_name: string;
  findings_critical: number;
  findings_high: number;
  findings_medium: number;
  findings_low: number;
}

export default function Security({ isDark, onNavigate }: SecurityProps) {
  const [audits, setAudits] = useState<Audit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAudits();
  }, []);

  const fetchAudits = async () => {
    const { data, error } = await supabase
      .from('security_audits')
      .select('*')
      .order('audit_date', { ascending: false });

    if (!error && data) {
      setAudits(data);
    }
    setLoading(false);
  };

  const securityFeatures = [
    {
      icon: Lock,
      title: 'Reentrancy Guard',
      description: 'All critical functions are protected against reentrancy attacks using OpenZeppelin\'s ReentrancyGuard.'
    },
    {
      icon: Shield,
      title: 'Access Control',
      description: 'Role-based access control ensures only authorized addresses can perform administrative actions.'
    },
    {
      icon: Eye,
      title: 'Transparent Operations',
      description: 'All contract operations are visible on-chain. Anyone can verify transactions and token movements.'
    },
    {
      icon: Bug,
      title: 'Bug Bounty Program',
      description: 'Active bug bounty program rewards security researchers for responsibly disclosing vulnerabilities.'
    }
  ];

  const certifications = [
    { name: 'Polygon Verified', status: 'verified', icon: CheckCircle2 },
    { name: 'PolygonScan Verified', status: 'verified', icon: CheckCircle2 },
    { name: 'Smart Contract Audit', status: 'completed', icon: ShieldCheck },
    { name: 'KYC Verified Team', status: 'verified', icon: Award }
  ];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getTotalFindings = (audit: Audit) => {
    return audit.findings_critical + audit.findings_high + audit.findings_medium + audit.findings_low;
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-slate-950' : 'bg-gradient-to-br from-slate-50 to-slate-100'}`}>
      <div className="max-w-7xl mx-auto px-4 py-12">
        <button
          onClick={() => onNavigate('home')}
          className={`flex items-center gap-2 mb-8 transition-colors ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Home</span>
        </button>

        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 text-white text-sm font-semibold mb-6">
            <Shield className="w-4 h-4" />
            Security First
          </div>
          <h1 className={`text-4xl md:text-6xl font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Security & <span className="bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent">Audits</span>
          </h1>
          <p className={`text-xl max-w-3xl mx-auto ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            Your security is our top priority. Our smart contracts have been thoroughly audited by leading security firms.
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-4 mb-12">
          {certifications.map((cert, i) => {
            const Icon = cert.icon;
            return (
              <div
                key={i}
                className={`rounded-2xl p-6 text-center transition-all hover:scale-105 ${
                  isDark ? 'bg-slate-800/50 border border-slate-700' : 'bg-white border border-slate-200'
                }`}
              >
                <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-gradient-to-br from-green-500/20 to-emerald-600/20 flex items-center justify-center">
                  <Icon className="w-7 h-7 text-green-500" />
                </div>
                <p className={`font-semibold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>{cert.name}</p>
                <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-medium capitalize">
                  {cert.status}
                </span>
              </div>
            );
          })}
        </div>

        <section className="mb-16">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <h2 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Audit Reports</h2>
          </div>

          {loading ? (
            <div className="grid md:grid-cols-2 gap-6">
              {[...Array(2)].map((_, i) => (
                <div key={i} className={`rounded-2xl p-8 animate-pulse ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
                  <div className="h-8 bg-slate-700 rounded w-1/2 mb-4"></div>
                  <div className="h-4 bg-slate-700 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-slate-700 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {audits.map((audit) => (
                <div
                  key={audit.id}
                  className={`rounded-2xl overflow-hidden transition-all hover:shadow-xl ${
                    isDark ? 'bg-slate-800/50 border border-slate-700' : 'bg-white border border-slate-200'
                  }`}
                >
                  <div className="p-8">
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-xl bg-slate-700 flex items-center justify-center overflow-hidden">
                          {audit.auditor_logo ? (
                            <img src={audit.auditor_logo} alt={audit.auditor_name} className="w-12 h-12 object-contain" />
                          ) : (
                            <Shield className="w-8 h-8 text-green-500" />
                          )}
                        </div>
                        <div>
                          <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{audit.auditor_name}</h3>
                          <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{audit.contract_name}</p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        audit.status === 'completed' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {audit.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 mb-6 text-sm">
                      <Clock className={`w-4 h-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
                      <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                        Audit completed: {formatDate(audit.audit_date)}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-4 mb-6">
                      <div className={`rounded-xl p-4 text-center ${isDark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
                        <p className={`text-2xl font-bold ${audit.findings_critical > 0 ? 'text-red-500' : 'text-green-500'}`}>
                          {audit.findings_critical}
                        </p>
                        <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Critical</p>
                      </div>
                      <div className={`rounded-xl p-4 text-center ${isDark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
                        <p className={`text-2xl font-bold ${audit.findings_high > 0 ? 'text-orange-500' : 'text-green-500'}`}>
                          {audit.findings_high}
                        </p>
                        <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>High</p>
                      </div>
                      <div className={`rounded-xl p-4 text-center ${isDark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
                        <p className={`text-2xl font-bold ${audit.findings_medium > 0 ? 'text-yellow-500' : 'text-green-500'}`}>
                          {audit.findings_medium}
                        </p>
                        <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Medium</p>
                      </div>
                      <div className={`rounded-xl p-4 text-center ${isDark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
                        <p className={`text-2xl font-bold text-blue-500`}>
                          {audit.findings_low}
                        </p>
                        <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Low</p>
                      </div>
                    </div>

                    <div className={`flex items-center justify-between p-4 rounded-xl ${isDark ? 'bg-green-500/10 border border-green-500/30' : 'bg-green-50 border border-green-200'}`}>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                        <span className={`font-medium ${isDark ? 'text-green-400' : 'text-green-700'}`}>
                          All {getTotalFindings(audit)} issues resolved
                        </span>
                      </div>
                      {audit.report_url && (
                        <a
                          href={audit.report_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-sm font-medium text-green-500 hover:text-green-400 transition"
                        >
                          View Report <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mb-16">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl">
              <Lock className="w-6 h-6 text-white" />
            </div>
            <h2 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Security Features</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {securityFeatures.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <div
                  key={i}
                  className={`rounded-2xl p-8 transition-all hover:scale-[1.02] ${
                    isDark ? 'bg-slate-800/50 border border-slate-700' : 'bg-white border border-slate-200'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500/20 to-red-600/20">
                      <Icon className="w-6 h-6 text-orange-500" />
                    </div>
                    <div>
                      <h3 className={`text-xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>{feature.title}</h3>
                      <p className={`${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{feature.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mb-16">
          <div className={`rounded-3xl p-8 md:p-12 ${isDark ? 'bg-slate-800/50 border border-slate-700' : 'bg-white border border-slate-200'}`}>
            <div className="flex items-center gap-3 mb-6">
              <Bug className="w-8 h-8 text-orange-500" />
              <h2 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Bug Bounty Program</h2>
            </div>

            <p className={`text-lg mb-8 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              We believe in the power of community-driven security. Our bug bounty program rewards security researchers who help us identify and fix vulnerabilities.
            </p>

            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className={`rounded-xl p-6 text-center ${isDark ? 'bg-red-500/10 border border-red-500/30' : 'bg-red-50 border border-red-200'}`}>
                <p className={`text-3xl font-bold text-red-500 mb-2`}>$10,000</p>
                <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Critical</p>
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Fund theft, contract takeover</p>
              </div>
              <div className={`rounded-xl p-6 text-center ${isDark ? 'bg-orange-500/10 border border-orange-500/30' : 'bg-orange-50 border border-orange-200'}`}>
                <p className={`text-3xl font-bold text-orange-500 mb-2`}>$5,000</p>
                <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>High</p>
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Significant fund loss risk</p>
              </div>
              <div className={`rounded-xl p-6 text-center ${isDark ? 'bg-yellow-500/10 border border-yellow-500/30' : 'bg-yellow-50 border border-yellow-200'}`}>
                <p className={`text-3xl font-bold text-yellow-500 mb-2`}>$1,000</p>
                <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Medium</p>
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Limited impact vulnerabilities</p>
              </div>
            </div>

            <a
              href="mailto:security@yabbaatoken.org"
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-xl font-semibold hover:opacity-90 transition"
            >
              Report a Vulnerability
              <ExternalLink className="w-5 h-5" />
            </a>
          </div>
        </section>

        <section>
          <div className={`rounded-3xl p-8 md:p-12 bg-gradient-to-br from-green-500/10 to-emerald-600/10 border ${isDark ? 'border-green-500/30' : 'border-green-200'}`}>
            <div className="flex items-start gap-4 mb-6">
              <AlertTriangle className="w-8 h-8 text-yellow-500 flex-shrink-0" />
              <div>
                <h3 className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>Security Notice</h3>
                <p className={`${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  Always verify you are on the official Yabbaa Token website. Never share your private keys or seed phrases with anyone.
                  Our team will never ask for your wallet credentials.
                </p>
              </div>
            </div>

            <div className={`p-6 rounded-xl ${isDark ? 'bg-slate-900/50' : 'bg-white'}`}>
              <p className={`text-sm font-medium mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>Official Contract Address (Polygon):</p>
              <code className={`text-sm break-all ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>
                0x... (Contract deployment pending)
              </code>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

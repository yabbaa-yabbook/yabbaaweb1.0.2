import { useState } from 'react';
import { X, Download, ExternalLink, ChevronRight, FileText, TrendingUp, Shield, Coins, Zap, Target, Users, BookOpen, Scale, AlertTriangle, Rocket } from 'lucide-react';

interface WhitepaperModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Section {
  id: string;
  title: string;
  description: string;
  content: {
    subtitle?: string;
    text: string[];
    highlights?: string[];
  };
}

export default function WhitepaperModal({ isOpen, onClose }: WhitepaperModalProps) {
  const [selectedSection, setSelectedSection] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = '/WHITEPAPER.md';
    link.download = 'YAB-Token-Whitepaper-v1.0.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleViewFullPDF = () => {
    window.open('/WHITEPAPER.md', '_blank');
  };

  const sectionIcons: { [key: string]: any } = {
    'executive-summary': FileText,
    'problem-statement': AlertTriangle,
    'solution': Target,
    'technology': Zap,
    'tokenomics': Coins,
    'environmental-impact': TrendingUp,
    'merchant-network': Users,
    'security': Shield,
    'roadmap': Rocket,
    'team': Users,
    'legal-disclaimer': Scale
  };

  const sections: Section[] = [
    {
      id: 'executive-summary',
      title: '1. Executive Summary',
      description: 'Overview and key highlights',
      content: {
        text: [
          'Yabbaa Token (YAB) is a revolutionary Green Commerce cryptocurrency that combines environmental impact with local economic empowerment. Every transaction automatically funds verified environmental projects while supporting local businesses.',
          'Built on Polygon blockchain for sustainability, YAB creates a win-win ecosystem where commerce drives positive change for both planet and community.'
        ],
        highlights: [
          '1,000,000,000 Total Token Supply on Polygon',
          '0.5% Environmental Donation per Transaction',
          '1% Local Business Support Fund',
          'Real-Time Carbon Offset Tracking',
          'Multi-Tier Staking with Merchant Rewards'
        ]
      }
    },
    {
      id: 'problem-statement',
      title: '2. Problem Statement',
      description: 'Current market challenges',
      content: {
        subtitle: 'The Climate & Commerce Crisis',
        text: [
          'Global commerce generates massive environmental damage while local businesses struggle against corporate giants. Traditional payment systems offer no solution to either crisis.',
          'Cryptocurrency has the potential to drive positive change, but most tokens serve only speculation without real-world impact.'
        ],
        highlights: [
          'Environmental Crisis: Commerce contributes 25% of global CO2 emissions',
          'Local Business Decline: Small merchants lose to corporate chains',
          'No Impact Tracking: Consumers cannot see their environmental contribution',
          'High Payment Fees: Traditional systems charge 2-3% to merchants',
          'Lack of Purpose: Most tokens provide no real-world utility'
        ]
      }
    },
    {
      id: 'solution',
      title: '3. Solution',
      description: 'How YAB addresses challenges',
      content: {
        subtitle: 'Green Commerce Revolution',
        text: [
          'Yabbaa Token turns every transaction into environmental action and local economic support. Our dual-impact model automatically channels funds to verified eco projects while rewarding merchants who accept YAB.',
          'Through transparent tracking and blockchain technology, users see their real-world impact while local businesses thrive with reduced fees and staking rewards.'
        ],
        highlights: [
          'Auto-Donation: 0.5% of every transaction funds verified environmental projects',
          'Carbon Tracking: Real-time dashboard showing trees planted, CO2 offset, ocean cleanup',
          'Merchant Network: Local businesses accept YAB with reduced fees',
          'Merchant Staking: Businesses earn up to 50% APY on YAB holdings',
          'Transparent Impact: All donations tracked on-chain with project verification'
        ]
      }
    },
    {
      id: 'technology',
      title: '4. Technology',
      description: 'Blockchain and architecture',
      content: {
        subtitle: 'Built on Polygon',
        text: [
          'Yabbaa Token leverages Polygon blockchain for optimal performance, low costs, and proven scalability.',
          'Smart contracts are built with Solidity ^0.8.20 using Hardhat development framework and OpenZeppelin security libraries.'
        ],
        highlights: [
          'Low Carbon Footprint: Polygon uses 99.9% less energy than Ethereum',
          'Low Transaction Costs: $0.01-0.05 perfect for small purchases',
          'Fast Confirmation: 2-3 second block time for instant payments',
          'Proven Scalability: Handle high transaction volumes',
          'Green Blockchain: Carbon-neutral network with offset programs'
        ]
      }
    },
    {
      id: 'tokenomics',
      title: '5. Tokenomics',
      description: 'Token distribution and mechanics',
      content: {
        subtitle: 'Impact-Driven Distribution',
        text: [
          'Total Supply: 1,000,000,000 YAB distributed to maximize environmental and community impact.'
        ],
        highlights: [
          'Liquidity Pool (35%): 350M YAB for trading liquidity',
          'Merchant Staking (25%): 250M YAB rewards for accepting businesses',
          'Environmental Fund (20%): 200M YAB for verified eco projects',
          'Community Staking (10%): 100M YAB for token holder rewards',
          'Team & Development (10%): 100M YAB, 6-month cliff, vested over 24 months'
        ]
      }
    },
    {
      id: 'environmental-impact',
      title: '6. Environmental Impact',
      description: 'Verified eco donations',
      content: {
        subtitle: 'Real Impact, Real Transparency',
        text: [
          'Every YAB transaction automatically donates 0.5% to verified environmental projects including reforestation, ocean cleanup, and renewable energy initiatives.',
          'All donations are tracked on-chain with quarterly impact reports verified by independent auditors. Users can see their personal carbon offset in real-time.'
        ],
        highlights: [
          '0.5% of every transaction to environmental projects',
          'Verified Partners: One Tree Planted, Ocean Cleanup, Solar Alliance',
          'Real-Time Tracking: Trees planted, CO2 offset, plastic removed',
          'Quarterly Impact Reports: Verified by independent auditors',
          'Personal Dashboard: See your environmental contribution'
        ]
      }
    },
    {
      id: 'merchant-network',
      title: '7. Merchant Network',
      description: 'Local business integration',
      content: {
        subtitle: 'Empowering Local Commerce',
        text: [
          'Yabbaa Token is accepted by local businesses for goods and services. Merchants benefit from lower fees (0.5% vs 2-3% traditional), instant settlement, and staking rewards.',
          'Businesses that accept YAB can stake their holdings to earn up to 50% APY, creating strong incentive for adoption and long-term holding.'
        ],
        highlights: [
          'Merchant Fees: Only 0.5% vs 2-3% traditional payment',
          'Instant Settlement: Funds available immediately',
          'Merchant Staking: Earn up to 50% APY on holdings',
          'Loyalty Rewards: Customers earn points for YAB purchases',
          'Easy Integration: Simple POS and e-commerce plugins'
        ]
      }
    },
    {
      id: 'security',
      title: '8. Security',
      description: 'Audits and protections',
      content: {
        subtitle: 'Battle-Tested Protection',
        text: [
          'Security is our top priority. Yabbaa Token uses industry-standard OpenZeppelin contracts and implements multiple protection layers.',
          'All contracts undergo comprehensive audits before deployment.'
        ],
        highlights: [
          'OpenZeppelin v5.x Security Standards',
          'ReentrancyGuard Protection',
          'Pausable Emergency System',
          'Comprehensive Contract Audits',
          'Multi-signature Administrative Functions'
        ]
      }
    },
    {
      id: 'roadmap',
      title: '9. Roadmap',
      description: 'Development milestones',
      content: {
        subtitle: 'Building Green Commerce Future',
        text: [
          'Yabbaa Token roadmap focuses on expanding environmental impact and merchant adoption across global communities.'
        ],
        highlights: [
          'Q1 2026: Token Launch, DEX Listing, First Environmental Partner',
          'Q2 2026: 100 Merchant Pilot Program, Carbon Tracking Dashboard',
          'Q3 2026: 1,000 Merchants, Major CEX Listings, Mobile Payment App',
          'Q4 2026: 10,000 Merchants, NFT Impact Certificates, 5 City Expansion',
          'Q1 2027: Global Merchant Network, DAO Governance, $1M+ Environmental Fund'
        ]
      }
    },
    {
      id: 'team',
      title: '10. Team',
      description: 'Core contributors',
      content: {
        subtitle: 'Experienced Team',
        text: [
          'Yabbaa Token is built by experienced blockchain developers and cryptocurrency veterans committed to creating lasting value.',
          'Our team combines technical expertise with deep market knowledge to build a sustainable ecosystem.'
        ],
        highlights: [
          'Blockchain developers with 5+ years experience',
          'Smart contract security specialists',
          'DeFi protocol architects',
          'Community management experts',
          'Marketing and growth professionals'
        ]
      }
    },
    {
      id: 'legal-disclaimer',
      title: '11. Legal Disclaimer',
      description: 'Terms and compliance',
      content: {
        subtitle: 'Important Information',
        text: [
          'This whitepaper is for informational purposes only and does not constitute financial advice.',
          'Cryptocurrency investments carry risk. Please conduct your own research and consult professionals before investing.'
        ],
        highlights: [
          'Not financial or investment advice',
          'Cryptocurrency markets are volatile',
          'Do your own research (DYOR)',
          'Regulatory compliance may vary by jurisdiction',
          'No guaranteed returns or profits'
        ]
      }
    }
  ];

  const renderContent = () => {
    if (!selectedSection) {
      return (
        <>
          <div className="bg-gradient-to-br from-orange-500/10 to-red-600/10 border border-orange-500/30 rounded-xl p-8 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-gradient-to-br from-orange-500/30 to-red-600/30 rounded-xl">
                <FileText className="w-8 h-8 text-orange-500" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white">About This Document</h3>
                <p className="text-sm text-slate-400">Version 1.0 | Comprehensive Overview</p>
              </div>
            </div>
            <p className="text-slate-300 mb-6 leading-relaxed">
              This comprehensive whitepaper outlines Yabbaa Token's technology, tokenomics, and vision for the future of green commerce and sustainable cryptocurrency ecosystem.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Coins className="w-4 h-4 text-orange-500" />
                  <div className="text-xs text-slate-400">Total Supply</div>
                </div>
                <div className="text-white font-bold text-lg">1B YAB</div>
              </div>
              <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-4 h-4 text-blue-500" />
                  <div className="text-xs text-slate-400">Blockchain</div>
                </div>
                <div className="text-white font-bold text-lg">Polygon</div>
              </div>
              <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-orange-500" />
                  <div className="text-xs text-slate-400">Env. Donation</div>
                </div>
                <div className="text-orange-500 font-bold text-lg">0.5% tx</div>
              </div>
              <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-4 h-4 text-green-500" />
                  <div className="text-xs text-slate-400">Staking APY</div>
                </div>
                <div className="text-green-500 font-bold text-lg">Up to 50%</div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-2xl font-bold text-white mb-1">Table of Contents</h3>
              <p className="text-slate-400 text-sm">Click any section to explore detailed information</p>
            </div>
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2">
              <div className="text-xs text-slate-400">Sections</div>
              <div className="text-xl font-bold text-orange-500">{sections.length}</div>
            </div>
          </div>
          <div className="grid gap-3 mb-6">
            {sections.map((section, idx) => {
              const Icon = sectionIcons[section.id] || BookOpen;
              const isHighlighted = [0, 2, 4, 7].includes(idx);
              return (
                <button
                  key={section.id}
                  onClick={() => setSelectedSection(section.id)}
                  className={`w-full border rounded-xl p-5 transition group text-left shadow-lg hover:shadow-xl ${
                    isHighlighted
                      ? 'bg-gradient-to-br from-orange-500/10 to-red-600/10 border-orange-500/40 hover:from-orange-500/15 hover:to-red-600/15'
                      : 'bg-slate-800/50 hover:bg-slate-800 border-slate-700 hover:border-orange-500/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <div className={`p-3 rounded-xl transition ${
                        isHighlighted
                          ? 'bg-gradient-to-br from-orange-500/30 to-red-600/30 group-hover:from-orange-500/40 group-hover:to-red-600/40'
                          : 'bg-gradient-to-br from-orange-500/20 to-red-600/20 group-hover:from-orange-500/30 group-hover:to-red-600/30'
                      }`}>
                        <Icon className="w-6 h-6 text-orange-500" />
                      </div>
                      <div className="flex-1">
                        <div className="text-white font-semibold mb-1 group-hover:text-orange-400 transition text-lg">
                          {section.title}
                        </div>
                        <div className="text-sm text-slate-400 group-hover:text-slate-300 transition">{section.description}</div>
                      </div>
                    </div>
                    <ChevronRight className="w-6 h-6 text-slate-500 group-hover:text-orange-400 group-hover:translate-x-1 transition flex-shrink-0" />
                  </div>
                </button>
              );
            })}
          </div>
        </>
      );
    }

    const section = sections.find(s => s.id === selectedSection);
    if (!section) return null;

    const Icon = sectionIcons[section.id] || BookOpen;

    return (
      <div>
        <button
          onClick={() => setSelectedSection(null)}
          className="flex items-center gap-2 text-orange-400 hover:text-orange-300 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-orange-500/50 px-4 py-2 rounded-lg transition mb-6"
        >
          <ChevronRight className="w-5 h-5 rotate-180" />
          <span className="font-medium">Back to Table of Contents</span>
        </button>

        <div className="bg-gradient-to-br from-orange-500/10 to-red-600/10 border border-orange-500/30 rounded-xl p-8 mb-6 shadow-xl">
          <div className="flex items-center gap-4 mb-3">
            <div className="p-3 bg-gradient-to-br from-orange-500/30 to-red-600/30 rounded-xl">
              <Icon className="w-8 h-8 text-orange-500" />
            </div>
            <div>
              <h3 className="text-3xl font-bold text-white mb-1">{section.title}</h3>
              <p className="text-slate-400">{section.description}</p>
            </div>
          </div>
        </div>

        {section.content.subtitle && (
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-5 mb-6">
            <h4 className="text-xl font-bold text-white flex items-center gap-2">
              <div className="w-1 h-6 bg-gradient-to-b from-orange-500 to-red-600 rounded-full"></div>
              {section.content.subtitle}
            </h4>
          </div>
        )}

        <div className="space-y-4 mb-6">
          {section.content.text.map((paragraph, idx) => (
            <div key={idx} className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-5">
              <p className="text-slate-300 leading-relaxed">{paragraph}</p>
            </div>
          ))}
        </div>

        {section.content.highlights && section.content.highlights.length > 0 && (
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-xl p-6 shadow-xl">
            <div className="flex items-center gap-2 mb-5">
              <div className="p-2 bg-gradient-to-br from-orange-500/20 to-red-600/20 rounded-lg">
                <Target className="w-5 h-5 text-orange-500" />
              </div>
              <h4 className="text-lg font-bold text-white">Key Highlights</h4>
            </div>
            <div className="grid gap-3">
              {section.content.highlights.map((highlight, idx) => (
                <div key={idx} className="flex items-start gap-3 bg-slate-800/50 border border-slate-700/50 rounded-lg p-4 hover:border-orange-500/30 transition group">
                  <div className="flex items-center justify-center w-6 h-6 bg-gradient-to-br from-orange-500/20 to-red-600/20 rounded-full flex-shrink-0 mt-0.5">
                    <div className="w-2 h-2 bg-orange-500 rounded-full group-hover:scale-125 transition"></div>
                  </div>
                  <div className="text-slate-300 group-hover:text-white transition">{highlight}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-slate-900 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden border border-slate-700 shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-orange-500/20 to-red-600/20 w-12 h-12 rounded-xl flex items-center justify-center">
              <ExternalLink className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Yabbaa Token Whitepaper</h2>
              <p className="text-sm text-slate-400">Version 1.0 | November 2024</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-lg transition text-slate-400 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {renderContent()}
        </div>

        <div className="p-6 border-t border-slate-700 bg-slate-900/50">
          <div className="flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleDownload}
                className="flex-1 bg-gradient-to-r from-orange-500 to-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-orange-600 hover:to-red-700 transition flex items-center justify-center gap-2"
              >
                <Download className="w-5 h-5" />
                <span>Download Whitepaper (.md)</span>
              </button>
              <button
                onClick={handleViewFullPDF}
                className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-blue-700 transition flex items-center justify-center gap-2"
              >
                <ExternalLink className="w-5 h-5" />
                <span>View Full Document</span>
              </button>
            </div>
            <button
              onClick={onClose}
              className="w-full bg-slate-800 text-white px-6 py-3 rounded-lg font-semibold hover:bg-slate-700 transition border border-slate-700"
            >
              Close
            </button>
          </div>
          <p className="text-xs text-slate-500 text-center mt-4">
            For detailed technical information, token distribution, and legal disclaimers, please review the complete document.
          </p>
        </div>
      </div>
    </div>
  );
}

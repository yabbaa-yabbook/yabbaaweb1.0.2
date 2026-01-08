import { Leaf, Wind, TrendingUp, Heart, Users, TreePine, Waves } from 'lucide-react';
import StatCard from '../components/StatCard';

interface ImpactDashboardProps {
  isDark?: boolean;
}

export default function ImpactDashboard({ isDark = true }: ImpactDashboardProps) {
  const totalDonated = 2847562;
  const treesPlanted = 18943;
  const co2Offset = 1247;
  const oceanPlastic = 3856;

  return (
    <div className="min-h-screen bg-slate-900 pb-20">
      <div className="pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-16 h-16 rounded-2xl flex items-center justify-center">
              <Leaf className="w-8 h-8 text-green-500" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white">Environmental Impact</h1>
              <p className="text-slate-400">Real-time tracking of YAB Token's positive impact</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            label="Total Donated"
            value={`$${totalDonated.toLocaleString()}`}
            change="+12.5%"
            icon={<Heart className="w-6 h-6 text-green-500" />}
            trend="up"
            isDark={isDark}
          />
          <StatCard
            label="Trees Planted"
            value={treesPlanted.toLocaleString()}
            change="+8.2%"
            icon={<TreePine className="w-6 h-6 text-green-500" />}
            trend="up"
            isDark={isDark}
          />
          <StatCard
            label="CO2 Offset (tons)"
            value={co2Offset.toLocaleString()}
            change="+15.3%"
            icon={<Wind className="w-6 h-6 text-orange-500" />}
            trend="up"
            isDark={isDark}
          />
          <StatCard
            label="Ocean Plastic (kg)"
            value={oceanPlastic.toLocaleString()}
            change="+9.7%"
            icon={<Waves className="w-6 h-6 text-blue-500" />}
            trend="up"
            isDark={isDark}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Your Personal Impact</h2>
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-12 h-12 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-green-500" />
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-slate-900/50 rounded-xl p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-slate-400">Your Transactions</span>
                  <span className="text-white font-semibold">247</span>
                </div>
                <div className="bg-slate-700 rounded-full h-2 overflow-hidden">
                  <div className="bg-gradient-to-r from-green-500 to-emerald-600 h-full" style={{ width: '68%' }}></div>
                </div>
              </div>

              <div className="bg-slate-900/50 rounded-xl p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-slate-400">Your Contribution</span>
                  <span className="text-green-500 font-semibold">$1,247</span>
                </div>
                <div className="text-sm text-slate-500 mt-2">
                  You've helped plant 8 trees and offset 3.2 tons of CO2
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-green-500/10 to-emerald-600/10 border border-green-500/30 rounded-xl p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <TreePine className="w-5 h-5 text-green-500" />
                    <span className="text-slate-400 text-sm">Trees</span>
                  </div>
                  <div className="text-2xl font-bold text-white">8</div>
                </div>

                <div className="bg-gradient-to-br from-blue-500/10 to-cyan-600/10 border border-blue-500/30 rounded-xl p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Waves className="w-5 h-5 text-blue-500" />
                    <span className="text-slate-400 text-sm">Plastic (kg)</span>
                  </div>
                  <div className="text-2xl font-bold text-white">12</div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Environmental Partners</h2>
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-12 h-12 rounded-xl flex items-center justify-center">
                <Heart className="w-6 h-6 text-green-500" />
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-slate-900/50 rounded-xl p-4 hover:bg-slate-900 transition cursor-pointer">
                <div className="flex items-start space-x-4">
                  <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0">
                    <TreePine className="w-6 h-6 text-green-500" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-white mb-1">One Tree Planted</h3>
                    <p className="text-sm text-slate-400 mb-2">Global reforestation partner</p>
                    <div className="flex items-center space-x-2">
                      <div className="bg-green-500/20 text-green-400 text-xs px-2 py-1 rounded">Active</div>
                      <span className="text-xs text-slate-500">18,943 trees planted</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/50 rounded-xl p-4 hover:bg-slate-900 transition cursor-pointer">
                <div className="flex items-start space-x-4">
                  <div className="bg-gradient-to-br from-blue-500/20 to-cyan-600/20 w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Waves className="w-6 h-6 text-blue-500" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-white mb-1">The Ocean Cleanup</h3>
                    <p className="text-sm text-slate-400 mb-2">Ocean plastic removal</p>
                    <div className="flex items-center space-x-2">
                      <div className="bg-blue-500/20 text-blue-400 text-xs px-2 py-1 rounded">Active</div>
                      <span className="text-xs text-slate-500">3,856 kg removed</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/50 rounded-xl p-4 hover:bg-slate-900 transition cursor-pointer">
                <div className="flex items-start space-x-4">
                  <div className="bg-gradient-to-br from-orange-500/20 to-amber-600/20 w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Wind className="w-6 h-6 text-orange-500" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-white mb-1">Solar Alliance</h3>
                    <p className="text-sm text-slate-400 mb-2">Renewable energy projects</p>
                    <div className="flex items-center space-x-2">
                      <div className="bg-orange-500/20 text-orange-400 text-xs px-2 py-1 rounded">Active</div>
                      <span className="text-xs text-slate-500">1,247 tons CO2 offset</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Recent Donations</h2>
            <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-12 h-12 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-500" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left py-3 px-4 text-slate-400 font-medium">Date</th>
                  <th className="text-left py-3 px-4 text-slate-400 font-medium">Project</th>
                  <th className="text-left py-3 px-4 text-slate-400 font-medium">Amount</th>
                  <th className="text-left py-3 px-4 text-slate-400 font-medium">Impact</th>
                  <th className="text-left py-3 px-4 text-slate-400 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-800 hover:bg-slate-800/50 transition">
                  <td className="py-4 px-4 text-slate-300">Nov 28, 2024</td>
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-2">
                      <TreePine className="w-4 h-4 text-green-500" />
                      <span className="text-white">One Tree Planted</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-green-500 font-semibold">$1,247</td>
                  <td className="py-4 px-4 text-slate-300">4 trees planted</td>
                  <td className="py-4 px-4">
                    <span className="bg-green-500/20 text-green-400 text-xs px-2 py-1 rounded">Verified</span>
                  </td>
                </tr>
                <tr className="border-b border-slate-800 hover:bg-slate-800/50 transition">
                  <td className="py-4 px-4 text-slate-300">Nov 27, 2024</td>
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-2">
                      <Waves className="w-4 h-4 text-blue-500" />
                      <span className="text-white">Ocean Cleanup</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-green-500 font-semibold">$842</td>
                  <td className="py-4 px-4 text-slate-300">3.2 kg removed</td>
                  <td className="py-4 px-4">
                    <span className="bg-green-500/20 text-green-400 text-xs px-2 py-1 rounded">Verified</span>
                  </td>
                </tr>
                <tr className="border-b border-slate-800 hover:bg-slate-800/50 transition">
                  <td className="py-4 px-4 text-slate-300">Nov 26, 2024</td>
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-2">
                      <Wind className="w-4 h-4 text-orange-500" />
                      <span className="text-white">Solar Alliance</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-green-500 font-semibold">$1,856</td>
                  <td className="py-4 px-4 text-slate-300">6.8 tons CO2</td>
                  <td className="py-4 px-4">
                    <span className="bg-green-500/20 text-green-400 text-xs px-2 py-1 rounded">Verified</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 bg-gradient-to-br from-green-500/10 to-emerald-600/10 border border-green-500/30 rounded-2xl p-6">
          <div className="flex items-start space-x-4">
            <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
              <Heart className="w-6 h-6 text-green-500" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white mb-2">Transparency Guarantee</h3>
              <p className="text-slate-300 mb-4">
                All environmental donations are verified by independent auditors and tracked on-chain.
                Quarterly impact reports are published with photographic evidence and GPS coordinates of projects.
              </p>
              <button className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-2 rounded-lg font-semibold hover:from-green-600 hover:to-emerald-700 transition">
                View Latest Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

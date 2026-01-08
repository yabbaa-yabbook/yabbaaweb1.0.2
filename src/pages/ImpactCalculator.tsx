import { useState } from 'react';
import { Calculator, TreePine, Waves, Wind, TrendingUp, Leaf } from 'lucide-react';

export default function ImpactCalculator() {
  const [transactionAmount, setTransactionAmount] = useState<number>(100);
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  const calculateImpact = () => {
    const donationRate = 0.005; // 0.5%
    const perTransaction = transactionAmount * donationRate;

    let multiplier = 1;
    if (frequency === 'daily') multiplier = 365;
    if (frequency === 'weekly') multiplier = 52;
    if (frequency === 'monthly') multiplier = 12;

    const yearlyDonation = perTransaction * multiplier;
    const treesPlanted = Math.floor(yearlyDonation / 1); // $1 per tree
    const plasticRemoved = yearlyDonation * 0.5; // kg
    const co2Offset = yearlyDonation * 0.08; // tons

    return {
      perTransaction,
      yearlyDonation,
      treesPlanted,
      plasticRemoved,
      co2Offset
    };
  };

  const impact = calculateImpact();

  return (
    <div className="min-h-screen bg-slate-900 pb-20">
      <div className="pt-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="mb-12 text-center">
          <div className="inline-flex items-center space-x-2 bg-green-500/10 border border-green-500/30 rounded-full px-4 py-2 mb-6">
            <Calculator className="w-4 h-4 text-green-500" />
            <span className="text-green-400 text-sm font-medium">Calculate Your Impact</span>
          </div>
          <h1 className="text-5xl font-bold text-white mb-4">Impact Calculator</h1>
          <p className="text-xl text-slate-400 max-w-3xl mx-auto">
            See how your Yabbaa Token (YAB) transactions create real environmental impact. Every payment makes a difference.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
              <Calculator className="w-6 h-6 mr-2 text-green-500" />
              Your Transaction Details
            </h2>

            <div className="space-y-6">
              <div>
                <label className="block text-slate-400 mb-2 text-sm font-medium">
                  Average Transaction Amount ($)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg">$</span>
                  <input
                    type="number"
                    value={transactionAmount}
                    onChange={(e) => setTransactionAmount(Number(e.target.value))}
                    className="w-full bg-slate-900 text-white text-lg font-semibold px-10 py-4 rounded-lg border border-slate-700 focus:border-green-500 focus:outline-none transition"
                    min="1"
                    max="10000"
                  />
                </div>
                <input
                  type="range"
                  value={transactionAmount}
                  onChange={(e) => setTransactionAmount(Number(e.target.value))}
                  className="w-full mt-3 accent-green-500"
                  min="1"
                  max="1000"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-3 text-sm font-medium">
                  Transaction Frequency
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: 'daily', label: 'Daily' },
                    { value: 'weekly', label: 'Weekly' },
                    { value: 'monthly', label: 'Monthly' }
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setFrequency(option.value as any)}
                      className={`py-3 rounded-lg font-semibold transition ${
                        frequency === option.value
                          ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white'
                          : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-700'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-gradient-to-br from-green-500/10 to-emerald-600/10 border border-green-500/30 rounded-xl p-4">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 text-sm">Donation per transaction:</span>
                  <span className="text-green-400 font-bold text-lg">
                    ${impact.perTransaction.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
              <Leaf className="w-6 h-6 mr-2 text-green-500" />
              Your Yearly Impact
            </h2>

            <div className="space-y-4">
              <div className="bg-gradient-to-br from-green-500/10 to-emerald-600/10 border border-green-500/30 rounded-xl p-6">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-12 h-12 rounded-xl flex items-center justify-center">
                    <TreePine className="w-6 h-6 text-green-500" />
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-green-400">
                      {impact.treesPlanted}
                    </div>
                    <div className="text-sm text-slate-400">Trees Planted</div>
                  </div>
                </div>
                <p className="text-xs text-slate-500">
                  Equivalent to offsetting your daily commute for {Math.floor(impact.treesPlanted / 2)} days
                </p>
              </div>

              <div className="bg-gradient-to-br from-blue-500/10 to-cyan-600/10 border border-blue-500/30 rounded-xl p-6">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="bg-gradient-to-br from-blue-500/20 to-cyan-600/20 w-12 h-12 rounded-xl flex items-center justify-center">
                    <Waves className="w-6 h-6 text-blue-500" />
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-blue-400">
                      {impact.plasticRemoved.toFixed(1)}
                    </div>
                    <div className="text-sm text-slate-400">kg Plastic Removed</div>
                  </div>
                </div>
                <p className="text-xs text-slate-500">
                  That's about {Math.floor(impact.plasticRemoved * 30)} plastic bottles removed from our oceans
                </p>
              </div>

              <div className="bg-gradient-to-br from-orange-500/10 to-amber-600/10 border border-orange-500/30 rounded-xl p-6">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="bg-gradient-to-br from-orange-500/20 to-amber-600/20 w-12 h-12 rounded-xl flex items-center justify-center">
                    <Wind className="w-6 h-6 text-orange-500" />
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-orange-400">
                      {impact.co2Offset.toFixed(2)}
                    </div>
                    <div className="text-sm text-slate-400">tons CO₂ Offset</div>
                  </div>
                </div>
                <p className="text-xs text-slate-500">
                  Equivalent to taking a car off the road for {Math.floor(impact.co2Offset * 5)} days
                </p>
              </div>

              <div className="bg-gradient-to-br from-green-500/10 to-emerald-600/10 border border-green-500/30 rounded-xl p-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-slate-400 font-medium">Total Annual Donation</span>
                  <div className="flex items-center space-x-1">
                    <TrendingUp className="w-4 h-4 text-green-500" />
                    <span className="text-2xl font-bold text-green-400">
                      ${impact.yearlyDonation.toFixed(2)}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-500">
                  100% goes directly to verified environmental projects
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-white mb-2">0.5%</div>
            <div className="text-slate-400 text-sm">Of every transaction</div>
          </div>
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-white mb-2">100%</div>
            <div className="text-slate-400 text-sm">Goes to environment</div>
          </div>
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-white mb-2">24/7</div>
            <div className="text-slate-400 text-sm">Real-time tracking</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500/10 to-emerald-600/10 border border-green-500/30 rounded-2xl p-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Make an Impact?</h2>
          <p className="text-slate-300 mb-6 max-w-2xl mx-auto">
            Start using Yabbaa Token (YAB) today and turn every purchase into environmental action.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:from-green-600 hover:to-emerald-700 transition">
              Get Yabbaa Token
            </button>
            <button className="bg-slate-800 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-slate-700 transition border border-slate-700">
              View Merchants
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

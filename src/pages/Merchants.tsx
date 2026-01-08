import { useState } from 'react';
import { Store, MapPin, Star, TrendingUp, Users, Percent, Smartphone, Check } from 'lucide-react';
import MerchantRegistrationModal from '../components/MerchantRegistrationModal';

export default function Merchants() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-900 pb-20">
      <div className="pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="mb-12 text-center">
          <div className="inline-flex items-center space-x-2 bg-green-500/10 border border-green-500/30 rounded-full px-4 py-2 mb-6">
            <Store className="w-4 h-4 text-green-500" />
            <span className="text-green-400 text-sm font-medium">For Local Businesses</span>
          </div>
          <h1 className="text-5xl font-bold text-white mb-4">Join the Green Commerce Network</h1>
          <p className="text-xl text-slate-400 max-w-3xl mx-auto">
            Accept YAB Token at your business and enjoy lower fees, instant settlements, and staking rewards while supporting your local community.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 hover:border-green-500/50 transition">
            <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-14 h-14 rounded-xl flex items-center justify-center mb-4">
              <Percent className="w-7 h-7 text-green-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">0.5% Fees Only</h3>
            <p className="text-slate-400">
              Save 75% compared to traditional payment processors. Pay only 0.5% vs 2-3% credit card fees.
            </p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 hover:border-green-500/50 transition">
            <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-14 h-14 rounded-xl flex items-center justify-center mb-4">
              <TrendingUp className="w-7 h-7 text-green-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Earn Up to 50% APY</h3>
            <p className="text-slate-400">
              Stake your YAB holdings and earn substantial rewards. The longer you hold, the more you earn.
            </p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 hover:border-green-500/50 transition">
            <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-14 h-14 rounded-xl flex items-center justify-center mb-4">
              <Users className="w-7 h-7 text-green-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Instant Settlement</h3>
            <p className="text-slate-400">
              No more waiting 2-3 days for funds. Get your money immediately with blockchain technology.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8">
            <h2 className="text-3xl font-bold text-white mb-6">Merchant Benefits</h2>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="bg-green-500/20 rounded-full p-1 mt-1">
                  <Check className="w-4 h-4 text-green-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Lower Transaction Costs</h3>
                  <p className="text-slate-400 text-sm">Save thousands annually with 0.5% fees instead of 2-3%</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-green-500/20 rounded-full p-1 mt-1">
                  <Check className="w-4 h-4 text-green-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Staking Rewards</h3>
                  <p className="text-slate-400 text-sm">Earn passive income on your YAB holdings</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-green-500/20 rounded-full p-1 mt-1">
                  <Check className="w-4 h-4 text-green-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Customer Loyalty Program</h3>
                  <p className="text-slate-400 text-sm">Built-in rewards system to keep customers coming back</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-green-500/20 rounded-full p-1 mt-1">
                  <Check className="w-4 h-4 text-green-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Marketing Support</h3>
                  <p className="text-slate-400 text-sm">Featured in YAB merchant directory and mobile app</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-green-500/20 rounded-full p-1 mt-1">
                  <Check className="w-4 h-4 text-green-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Green Branding</h3>
                  <p className="text-slate-400 text-sm">Show customers you support environmental causes</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-green-500/20 rounded-full p-1 mt-1">
                  <Check className="w-4 h-4 text-green-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Easy Integration</h3>
                  <p className="text-slate-400 text-sm">Simple POS plugins and online payment solutions</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8">
            <h2 className="text-3xl font-bold text-white mb-6">How It Works</h2>
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-green-500 font-bold">1</span>
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Sign Up</h3>
                  <p className="text-slate-400 text-sm">Register your business and complete KYC verification</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-green-500 font-bold">2</span>
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Install Payment System</h3>
                  <p className="text-slate-400 text-sm">Add our POS plugin or online payment gateway in minutes</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-green-500 font-bold">3</span>
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Start Accepting YAB</h3>
                  <p className="text-slate-400 text-sm">Begin accepting payments with instant settlements</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-green-500 font-bold">4</span>
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Stake & Earn</h3>
                  <p className="text-slate-400 text-sm">Lock your YAB holdings to earn up to 50% APY rewards</p>
                </div>
              </div>
            </div>

            <div className="mt-8 p-4 bg-gradient-to-br from-green-500/10 to-emerald-600/10 border border-green-500/30 rounded-xl">
              <div className="flex items-center space-x-2 mb-2">
                <Smartphone className="w-5 h-5 text-green-500" />
                <span className="font-semibold text-white">Mobile App Coming Soon</span>
              </div>
              <p className="text-sm text-slate-400">
                Manage payments, track earnings, and monitor your impact directly from your phone.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 mb-12">
          <h2 className="text-3xl font-bold text-white mb-6 text-center">Featured Merchants</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-slate-900/50 rounded-xl p-6 hover:bg-slate-900 transition">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-12 h-12 rounded-lg flex items-center justify-center">
                  <Store className="w-6 h-6 text-green-500" />
                </div>
                <div className="flex items-center space-x-1">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="text-white font-semibold">4.9</span>
                </div>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Green Grocer Market</h3>
              <div className="flex items-center text-sm text-slate-400 mb-3">
                <MapPin className="w-4 h-4 mr-1" />
                Downtown, San Francisco
              </div>
              <p className="text-slate-400 text-sm">Organic produce and local goods</p>
            </div>

            <div className="bg-slate-900/50 rounded-xl p-6 hover:bg-slate-900 transition">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-12 h-12 rounded-lg flex items-center justify-center">
                  <Store className="w-6 h-6 text-green-500" />
                </div>
                <div className="flex items-center space-x-1">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="text-white font-semibold">4.8</span>
                </div>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Eco Coffee House</h3>
              <div className="flex items-center text-sm text-slate-400 mb-3">
                <MapPin className="w-4 h-4 mr-1" />
                Mission District, SF
              </div>
              <p className="text-slate-400 text-sm">Fair-trade coffee and pastries</p>
            </div>

            <div className="bg-slate-900/50 rounded-xl p-6 hover:bg-slate-900 transition">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-12 h-12 rounded-lg flex items-center justify-center">
                  <Store className="w-6 h-6 text-green-500" />
                </div>
                <div className="flex items-center space-x-1">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="text-white font-semibold">5.0</span>
                </div>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Sustainable Style Boutique</h3>
              <div className="flex items-center text-sm text-slate-400 mb-3">
                <MapPin className="w-4 h-4 mr-1" />
                Hayes Valley, SF
              </div>
              <p className="text-slate-400 text-sm">Eco-friendly fashion and accessories</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500/10 to-emerald-600/10 border border-green-500/30 rounded-2xl p-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Katılmaya Hazır mısınız?</h2>
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            YAB Token'ı kabul eden ve birlikte sürdürülebilir bir gelecek inşa eden yüzlerce yerel işletmeye katılın.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:from-green-600 hover:to-emerald-700 transition"
            >
              Hemen Başvur
            </button>
            <button className="bg-slate-800 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-slate-700 transition border border-slate-700">
              Daha Fazla Bilgi
            </button>
          </div>
          <p className="text-sm text-slate-500 mt-6">
            Sorularınız mı var? merchants@yabtoken.com adresine e-posta gönderin veya +1 (555) 123-4567 numarasından arayın
          </p>
        </div>
      </div>

      <MerchantRegistrationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}

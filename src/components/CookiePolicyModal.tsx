import { X, Cookie } from 'lucide-react';

interface CookiePolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CookiePolicyModal({ isOpen, onClose }: CookiePolicyModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-slate-900 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden border border-slate-700 shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-orange-500/20 to-red-600/20 w-12 h-12 rounded-xl flex items-center justify-center">
              <Cookie className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Cookie Policy</h2>
              <p className="text-sm text-slate-400">Last updated: December 3, 2025</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-lg transition text-slate-400 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-160px)] text-slate-300 space-y-6">
          <section>
            <h3 className="text-xl font-bold text-white mb-3">1. Introduction</h3>
            <p className="leading-relaxed">
              This Cookie Policy explains how Yabbaa Token ("we", "us", or "our") uses cookies and similar technologies on our website and decentralized application. By using our services, you agree to the use of cookies as described in this policy.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-bold text-white mb-3">2. What Are Cookies</h3>
            <p className="leading-relaxed mb-3">
              Cookies are small text files that are placed on your device when you visit a website. They are widely used to make websites work more efficiently and provide information to website owners.
            </p>
            <p className="leading-relaxed">
              We use cookies and similar technologies such as local storage, session storage, and Web3 wallet connections to enhance your experience on our platform.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-bold text-white mb-3">3. Types of Cookies We Use</h3>

            <div className="space-y-4">
              <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
                <h4 className="text-lg font-semibold text-white mb-2">Essential Cookies</h4>
                <p className="text-sm leading-relaxed">
                  These cookies are necessary for the website to function properly. They enable basic functions like wallet connectivity, transaction processing, and secure access to your account. These cookies do not store any personally identifiable information.
                </p>
                <div className="mt-2 text-sm text-slate-400">
                  <span className="font-semibold">Examples:</span> Wallet connection state, session tokens, security preferences
                </div>
              </div>

              <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
                <h4 className="text-lg font-semibold text-white mb-2">Functional Cookies</h4>
                <p className="text-sm leading-relaxed">
                  These cookies allow the website to remember choices you make (such as your language preference or theme settings) and provide enhanced, personalized features.
                </p>
                <div className="mt-2 text-sm text-slate-400">
                  <span className="font-semibold">Examples:</span> Theme preferences, language settings, notification preferences
                </div>
              </div>

              <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
                <h4 className="text-lg font-semibold text-white mb-2">Analytics Cookies</h4>
                <p className="text-sm leading-relaxed">
                  These cookies help us understand how visitors interact with our website by collecting and reporting information anonymously. This helps us improve our services and user experience.
                </p>
                <div className="mt-2 text-sm text-slate-400">
                  <span className="font-semibold">Examples:</span> Page views, time on site, interaction patterns
                </div>
              </div>

              <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
                <h4 className="text-lg font-semibold text-white mb-2">Performance Cookies</h4>
                <p className="text-sm leading-relaxed">
                  These cookies collect information about how you use our website, such as which pages you visit most often and if you receive error messages. This helps us optimize website performance.
                </p>
                <div className="mt-2 text-sm text-slate-400">
                  <span className="font-semibold">Examples:</span> Load times, error tracking, performance metrics
                </div>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-bold text-white mb-3">4. Web3 and Blockchain Specific Data</h3>
            <p className="leading-relaxed mb-3">
              As a blockchain-based platform, we also store certain Web3-specific data:
            </p>
            <ul className="space-y-2 ml-6">
              <li className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                <span><span className="font-semibold text-white">Wallet Address:</span> Your connected wallet address for transaction processing</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                <span><span className="font-semibold text-white">Transaction History:</span> On-chain transaction data publicly available on the blockchain</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                <span><span className="font-semibold text-white">Network Preferences:</span> Your preferred blockchain network settings</span>
              </li>
            </ul>
          </section>

          <section>
            <h3 className="text-xl font-bold text-white mb-3">5. Managing Cookies</h3>
            <p className="leading-relaxed mb-3">
              You can control and manage cookies in various ways:
            </p>
            <ul className="space-y-2 ml-6">
              <li className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                <span><span className="font-semibold text-white">Browser Settings:</span> Most browsers allow you to refuse or delete cookies through their settings</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                <span><span className="font-semibold text-white">Wallet Settings:</span> You can disconnect your wallet at any time</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                <span><span className="font-semibold text-white">Third-Party Tools:</span> Use browser extensions or privacy tools to manage cookies</span>
              </li>
            </ul>
            <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-4 mt-4">
              <p className="text-sm leading-relaxed">
                <span className="font-semibold text-orange-400">Note:</span> Disabling essential cookies may affect the functionality of our platform and prevent you from using certain features, especially wallet connectivity and transaction processing.
              </p>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-bold text-white mb-3">6. Third-Party Cookies</h3>
            <p className="leading-relaxed">
              We may use third-party services that set cookies on our behalf for analytics and performance monitoring. These third parties include blockchain network providers (Polygon RPC), wallet providers (MetaMask, WalletConnect), and analytics services.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-bold text-white mb-3">7. Updates to This Policy</h3>
            <p className="leading-relaxed">
              We may update this Cookie Policy from time to time to reflect changes in our practices or for legal, regulatory, or operational reasons. We will notify users of any material changes by posting the updated policy on our website with a new "Last Updated" date.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-bold text-white mb-3">8. Contact Us</h3>
            <p className="leading-relaxed">
              If you have questions about our use of cookies or this Cookie Policy, please contact us at:
            </p>
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 mt-3">
              <p className="text-sm">
                <span className="font-semibold text-white">Email:</span> info@yabbaatoken.org<br />
                <span className="font-semibold text-white">Website:</span> https://yabbaatoken.org
              </p>
            </div>
          </section>

          <div className="bg-gradient-to-br from-orange-500/10 to-red-600/10 border border-orange-500/30 rounded-xl p-6 mt-6">
            <h4 className="text-lg font-bold text-white mb-2">Your Consent</h4>
            <p className="text-sm leading-relaxed">
              By continuing to use our website and services, you acknowledge that you have read and understood this Cookie Policy and consent to our use of cookies as described herein.
            </p>
          </div>
        </div>

        <div className="p-6 border-t border-slate-700 bg-slate-900/50">
          <button
            onClick={onClose}
            className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-orange-600 hover:to-red-700 transition"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
}

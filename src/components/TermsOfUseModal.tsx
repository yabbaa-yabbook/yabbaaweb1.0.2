import { X, FileText, CheckCircle, UserCheck, Coins, Shield, AlertTriangle, Copyright, TrendingDown, XCircle, Edit, Gavel, Mail } from 'lucide-react';

interface TermsOfUseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function TermsOfUseModal({ isOpen, onClose }: TermsOfUseModalProps) {
  if (!isOpen) return null;

  const sections = [
    {
      icon: CheckCircle,
      title: "1. Acceptance of Terms",
      content: "By accessing and using the Yabbaa Token platform, you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to these Terms of Use, please do not use our services.",
      highlight: false
    },
    {
      icon: FileText,
      title: "2. Description of Service",
      content: "Yabbaa Token provides a blockchain-based ecosystem designed to promote sustainable and ethical commerce. Our platform includes token transactions, staking mechanisms, merchant partnerships, and analytics tools.",
      highlight: false
    },
    {
      icon: UserCheck,
      title: "3. User Eligibility",
      content: "You must be at least 18 years old to use our services. By using Yabbaa Token, you represent and warrant that you meet this age requirement and have the legal capacity to enter into these Terms of Use.",
      highlight: true
    },
    {
      icon: Edit,
      title: "4. Account Registration",
      content: "To access certain features of our platform, you may need to create an account. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.",
      highlight: false
    },
    {
      icon: Coins,
      title: "5. Token Usage and Transactions",
      content: "YAB tokens can be used for transactions within our ecosystem, staking, and rewards. All token transactions are recorded on the blockchain and are irreversible. You are solely responsible for verifying transaction details before confirming.",
      highlight: true
    },
    {
      icon: TrendingDown,
      title: "6. Staking and Rewards",
      content: "Users may stake YAB tokens to earn rewards. Staking involves locking tokens for a specified period. Reward rates and conditions are subject to change and are not guaranteed.",
      highlight: false
    },
    {
      icon: XCircle,
      title: "7. Prohibited Activities",
      content: "You agree not to engage in any prohibited activities including:",
      items: [
        "Using the service for any illegal purpose or in violation of any laws",
        "Attempting to gain unauthorized access to the platform or other users' accounts",
        "Engaging in fraudulent activities or market manipulation",
        "Using automated systems or bots without authorization",
        "Interfering with the proper functioning of the platform"
      ],
      highlight: true
    },
    {
      icon: Copyright,
      title: "8. Intellectual Property Rights",
      content: "All content, trademarks, logos, and intellectual property on the Yabbaa Token platform are owned by or licensed to us. You may not use, copy, or distribute any content without our prior written permission.",
      highlight: false
    },
    {
      icon: AlertTriangle,
      title: "9. Risk Disclosure",
      content: "Cryptocurrency and blockchain technologies involve significant risks. Token values can be volatile, and you may lose all or part of your investment. You acknowledge and accept these risks.",
      highlight: true
    },
    {
      icon: Shield,
      title: "10. Limitation of Liability",
      content: "To the maximum extent permitted by law, Yabbaa Token shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of or inability to use the service.",
      highlight: false
    },
    {
      icon: Edit,
      title: "11. Modifications to Terms",
      content: "We reserve the right to modify these Terms of Use at any time. Changes will be effective immediately upon posting. Your continued use of the service after changes constitutes acceptance of the modified terms.",
      highlight: false
    },
    {
      icon: XCircle,
      title: "12. Termination",
      content: "We may terminate or suspend your access to the service immediately, without prior notice or liability, for any reason, including breach of these Terms of Use.",
      highlight: false
    },
    {
      icon: Gavel,
      title: "13. Governing Law",
      content: "These Terms of Use shall be governed by and construed in accordance with applicable laws, without regard to conflict of law provisions.",
      highlight: false
    },
    {
      icon: Mail,
      title: "14. Contact Information",
      content: "If you have any questions about these Terms of Use, please contact us through our official communication channels.",
      highlight: false
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <FileText className="w-7 h-7 text-orange-500" />
            <h2 className="text-2xl font-bold text-white">Terms of Use</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-lg transition"
          >
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Header */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-xl p-6">
              <h3 className="text-xl font-bold text-white mb-2">Welcome to Yabbaa Token!</h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                These Terms of Use govern your access to and use of our platform, services, and the Yabbaa Token (YAB).
                By accessing or using our services, you agree to be bound by these terms.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <span className="font-semibold">Last Updated:</span> December 2024
              </div>
            </div>

            {/* Sections */}
            {sections.map((section, idx) => {
              const Icon = section.icon;
              return (
                <div
                  key={idx}
                  className={`border rounded-xl p-6 transition ${
                    section.highlight
                      ? 'bg-gradient-to-br from-orange-500/10 to-red-600/10 border-orange-500/30 hover:from-orange-500/15 hover:to-red-600/15'
                      : 'bg-slate-800/50 border-slate-700 hover:bg-slate-800/70'
                  }`}
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div className={`p-2 rounded-lg ${
                      section.highlight
                        ? 'bg-gradient-to-br from-orange-500/30 to-red-600/30'
                        : 'bg-gradient-to-br from-orange-500/20 to-red-600/20'
                    }`}>
                      <Icon className="w-5 h-5 text-orange-500" />
                    </div>
                    <h3 className="text-lg font-bold text-white">{section.title}</h3>
                  </div>

                  <div className="ml-11">
                    <p className="text-slate-300 text-sm leading-relaxed">{section.content}</p>
                    {section.items && (
                      <ul className="mt-3 space-y-2">
                        {section.items.map((item, itemIdx) => (
                          <li key={itemIdx} className="flex items-start gap-2 text-slate-300 text-sm">
                            <span className="text-orange-500 mt-1">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Important Notice */}
            <div className="bg-gradient-to-br from-red-500/20 to-orange-600/20 border border-red-500/40 rounded-xl p-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-lg font-bold text-white mb-2">Important Notice</h3>
                  <p className="text-slate-200 text-sm leading-relaxed">
                    By continuing to use Yabbaa Token services, you acknowledge that you have read, understood,
                    and agree to be bound by these Terms of Use. If you do not agree with any part of these terms,
                    you must immediately discontinue use of our platform and services.
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center text-slate-400 text-xs">
              <p>© 2024-2025 Yabbaa Token. All rights reserved.</p>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-700 p-6">
          <button
            onClick={onClose}
            className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-orange-600 hover:to-red-700 transition flex items-center justify-center gap-2"
          >
            <CheckCircle className="w-5 h-5" />
            I Agree - Close
          </button>
        </div>
      </div>
    </div>
  );
}

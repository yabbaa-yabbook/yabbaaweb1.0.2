import { X, Shield, Lock, Eye, Globe, Scale, Users } from 'lucide-react';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PrivacyPolicyModal({ isOpen, onClose }: PrivacyPolicyModalProps) {
  if (!isOpen) return null;

  const sections = [
    {
      icon: Shield,
      title: "1. Information We Collect",
      content: [
        { subtitle: "Personal Information", text: "We collect wallet addresses, email addresses, contact information, and transaction data when you interact with our platform." },
        { subtitle: "Automatically Collected", text: "Device information, IP address, browser type, usage data, and cookies for enhanced user experience." },
        { subtitle: "Blockchain Data", text: "All YAB token transactions are recorded on the Polygon blockchain and are publicly accessible, including transaction amounts, wallet addresses, and timestamps." }
      ]
    },
    {
      icon: Eye,
      title: "2. How We Use Your Information",
      content: [
        { text: "Service Delivery - Provide, maintain, and improve our Services" },
        { text: "Transaction Processing - Facilitate YAB token transactions and staking" },
        { text: "Communication - Respond to inquiries and provide customer support" },
        { text: "Analytics - Analyze usage patterns and improve user experience" },
        { text: "Security - Detect and prevent fraud and technical problems" },
        { text: "Compliance - Meet legal obligations and regulatory requirements" }
      ]
    },
    {
      icon: Users,
      title: "3. How We Share Your Information",
      content: [
        { subtitle: "We Do Not Sell Your Data", text: "We never sell, trade, or rent your personal information to third parties." },
        { subtitle: "Service Providers", text: "Trusted partners who assist with hosting, analytics, and customer support under strict confidentiality agreements." },
        { subtitle: "Legal Requirements", text: "We may disclose information when required by law or to protect our rights and prevent illegal activities." },
        { subtitle: "Blockchain Transparency", text: "All YAB transactions are publicly recorded on the Polygon blockchain." }
      ]
    },
    {
      icon: Lock,
      title: "4. Data Security",
      content: [
        { text: "End-to-end encryption of sensitive data in transit and at rest" },
        { text: "SSL technology for secure connections" },
        { text: "Regular security audits and assessments" },
        { text: "Access controls and authentication mechanisms" },
        { text: "Smart contract security audits by reputable third parties" },
        { text: "Note: No method is 100% secure. We strive to protect your information but cannot guarantee absolute security." }
      ]
    },
    {
      icon: Scale,
      title: "5. Your Rights and Choices",
      content: [
        { subtitle: "Access and Correction", text: "You have the right to access and correct your personal information." },
        { subtitle: "Data Deletion", text: "Request deletion of your personal information (blockchain data cannot be deleted)." },
        { subtitle: "Opt-Out", text: "Unsubscribe from marketing communications at any time." },
        { subtitle: "Cookies Control", text: "Manage cookies through your browser settings." },
        { subtitle: "GDPR Rights (EU)", text: "Additional rights for European users including data portability and right to object." },
        { subtitle: "CCPA Rights (California)", text: "California residents have the right to know, delete, and opt-out." }
      ]
    },
    {
      icon: Globe,
      title: "6. International & Special Considerations",
      content: [
        { subtitle: "International Transfers", text: "Your data may be transferred globally. By using our Services, you consent to these transfers." },
        { subtitle: "Children's Privacy", text: "Our Services are not for individuals under 18. We don't knowingly collect children's information." },
        { subtitle: "Wallet Connections", text: "We never store private keys or seed phrases. You maintain full control of your assets." },
        { subtitle: "Smart Contracts", text: "All interactions are recorded on the public blockchain and cannot be deleted or modified." },
        { subtitle: "Cookie Types", text: "Essential, Analytics, Preference, and Marketing cookies to enhance your experience." }
      ]
    },
    {
      icon: Shield,
      title: "7. Contact & Updates",
      content: [
        { subtitle: "Contact Us", text: "Email: privacy@yabbaatoken.com | Website: yabbaatoken.com/contact" },
        { subtitle: "Policy Updates", text: "We may update this policy periodically. Continued use constitutes acceptance of changes." },
        { subtitle: "Data Retention", text: "Information retained as necessary to fulfill purposes or as required by law." },
        { subtitle: "Dispute Resolution", text: "Resolved per our Terms of Service. EU residents may lodge complaints with local authorities." }
      ]
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <Shield className="w-7 h-7 text-orange-500" />
            <h2 className="text-2xl font-bold text-white">Privacy Policy</h2>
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
              <h3 className="text-xl font-bold text-white mb-2">Yabbaa Token (YAB)</h3>
              <p className="text-slate-300 text-sm mb-4">
                We are committed to protecting your privacy and ensuring the security of your personal information.
                This Privacy Policy explains how we collect, use, disclose, and safeguard your information.
              </p>
              <div className="flex flex-wrap gap-4 text-xs text-slate-400">
                <div>
                  <span className="font-semibold">Effective Date:</span> December 2, 2025
                </div>
                <div>
                  <span className="font-semibold">Last Updated:</span> December 2, 2025
                </div>
              </div>
            </div>

            {/* Sections */}
            {sections.map((section, idx) => {
              const Icon = section.icon;
              return (
                <div key={idx} className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:bg-slate-800/70 transition">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="p-2 bg-gradient-to-br from-orange-500/20 to-red-600/20 rounded-lg">
                      <Icon className="w-5 h-5 text-orange-500" />
                    </div>
                    <h3 className="text-lg font-bold text-white">{section.title}</h3>
                  </div>

                  <div className="space-y-3 ml-11">
                    {section.content.map((item, itemIdx) => (
                      <div key={itemIdx}>
                        {'subtitle' in item && item.subtitle && (
                          <h4 className="font-semibold text-white text-sm mb-1">{item.subtitle}</h4>
                        )}
                        <p className="text-slate-300 text-sm leading-relaxed">{item.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Acknowledgment */}
            <div className="bg-gradient-to-br from-orange-500/10 to-red-600/10 border border-orange-500/30 rounded-xl p-6">
              <h3 className="text-lg font-bold text-white mb-2">Acknowledgment</h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                By using Yabbaa Token (YAB) Services, you acknowledge that you have read, understood,
                and agree to be bound by this Privacy Policy.
              </p>
              <p className="text-slate-400 text-xs mt-4">© 2025 Yabbaa Token. All rights reserved.</p>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-700 p-6">
          <button
            onClick={onClose}
            className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-orange-600 hover:to-red-700 transition"
          >
            I Understand - Close
          </button>
        </div>
      </div>
    </div>
  );
}

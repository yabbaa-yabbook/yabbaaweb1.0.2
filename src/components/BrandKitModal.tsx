import { X, Download, Palette, FileImage, Type, Copy, Check } from 'lucide-react';
import { useState } from 'react';

interface BrandKitModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function BrandKitModal({ isOpen, onClose }: BrandKitModalProps) {
  const [copiedColor, setCopiedColor] = useState<string | null>(null);

  if (!isOpen) return null;

  const colors = [
    { name: 'Primary Orange', hex: '#F97316', rgb: 'rgb(249, 115, 22)', usage: 'Main brand color, CTA buttons' },
    { name: 'Primary Red', hex: '#DC2626', rgb: 'rgb(220, 38, 38)', usage: 'Gradient accents, highlights' },
    { name: 'Background Dark', hex: '#0F172A', rgb: 'rgb(15, 23, 42)', usage: 'Main background' },
    { name: 'Background Light', hex: '#1E293B', rgb: 'rgb(30, 41, 59)', usage: 'Cards, containers' },
    { name: 'Text White', hex: '#FFFFFF', rgb: 'rgb(255, 255, 255)', usage: 'Primary text' },
    { name: 'Text Gray', hex: '#94A3B8', rgb: 'rgb(148, 163, 184)', usage: 'Secondary text' },
    { name: 'Success Green', hex: '#10B981', rgb: 'rgb(16, 185, 129)', usage: 'Success states' },
    { name: 'Border Gray', hex: '#334155', rgb: 'rgb(51, 65, 85)', usage: 'Borders, dividers' },
  ];

  const logos = [
    { name: 'Full Logo (PNG)', file: 'mt_cat_white-removebg-preview.png', size: 'Vector', type: 'PNG' },
    { name: 'Logo Icon Only', file: 'mt_cat_white-removebg-preview.png', size: 'Vector', type: 'PNG' },
  ];

  const typography = [
    { name: 'Headings', font: 'Inter', weight: 'Bold (700)', size: '2xl-4xl' },
    { name: 'Body Text', font: 'Inter', weight: 'Regular (400)', size: 'base' },
    { name: 'Subheadings', font: 'Inter', weight: 'Semibold (600)', size: 'lg-xl' },
    { name: 'Buttons', font: 'Inter', weight: 'Semibold (600)', size: 'base' },
  ];

  const copyToClipboard = (text: string, colorName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedColor(colorName);
    setTimeout(() => setCopiedColor(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-slate-900 rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden border border-slate-700 shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-orange-500/20 to-red-600/20 w-12 h-12 rounded-xl flex items-center justify-center">
              <Palette className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Yabbaa Token Brand Kit</h2>
              <p className="text-sm text-slate-400">Official brand assets and guidelines</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-lg transition text-slate-400 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-160px)]">
          <div className="bg-gradient-to-br from-orange-500/10 to-red-600/10 border border-orange-500/30 rounded-xl p-6 mb-8">
            <h3 className="text-lg font-bold text-white mb-2">Usage Guidelines</h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              These brand assets are provided for partners, media, and community members. Please maintain the integrity of our brand by following these guidelines. Do not modify colors, stretch logos, or use unofficial variations.
            </p>
          </div>

          <section className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-br from-orange-500/20 to-red-600/20 rounded-lg">
                <Palette className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white">Brand Colors</h3>
                <p className="text-sm text-slate-400">Official color palette for Yabbaa Token</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {colors.map((color) => (
                <div key={color.name} className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 hover:border-orange-500/50 transition group">
                  <div className="flex items-start gap-4">
                    <div
                      className="w-16 h-16 rounded-lg border-2 border-slate-600 flex-shrink-0"
                      style={{ backgroundColor: color.hex }}
                    ></div>
                    <div className="flex-1">
                      <h4 className="text-white font-semibold mb-2">{color.name}</h4>
                      <div className="space-y-2">
                        <button
                          onClick={() => copyToClipboard(color.hex, `${color.name}-hex`)}
                          className="flex items-center gap-2 text-sm text-slate-400 hover:text-orange-400 transition"
                        >
                          {copiedColor === `${color.name}-hex` ? (
                            <Check className="w-4 h-4 text-green-500" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                          <span className="font-mono">{color.hex}</span>
                        </button>
                        <button
                          onClick={() => copyToClipboard(color.rgb, `${color.name}-rgb`)}
                          className="flex items-center gap-2 text-sm text-slate-400 hover:text-orange-400 transition"
                        >
                          {copiedColor === `${color.name}-rgb` ? (
                            <Check className="w-4 h-4 text-green-500" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                          <span className="font-mono">{color.rgb}</span>
                        </button>
                      </div>
                      <p className="text-xs text-slate-500 mt-2">{color.usage}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-br from-orange-500/20 to-red-600/20 rounded-lg">
                <FileImage className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white">Logo Assets</h3>
                <p className="text-sm text-slate-400">Download official Yabbaa Token logos</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {logos.map((logo) => (
                <div key={logo.name} className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-orange-500/50 transition">
                  <div className="bg-slate-900 rounded-lg p-8 mb-4 flex items-center justify-center">
                    <img
                      src={`/${logo.file}`}
                      alt={logo.name}
                      className="w-24 h-24 object-contain"
                    />
                  </div>
                  <h4 className="text-white font-semibold mb-2">{logo.name}</h4>
                  <div className="flex items-center gap-4 text-sm text-slate-400 mb-4">
                    <span>{logo.type}</span>
                    <span>•</span>
                    <span>{logo.size}</span>
                  </div>
                  <button className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:from-orange-600 hover:to-red-700 transition flex items-center justify-center gap-2">
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                </div>
              ))}
            </div>

            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
              <h4 className="text-white font-semibold mb-3">Logo Usage Guidelines</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                  <span>Maintain minimum clear space of 20px around the logo</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                  <span>Do not modify logo colors or proportions</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                  <span>Use white logo on dark backgrounds</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                  <span>Minimum display size: 32x32 pixels</span>
                </li>
              </ul>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-br from-orange-500/20 to-red-600/20 rounded-lg">
                <Type className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white">Typography</h3>
                <p className="text-sm text-slate-400">Font specifications and usage</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {typography.map((typo) => (
                <div key={typo.name} className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 hover:border-orange-500/50 transition">
                  <h4 className="text-white font-semibold mb-3">{typo.name}</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Font Family:</span>
                      <span className="text-white font-mono">{typo.font}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Font Weight:</span>
                      <span className="text-white">{typo.weight}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Font Size:</span>
                      <span className="text-white">{typo.size}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 mt-4">
              <p className="text-sm text-slate-400">
                <span className="text-white font-semibold">Primary Font:</span> Inter is our primary typeface. It provides excellent readability and a modern, professional appearance across all platforms. Available on Google Fonts.
              </p>
            </div>
          </section>
        </div>

        <div className="p-6 border-t border-slate-700 bg-slate-900/50">
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => window.open('/mt_cat_white-removebg-preview.png', '_blank')}
              className="flex-1 bg-gradient-to-r from-orange-500 to-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-orange-600 hover:to-red-700 transition flex items-center justify-center gap-2"
            >
              <Download className="w-5 h-5" />
              <span>Download Complete Brand Kit</span>
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-slate-800 text-white px-6 py-3 rounded-lg font-semibold hover:bg-slate-700 transition border border-slate-700"
            >
              Close
            </button>
          </div>
          <p className="text-xs text-slate-500 text-center mt-4">
            For custom requests or brand partnership inquiries, contact us at info@yabbaatoken.org
          </p>
        </div>
      </div>
    </div>
  );
}

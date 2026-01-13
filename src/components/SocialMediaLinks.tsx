import { Twitter, Send, MessageCircle, Github, Youtube, Instagram } from 'lucide-react';

interface SocialMediaLinksProps {
  isDark: boolean;
  size?: 'sm' | 'md' | 'lg';
  showLabels?: boolean;
}

export default function SocialMediaLinks({ isDark, size = 'md', showLabels = false }: SocialMediaLinksProps) {
  const socials = [
    {
      name: 'Twitter',
      icon: Twitter,
      url: 'https://twitter.com/yabbaatoken',
      color: 'from-blue-400 to-blue-600',
      followers: '25.4K'
    },
    {
      name: 'Telegram',
      icon: Send,
      url: 'https://t.me/yabbaatoken',
      color: 'from-blue-500 to-cyan-500',
      followers: '18.2K'
    },
    {
      name: 'Discord',
      icon: MessageCircle,
      url: 'https://discord.gg/yabbaatoken',
      color: 'from-indigo-500 to-purple-600',
      followers: '12.8K'
    },
    {
      name: 'GitHub',
      icon: Github,
      url: 'https://github.com/yabbaatoken',
      color: 'from-slate-700 to-slate-900',
      followers: '3.4K'
    },
    {
      name: 'YouTube',
      icon: Youtube,
      url: 'https://youtube.com/@yabbaatoken',
      color: 'from-red-500 to-red-700',
      followers: '8.9K'
    },
    {
      name: 'Instagram',
      icon: Instagram,
      url: 'https://instagram.com/yabbaatoken',
      color: 'from-pink-500 via-purple-500 to-orange-500',
      followers: '14.3K'
    }
  ];

  const sizeClasses = {
    sm: 'w-10 h-10',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  };

  const iconSizeClasses = {
    sm: 'w-5 h-5',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  if (!showLabels) {
    return (
      <div className="flex flex-wrap gap-3 justify-center">
        {socials.map((social) => {
          const Icon = social.icon;
          return (
            <a
              key={social.name}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`${sizeClasses[size]} rounded-full bg-gradient-to-r ${social.color} flex items-center justify-center text-white transition-all hover:scale-110 hover:shadow-lg group relative`}
            >
              <Icon className={iconSizeClasses[size]} />
              <div className={`absolute -top-12 left-1/2 -translate-x-1/2 px-3 py-1 rounded-lg text-sm font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none ${
                isDark ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'
              } shadow-lg`}>
                {social.name}
              </div>
            </a>
          );
        })}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {socials.map((social) => {
        const Icon = social.icon;
        return (
          <a
            key={social.name}
            href={social.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`p-6 rounded-2xl transition-all hover:scale-105 group ${
              isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200'
            } shadow-lg hover:shadow-xl`}
          >
            <div className={`w-14 h-14 rounded-full bg-gradient-to-r ${social.color} flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform`}>
              <Icon className="w-7 h-7" />
            </div>
            <h3 className={`text-lg font-bold mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {social.name}
            </h3>
            <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              {social.followers} Followers
            </p>
            <div className={`mt-3 inline-flex items-center text-sm font-semibold bg-gradient-to-r ${social.color} bg-clip-text text-transparent`}>
              Takip Et →
            </div>
          </a>
        );
      })}
    </div>
  );
}

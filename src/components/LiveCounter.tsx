import { useEffect, useState } from 'react';
import { TreePine, Waves, Wind, TrendingUp } from 'lucide-react';

interface CounterProps {
  targetValue: number;
  duration?: number;
}

function AnimatedCounter({ targetValue, duration = 2000 }: CounterProps) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number;
    let animationFrame: number;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = (currentTime - startTime) / duration;

      if (progress < 1) {
        setCount(Math.floor(targetValue * progress));
        animationFrame = requestAnimationFrame(animate);
      } else {
        setCount(targetValue);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrame);
  }, [targetValue, duration]);

  return <span>{count.toLocaleString()}</span>;
}

export default function LiveCounter() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    const element = document.getElementById('live-counter');
    if (element) {
      observer.observe(element);
    }

    return () => {
      if (element) {
        observer.unobserve(element);
      }
    };
  }, []);

  const stats = [
    {
      icon: TreePine,
      value: 18943,
      label: 'Trees Planted',
      color: 'from-green-500 to-emerald-600',
      bgColor: 'from-green-500/20 to-emerald-600/20',
      textColor: 'text-green-400'
    },
    {
      icon: Waves,
      value: 3856,
      label: 'Ocean Plastic Removed (kg)',
      color: 'from-blue-500 to-cyan-600',
      bgColor: 'from-blue-500/20 to-cyan-600/20',
      textColor: 'text-blue-400'
    },
    {
      icon: Wind,
      value: 1247,
      label: 'CO₂ Offset (tons)',
      color: 'from-orange-500 to-amber-600',
      bgColor: 'from-orange-500/20 to-amber-600/20',
      textColor: 'text-orange-400'
    },
    {
      icon: TrendingUp,
      value: 2847562,
      label: 'Total Donated ($)',
      color: 'from-green-500 to-emerald-600',
      bgColor: 'from-green-500/20 to-emerald-600/20',
      textColor: 'text-green-400',
      prefix: '$'
    }
  ];

  return (
    <section id="live-counter" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center space-x-2 bg-green-500/10 border border-green-500/30 rounded-full px-4 py-2 mb-6">
            <div className="relative">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-ping absolute"></div>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
            <span className="text-green-400 text-sm font-medium">Live Impact Counter</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Real-Time Environmental Impact
          </h2>
          <p className="text-xl text-slate-400 max-w-3xl mx-auto">
            Every YAB transaction creates measurable positive change. Watch our impact grow in real-time.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={index}
                className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 hover:border-green-500/50 transition group"
              >
                <div className={`bg-gradient-to-br ${stat.bgColor} w-14 h-14 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition`}>
                  <Icon className={`w-7 h-7 ${stat.textColor}`} />
                </div>
                <div className={`text-4xl font-bold ${stat.textColor} mb-2`}>
                  {isVisible ? (
                    <>
                      {stat.prefix}
                      <AnimatedCounter targetValue={stat.value} />
                    </>
                  ) : (
                    '0'
                  )}
                </div>
                <div className="text-slate-400 text-sm">{stat.label}</div>
                <div className="mt-4 flex items-center text-xs text-green-400">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  <span>+12% this month</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 bg-gradient-to-br from-green-500/10 to-emerald-600/10 border border-green-500/30 rounded-2xl p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold text-white mb-2">
                {isVisible ? <AnimatedCounter targetValue={247} /> : '0'}
              </div>
              <div className="text-slate-400 text-sm">Active Merchants</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white mb-2">
                {isVisible ? <AnimatedCounter targetValue={15842} /> : '0'}
              </div>
              <div className="text-slate-400 text-sm">Community Members</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white mb-2">
                {isVisible ? <AnimatedCounter targetValue={98743} /> : '0'}
              </div>
              <div className="text-slate-400 text-sm">Total Transactions</div>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-slate-500 text-sm">
            Last updated: Just now • All data verified on-chain •
            <a href="#" className="text-green-400 hover:text-green-300 ml-1">View Transparency Report</a>
          </p>
        </div>
      </div>
    </section>
  );
}

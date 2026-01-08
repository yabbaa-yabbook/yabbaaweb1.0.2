import { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  isDark: boolean;
}

export default function StatCard({ label, value, icon, change, trend, isDark }: StatCardProps) {
  const bgColor = isDark ? 'bg-slate-800/50' : 'bg-white';
  const textColor = isDark ? 'text-slate-300' : 'text-slate-600';
  const valueColor = isDark ? 'text-white' : 'text-slate-900';

  const trendColor = {
    up: 'text-green-500',
    down: 'text-red-500',
    neutral: 'text-slate-400',
  }[trend || 'neutral'];

  return (
    <div className={`${bgColor} rounded-xl p-6 border ${isDark ? 'border-slate-700' : 'border-slate-200'} transition-all duration-300 hover:shadow-lg`}>
      <div className="flex items-start justify-between">
        <div>
          <p className={`text-sm font-medium ${textColor} mb-2`}>{label}</p>
          <p className={`text-3xl font-bold ${valueColor}`}>{value}</p>
          {change && (
            <p className={`text-sm font-medium mt-2 ${trendColor}`}>{change}</p>
          )}
        </div>
        <div className={`p-3 rounded-lg ${isDark ? 'bg-slate-700/50' : 'bg-slate-100'}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

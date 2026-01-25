import { PieChart } from 'lucide-react';

export default function Portfolios() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <PieChart className="w-8 h-8 text-primary-500" />
        <h1 className="text-3xl font-bold text-white">Portföylerim</h1>
      </div>

      <div className="bg-slate-800 rounded-xl p-8 border border-slate-700 text-center">
        <PieChart className="w-16 h-16 text-slate-600 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-white mb-2">Yakında</h2>
        <p className="text-slate-400">Portföy yönetimi özellikleri yakında eklenecek.</p>
      </div>
    </div>
  );
}

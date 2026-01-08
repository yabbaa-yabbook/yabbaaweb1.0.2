import { Globe } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="relative group">
      <button className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 hover:border-green-500/50 transition text-white">
        <Globe className="w-4 h-4" />
        <span className="text-sm font-medium">{language.toUpperCase()}</span>
      </button>

      <div className="absolute right-0 mt-2 w-40 bg-slate-800 border border-slate-700 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
        <button
          onClick={() => setLanguage('en')}
          className={`w-full px-4 py-2 text-left text-sm hover:bg-slate-700 transition rounded-t-lg ${
            language === 'en' ? 'text-green-500 font-semibold' : 'text-slate-300'
          }`}
        >
          English
        </button>
        <button
          onClick={() => setLanguage('tr')}
          className={`w-full px-4 py-2 text-left text-sm hover:bg-slate-700 transition ${
            language === 'tr' ? 'text-green-500 font-semibold' : 'text-slate-300'
          }`}
        >
          Türkçe
        </button>
        <button
          onClick={() => setLanguage('de')}
          className={`w-full px-4 py-2 text-left text-sm hover:bg-slate-700 transition ${
            language === 'de' ? 'text-green-500 font-semibold' : 'text-slate-300'
          }`}
        >
          Deutsch
        </button>
        <button
          onClick={() => setLanguage('es')}
          className={`w-full px-4 py-2 text-left text-sm hover:bg-slate-700 transition ${
            language === 'es' ? 'text-green-500 font-semibold' : 'text-slate-300'
          }`}
        >
          Español
        </button>
        <button
          onClick={() => setLanguage('fr')}
          className={`w-full px-4 py-2 text-left text-sm hover:bg-slate-700 transition rounded-b-lg ${
            language === 'fr' ? 'text-green-500 font-semibold' : 'text-slate-300'
          }`}
        >
          Français
        </button>
      </div>
    </div>
  );
}

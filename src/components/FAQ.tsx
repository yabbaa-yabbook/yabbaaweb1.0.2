import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

interface FAQProps {
  isDark: boolean;
}

export default function FAQ({ isDark }: FAQProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: 'Yabbaa Token nedir?',
      answer: 'Yabbaa Token (YAB), sürdürülebilir alışveriş alışkanlıklarını teşvik eden ve kullanıcıları çevre dostu davranışlar için ödüllendiren bir kripto para birimidir. Polygon blockchain üzerinde çalışan ERC-20 standardında bir tokendir.'
    },
    {
      question: 'Nasıl token satın alabilirim?',
      answer: 'Presale sayfamızdan Ethereum, USDT veya kredi kartı ile token satın alabilirsiniz. Presale bitiminden sonra tokenlarınız otomatik olarak cüzdanınıza gönderilecektir. Ayrıca presale sonrası DEX ve CEX borsalarından da satın alabilirsiniz.'
    },
    {
      question: 'Staking nasıl çalışır?',
      answer: 'YAB tokenlarınızı staking platformumuzda kilitleyerek yıllık %120\'ye varan ödüller kazanabilirsiniz. 30, 90 veya 180 günlük staking seçenekleri mevcuttur. Süre ne kadar uzun olursa ödül oranı o kadar yüksek olur.'
    },
    {
      question: 'Token vergilendirmesi nedir?',
      answer: 'Alış işlemlerinde %2 (likidite ve marketing), satış işlemlerinde %3 (likidite, marketing ve yakma) vergi uygulanır. Staking ve transfer işlemlerinde vergi yoktur.'
    },
    {
      question: 'Tokenlar ne zaman dağıtılacak?',
      answer: 'Presale katılımcılarının tokenları, presale bitiminden 48 saat sonra otomatik olarak wallet adreslerine gönderilecektir. Takım ve ekosistem tokenları için vesting programı uygulanacaktır.'
    },
    {
      question: 'Hangi cüzdanları kullanabilirim?',
      answer: 'MetaMask, Trust Wallet, Coinbase Wallet ve diğer tüm ERC-20 uyumlu cüzdanları kullanabilirsiniz. Platform Polygon ağında çalıştığı için cüzdanınızda Polygon ağını eklemeniz gerekir.'
    },
    {
      question: 'Referans sistemi nasıl çalışır?',
      answer: 'Referans kodunuzu arkadaşlarınızla paylaşın. Onlar token satın aldığında hem siz hem de arkadaşınız ekstra %5 bonus kazanırsınız. Referans kazançlarınız otomatik olarak hesabınıza eklenir.'
    },
    {
      question: 'Token güvenli mi?',
      answer: 'Evet, smart contractlarımız bağımsız güvenlik firmaları tarafından denetlenmiştir. Kod açık kaynaklıdır ve GitHub\'da incelenebilir. Ayrıca likidite havuzları kilitlenerek rug pull riski ortadan kaldırılmıştır.'
    },
    {
      question: 'Listeleme planları nelerdir?',
      answer: 'Q3 2026\'da Uniswap ve PancakeSwap gibi DEX\'lerde, Q4 2026\'da ise ilk CEX listelemeleri planlanmaktadır. CoinGecko ve CoinMarketCap listelemeleri de yol haritamızda yer almaktadır.'
    },
    {
      question: 'Nasıl destek alabilirim?',
      answer: 'Telegram ve Discord topluluklarımıza katılarak 7/24 destek alabilirsiniz. Ayrıca support@yabbaatoken.com adresinden bizimle iletişime geçebilirsiniz.'
    }
  ];

  return (
    <div className={`py-20 px-4 ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-orange-500 to-red-600 text-white text-sm font-semibold mb-4">
            <HelpCircle className="w-4 h-4" />
            Sıkça Sorulan Sorular
          </div>
          <h2 className={`text-4xl md:text-5xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            <span className="bg-gradient-to-r from-orange-500 via-red-500 to-orange-600 bg-clip-text text-transparent">
              Sorularınızın
            </span> Cevapları
          </h2>
          <p className={`text-lg ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            Merak ettiklerinizi burada bulabilirsiniz
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className={`rounded-2xl overflow-hidden transition-all ${
                isDark ? 'bg-slate-800 border border-slate-700' : 'bg-slate-50 border border-slate-200'
              } ${openIndex === i ? 'shadow-xl' : 'shadow-lg'}`}
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full p-6 flex items-center justify-between text-left transition-colors hover:bg-slate-700/30"
              >
                <span className={`text-lg font-semibold pr-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {faq.question}
                </span>
                <ChevronDown
                  className={`w-6 h-6 flex-shrink-0 transition-transform ${
                    openIndex === i ? 'rotate-180' : ''
                  } ${isDark ? 'text-orange-400' : 'text-orange-500'}`}
                />
              </button>
              <div
                className={`overflow-hidden transition-all duration-300 ${
                  openIndex === i ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                }`}
              >
                <div className={`p-6 pt-0 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {faq.answer}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className={`mt-12 p-8 rounded-2xl text-center ${
          isDark ? 'bg-slate-800 border border-slate-700' : 'bg-gradient-to-br from-orange-50 to-red-50 border border-orange-200'
        }`}>
          <h3 className={`text-2xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Başka sorularınız mı var?
          </h3>
          <p className={`mb-6 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            Destek ekibimiz size yardımcı olmaktan mutluluk duyar
          </p>
          <button className="px-8 py-4 rounded-xl font-semibold transition-all transform hover:scale-105 bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg hover:shadow-xl">
            Bizimle İletişime Geçin
          </button>
        </div>
      </div>
    </div>
  );
}

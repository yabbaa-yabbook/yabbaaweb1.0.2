import { useState, useEffect } from 'react';
import { MapPin, Store, Star, Phone, Clock, Navigation } from 'lucide-react';
import MerchantRegistrationModal from '../components/MerchantRegistrationModal';
import { supabase } from '../lib/supabase';

interface Merchant {
  id: string;
  business_name: string;
  category: string;
  address: string;
  city: string;
  rating: number;
  hours: string;
  phone: string;
  lat: number;
  lng: number;
}

export default function MerchantMap() {
  const [selectedCity, setSelectedCity] = useState('İzmir');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [merchants, setMerchants] = useState<Merchant[]>([]);

  useEffect(() => {
    loadMerchants();
  }, []);

  const loadMerchants = async () => {
    try {
      const { data, error } = await supabase
        .from('merchants')
        .select('id, business_name, category, address, city, rating, hours, phone, lat, lng')
        .eq('status', 'approved')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) {
        setMerchants(data as Merchant[]);
      }
    } catch (error) {
      console.error('Error loading merchants:', error);
    }
  };

  const fallbackMerchants: Merchant[] = [
    {
      id: '1',
      business_name: 'Organik Pazar Alsancak',
      category: 'Organic Grocery',
      address: 'Kıbrıs Şehitleri Cad. No:142',
      city: 'İzmir',
      rating: 4.9,
      hours: '08:00 - 20:00',
      phone: '+90 232 421 5678',
      lat: 38.4192,
      lng: 27.1287
    },
    {
      id: '2',
      business_name: 'Yeşil Kahve Kordon',
      category: 'Café',
      address: 'Kordon Boyu No:88',
      city: 'İzmir',
      rating: 4.8,
      hours: '07:00 - 23:00',
      phone: '+90 232 463 4521',
      lat: 38.4385,
      lng: 27.1453
    },
    {
      id: '3',
      business_name: 'Sürdürülebilir Moda Butik',
      category: 'Fashion',
      address: 'Şair Eşref Bulvarı No:34',
      city: 'İzmir',
      rating: 5.0,
      hours: '10:00 - 19:00',
      phone: '+90 232 445 6789',
      lat: 38.4237,
      lng: 27.1428
    },
    {
      id: '4',
      business_name: 'Vegan Lezzet Lokali',
      category: 'Restaurant',
      address: 'Cumhuriyet Bulvarı No:156',
      city: 'İstanbul',
      rating: 4.7,
      hours: '11:00 - 22:00',
      phone: '+90 212 234 5678',
      lat: 41.0082,
      lng: 28.9784
    },
    {
      id: '5',
      business_name: 'Eko Market Kadıköy',
      category: 'Retail',
      address: 'Moda Caddesi No:67',
      city: 'İstanbul',
      rating: 4.9,
      hours: '09:00 - 20:00',
      phone: '+90 216 345 7890',
      lat: 40.9877,
      lng: 29.0260
    },
    {
      id: '6',
      business_name: 'Organik Yaşam Market',
      category: 'Organic Grocery',
      address: 'Tunalı Hilmi Cad. No:89',
      city: 'Ankara',
      rating: 4.8,
      hours: '08:30 - 20:30',
      phone: '+90 312 456 7890',
      lat: 39.9208,
      lng: 32.8541
    },
    {
      id: '7',
      business_name: 'Deniz Kenarı Cafe',
      category: 'Café',
      address: 'Atatürk Bulvarı No:45',
      city: 'Didim',
      rating: 4.9,
      hours: '07:00 - 01:00',
      phone: '+90 256 811 2345',
      lat: 37.3702,
      lng: 27.2668
    },
    {
      id: '8',
      business_name: 'Yeşil Bodrum Bistro',
      category: 'Restaurant',
      address: 'Neyzen Tevfik Cad. No:23',
      city: 'Bodrum',
      rating: 4.8,
      hours: '12:00 - 00:00',
      phone: '+90 252 313 4567',
      lat: 37.0344,
      lng: 27.4305
    },
    {
      id: '9',
      business_name: 'Eko Butik Bodrum',
      category: 'Fashion',
      address: 'Cumhuriyet Cad. No:112',
      city: 'Bodrum',
      rating: 4.7,
      hours: '10:00 - 22:00',
      phone: '+90 252 316 7890',
      lat: 37.0359,
      lng: 27.4305
    },
    {
      id: '10',
      business_name: 'Doğal Ürünler Mağazası',
      category: 'Retail',
      address: 'Mithatpaşa Caddesi No:178',
      city: 'İzmir',
      rating: 4.8,
      hours: '09:00 - 19:00',
      phone: '+90 232 484 3210',
      lat: 38.4127,
      lng: 27.1384
    },
    {
      id: '11',
      business_name: 'Yeşil Bisiklet Atölyesi',
      category: 'Services',
      address: 'Kültür Mahallesi No:56',
      city: 'İzmir',
      rating: 4.9,
      hours: '10:00 - 18:00',
      phone: '+90 232 489 5678',
      lat: 38.4089,
      lng: 27.1256
    },
    {
      id: '12',
      business_name: 'Organik Kahve Evi',
      category: 'Café',
      address: 'Çankaya Caddesi No:44',
      city: 'Ankara',
      rating: 4.7,
      hours: '08:00 - 22:00',
      phone: '+90 312 468 9012',
      lat: 39.9187,
      lng: 32.8597
    },
    {
      id: '13',
      business_name: 'Sevimli Patiler Petshop',
      category: 'Petshop',
      address: 'Mustafa Kemal Sahil Bulvarı No:234',
      city: 'İzmir',
      rating: 4.8,
      hours: '09:00 - 21:00',
      phone: '+90 232 456 7891',
      lat: 38.4289,
      lng: 27.1389
    },
    {
      id: '14',
      business_name: 'Sağlıklı Pati Veteriner Kliniği',
      category: 'Veteriner',
      address: 'Gazi Bulvarı No:145',
      city: 'İzmir',
      rating: 4.9,
      hours: '09:00 - 19:00',
      phone: '+90 232 478 9123',
      lat: 38.4156,
      lng: 27.1312
    },
    {
      id: '15',
      business_name: 'Pati Dostları Petshop',
      category: 'Petshop',
      address: 'Bağdat Caddesi No:289',
      city: 'İstanbul',
      rating: 4.7,
      hours: '10:00 - 20:00',
      phone: '+90 216 378 4567',
      lat: 40.9667,
      lng: 29.0789
    },
    {
      id: '16',
      business_name: 'Veteriner Hayvanlara Şifa',
      category: 'Veteriner',
      address: 'Atatürk Bulvarı No:78',
      city: 'Ankara',
      rating: 4.8,
      hours: '08:30 - 18:30',
      phone: '+90 312 456 1234',
      lat: 39.9234,
      lng: 32.8512
    },
    {
      id: '17',
      business_name: 'Tüylü Dostlar Veteriner Kliniği',
      category: 'Veteriner',
      address: 'Çamlık Mah., 427. Sok., No:17, Didim, Aydın',
      city: 'Didim',
      rating: 4.9,
      hours: '08:00 - 20:00',
      phone: '+90 507 913 0682',
      lat: 37.3689,
      lng: 27.2705
    }
  ];

  const cities = ['İzmir', 'İstanbul', 'Ankara', 'Didim', 'Bodrum'];
  const categories = ['All', 'Organic Grocery', 'Café', 'Restaurant', 'Fashion', 'Retail', 'Services', 'Petshop', 'Veteriner'];

  const displayMerchants = merchants.length > 0 ? merchants : fallbackMerchants;
  const filteredMerchants = displayMerchants.filter(m => m.city === selectedCity);

  return (
    <div className="min-h-screen bg-slate-900 pb-20">
      <div className="pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="mb-12 text-center">
          <div className="inline-flex items-center space-x-2 bg-green-500/10 border border-green-500/30 rounded-full px-4 py-2 mb-6">
            <MapPin className="w-4 h-4 text-green-500" />
            <span className="text-green-400 text-sm font-medium">Yakınınızdaki Tüccarları Bulun</span>
          </div>
          <h1 className="text-5xl font-bold text-white mb-4">Tüccar Haritası</h1>
          <p className="text-xl text-slate-400 max-w-3xl mx-auto">
            Bölgenizdeki Yabbaa Token (YAB) kabul eden yerel işletmeleri keşfedin. Yeşil ticareti destekleyin ve ödüller kazanın.
          </p>
        </div>

        <div className="mb-8 flex flex-wrap gap-3 justify-center">
          {cities.map((city) => (
            <button
              key={city}
              onClick={() => setSelectedCity(city)}
              className={`px-6 py-3 rounded-lg font-medium transition ${
                selectedCity === city
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white'
                  : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {city}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 h-[600px] relative">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <MapPin className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-white mb-2">İnteraktif Harita</h3>
                  <p className="text-slate-400">{selectedCity} bölgesindeki tüccar lokasyonları</p>
                  <div className="mt-8 grid grid-cols-2 gap-4 max-w-md mx-auto">
                    {filteredMerchants.slice(0, 4).map((merchant) => (
                      <div key={merchant.id} className="relative">
                        <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-3 hover:border-green-500/50 transition">
                          <Store className="w-8 h-8 text-green-500 mb-2" />
                          <div className="text-sm font-semibold text-white truncate">{merchant.business_name}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 max-h-[600px] overflow-y-auto custom-scrollbar">
            <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
              {categories.map((category) => (
                <button
                  key={category}
                  className="px-3 py-1 rounded-lg text-sm font-medium bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-800 transition whitespace-nowrap"
                >
                  {category === 'All' ? 'Tümü' : category}
                </button>
              ))}
            </div>

            {filteredMerchants.map((merchant) => (
              <div
                key={merchant.id}
                className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 hover:border-green-500/50 transition cursor-pointer"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start space-x-3">
                    <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Store className="w-6 h-6 text-green-500" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">{merchant.business_name}</h3>
                      <span className="text-xs text-green-400 bg-green-500/10 px-2 py-1 rounded mt-1 inline-block">
                        {merchant.category}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    <span className="text-white font-semibold text-sm">{merchant.rating}</span>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center text-slate-400">
                    <MapPin className="w-4 h-4 mr-2 text-green-500" />
                    {merchant.address}, {merchant.city}
                  </div>
                  <div className="flex items-center text-slate-400">
                    <Clock className="w-4 h-4 mr-2 text-green-500" />
                    {merchant.hours}
                  </div>
                  <div className="flex items-center text-slate-400">
                    <Phone className="w-4 h-4 mr-2 text-green-500" />
                    {merchant.phone}
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <button className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:from-green-600 hover:to-emerald-700 transition flex items-center justify-center space-x-1">
                    <Navigation className="w-4 h-4" />
                    <span>Yol Tarifi Al</span>
                  </button>
                  <button className="px-4 py-2 bg-slate-700 text-white rounded-lg text-sm font-semibold hover:bg-slate-600 transition">
                    Detaylar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 bg-gradient-to-br from-green-500/10 to-emerald-600/10 border border-green-500/30 rounded-2xl p-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">İşletmeniz Listelenmemiş mi?</h2>
          <p className="text-slate-300 mb-6 max-w-2xl mx-auto">
            Büyüyen yeşil tüccar ağımıza katılın ve bugün Yabbaa Token'ı (YAB) kabul etmeye başlayın.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:from-green-600 hover:to-emerald-700 transition"
          >
            İşletmenizi Kaydedin
          </button>
        </div>
      </div>

      <MerchantRegistrationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgb(30 41 59);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgb(71 85 105);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgb(100 116 139);
        }
      `}</style>
    </div>
  );
}

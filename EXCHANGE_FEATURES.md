# Yabbaa Exchange - Özellikler ve Kullanım

## Erişim
Exchange platformuna ana sayfadaki **"Exchange"** menü öğesine tıklayarak erişebilirsiniz.
URL: `https://your-domain.com/exchange`

## Ana Özellikler

### 1. Trading Platformu (`/exchange/trading`)
- **Gerçek Zamanlı Fiyatlar**: Binance API üzerinden 100+ kripto para fiyatları
- **Trading Modları**:
  - Simulated Trading (Demo hesap - 10,000 USDT başlangıç bakiyesi)
  - DEX Trading (Gerçek Web3 wallet ile)
- **Emir Tipleri**:
  - Market Order (Anlık alım/satım)
  - Limit Order (Belirli fiyatta emir)
- **Görsel Araçlar**:
  - Fiyat grafikleri (1H, 24H, 7D, 30D)
  - Order Book (Alış/Satış emirleri)
  - Son işlemler
  - Market istatistikleri
- **Favoriler**: Favori kripto paralarınızı işaretleyip hızlı erişim

### 2. Cüzdan (`/exchange/wallet`)
- Simulated cüzdan bakiyesi
- Web3 cüzdan entegrasyonu (MetaMask, WalletConnect)
- Token swap özelliği
- İşlem geçmişi
- Bakiye grafikleri

### 3. Portföyler (`/exchange/portfolios`)
- Birden fazla portföy oluşturma
- Portföy performans takibi
- Kar/zarar hesaplamaları
- Portföy çeşitlendirme analizi

### 4. Sıralama (`/exchange/leaderboard`)
- Toplam kar sıralaması
- Kazanma oranı (win rate)
- İşlem sayısı
- Gerçek zamanlı rekabet

### 5. Fiyat Uyarıları (`/exchange/alerts`)
- Kripto paralar için fiyat uyarıları
- "Üstünde" veya "Altında" koşulları
- Email bildirimleri (opsiyonel)
- Aktif/pasif uyarı yönetimi

### 6. İşlem Geçmişi (`/exchange/history`)
- Tüm alım/satım işlemleriniz
- Kar/zarar detayları
- Filtreleme ve arama
- Excel export

### 7. Projeler (`/exchange/projects`)
- Trending kripto projeler
- Proje detayları ve analizleri
- Yatırım fırsatları

## Veritabanı Yapısı

### Tablolar
- `profiles` - Kullanıcı profilleri
- `wallets` - Simulated ve Web3 cüzdanlar
- `balances` - Token bakiyeleri
- `orders` - Açık ve kapalı emirler
- `trades` - İşlem geçmişi
- `crypto_holdings` - Kripto varlıklar
- `favorites` - Favori kripto paralar
- `price_alerts` - Fiyat uyarıları
- `portfolios` - Portföy listesi
- `portfolio_holdings` - Portföy içerikleri
- `leaderboard` - Liderlik tablosu
- `achievements` - Başarılar ve ödüller
- `competitions` - Trading yarışmaları

## Güvenlik
- Row Level Security (RLS) tüm tablolarda aktif
- Kullanıcılar sadece kendi verilerine erişebilir
- Secure API kullanımı
- Web3 wallet güvenliği

## API Entegrasyonları
- **Binance API**: Gerçek zamanlı fiyatlar, order book, işlemler
- **CoinGecko API**: Kripto para bilgileri ve fiyatlar
- **Uniswap SDK**: DEX trading için

## Başlangıç
1. Ana sayfadan "Exchange" menüsüne tıklayın
2. Hesabınıza giriş yapın (ana uygulama auth'u kullanılır)
3. 10,000 USDT başlangıç bakiyesi ile simulated trading'e başlayın
4. İsterseniz Web3 cüzdanınızı bağlayıp gerçek DEX trading yapın

## Demo Hesap
Her yeni kullanıcıya otomatik olarak:
- 10,000 USDT başlangıç bakiyesi
- Simulated wallet
- Boş portföy

## Önemli Notlar
- Simulated trading gerçek para kullanmaz
- DEX trading için MetaMask veya uyumlu wallet gerekir
- Fiyatlar gerçek zamanlı güncellenir
- Leaderboard her işlemde otomatik güncellenir
- Başarılar kazandıkça bonus ödüller alırsınız

## Gelecek Özellikler (Roadmap)
- Copy Trading
- Sosyal Trading Feeds
- Gelişmiş Teknik Analiz Araçları
- Mobil Uygulama
- Otomatik Trading Botları
- NFT Trading

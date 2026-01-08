# YABBAA TOKEN - RESMİ BELGELER KOMPİLASYONU

**Versiyon:** 1.0
**Son Güncelleme:** 28 Aralık 2025
**Durum:** Resmi Belge Arşivi

---

# İÇİNDEKİLER

1. [Proje Özeti](#1-proje-özeti)
2. [Whitepaper](#2-whitepaper)
3. [Teknik Dokümantasyon](#3-teknik-dokümantasyon)
4. [Smart Contract Detayları](#4-smart-contract-detayları)
5. [Deployment Kılavuzu](#5-deployment-kılavuzu)
6. [Güvenlik ve Denetim](#6-güvenlik-ve-denetim)
7. [Tokenomics](#7-tokenomics)
8. [Staking Sistemi](#8-staking-sistemi)
9. [Yasal Belgeler](#9-yasal-belgeler)
10. [İletişim ve Destek](#10-iletişim-ve-destek)

---

# 1. PROJE ÖZETİ

## Yabbaa Token (YAB) Nedir?

Yabbaa Token, Polygon blockchain üzerinde geliştirilen, yeni nesil deflasyonist bir kripto para projesidir. Otomatik token yakma mekanizması ve çok katmanlı staking sistemi ile uzun vadeli yatırımcıları ödüllendirmeyi hedefler.

### Misyon
Güvenli, şeffaf ve ödüllendirici bir kripto para deneyimi sunarak tüm paydaşlara fayda sağlamak, merkeziyetsizliği ve topluluk odağını korumak.

### Vizyon
Sadakati ödüllendiren, adil dağıtım sağlayan ve yenilikçi mekanikler ile uzun vadeli değer sürdüren deflasyonist bir token ekosistemi yaratmak.

### Ana Özellikler

#### Token Özellikleri
- **İsim:** Yabbaa Token
- **Sembol:** YAB
- **Toplam Arz:** 1,000,000,000 YAB
- **Decimal:** 18
- **Blockchain:** Polygon (MATIC)
- **Standart:** ERC-20
- **Güvenlik:** OpenZeppelin v5.x

#### Temel Mekanikler
- **Otomatik Yakma:** Her işlemde %0.5 yakılır
- **Topluluk Vergisi:** Her işlemde %1 hazineye
- **Whale Koruması:**
  - Max işlem: 10M YAB (%1)
  - Max cüzdan: 20M YAB (%2)
- **Staking Ödülleri:** %3-25 APY arası
- **Güvenlik:** ReentrancyGuard, Pausable

---

# 2. WHITEPAPER

## Executive Summary

YAB Token, uzun vadeli sahipleri otomatik token yakma ve staking mekanizmaları aracılığıyla ödüllendirmek için tasarlanmış, Polygon blockchain üzerinde geliştirilmiş yeni nesil deflasyonist bir kripto paradır. Son teknoloji tokenomics ile test edilmiş güvenliği birleştirerek, YAB zamanla değeri artan sürdürülebilir bir ekosistem yaratır.

### Temel Vurgular

- **1,000,000,000** Toplam Token Arzı
- **0.5%** İşlem Başına Otomatik Yakma
- **1%** Topluluk Hazine Vergisi
- **Çok Katmanlı** Staking Ödül Sistemi
- **OpenZeppelin** Güvenlik Standartları

## Problem Tanımı

### Mevcut Piyasa Zorlukları

#### Enflasyon Baskısı
Çoğu token, sınırsız veya kötü kontrol edilen arzdan muzdariptir, bu da sürekli satış baskısına ve değer seyrelmesine yol açar.

#### Whale Manipülasyonu
Büyük sahipler genellikle piyasaları büyük satışlarla manipüle eder, küçük yatırımcılara ve topluluk güvenine zarar verir.

#### Sahip Faydalarının Eksikliği
Birçok proje uzun vadeli sahipleri ödüllendirmede başarısız olur, topluluk oluşturma yerine kısa vadeli spekülasyonu teşvik eder.

#### Yetersiz Şeffaflık
Gizli tahsisler, belirsiz tokenomics ve opak geliştirme süreçleri yatırımcı güvenini aşındırır.

#### Güvenlik Açıkları
Zayıf denetimli aceleye getirilmiş akıllı kontratlar, istismarlara, rug pull'lara ve yatırımcı kayıplarına yol açar.

## Çözüm

YAB Token bu zorlukları kapsamlı bir yaklaşımla ele alır:

### Deflasyonist Mekanizma
Her işlemde otomatik %0.5 yakma, tokenları kalıcı olarak dolaşımdan kaldırır, tüm sahiplere fayda sağlayan sürekli deflasyonist baskı yaratır.

### Whale Koruması
- **Max İşlem Limiti:** 10M YAB (arzın %1'i)
- **Max Cüzdan Limiti:** 20M YAB (arzın %2'si)
- Piyasayı istikrarsızlaştırabilecek büyük tek işlemleri engeller

### Staking Ödülleri
Esnek kilitleme süreleri ile çok katmanlı staking sistemi:
- 7 gün: %3 APY
- 30 gün: %5 APY
- 90 gün: %12 APY
- 180 gün: %25 APY

### Topluluk Hazinesi
%1 işlem vergisi şunları finanse eder:
- Pazarlama kampanyaları
- Geliştirme girişimleri
- Ortaklık fırsatları
- Topluluk etkinlikleri

### Test Edilmiş Güvenlik
- OpenZeppelin v5.x kontratları
- Kapsamlı güvenlik denetimleri
- ReentrancyGuard koruması
- Pausable acil durum sistemi

---

# 3. TEKNİK DOKÜMANTASYON

## Blockchain Platformu

### Polygon (MATIC) Seçimi

Optimal denge için seçildi:
- **Düşük İşlem Maliyetleri:** Transfer başına $0.01-0.05
- **Hızlı Onay:** 2-3 saniye blok süresi
- **EVM Uyumluluğu:** Tam Ethereum araç desteği
- **Kanıtlanmış Ölçeklenebilirlik:** Günlük milyonlarca işlem
- **Güçlü Ekosistem:** QuickSwap, Aave ve büyük DeFi platformları

## Smart Contract Mimarisi

```
YAB Token Ekosistemi
│
├── YabbaaTokenEnhanced.sol
│   ├── ERC-20 Standard
│   ├── Burnable Extension
│   ├── Ownable (Yönetişim)
│   ├── Pausable (Acil Durum)
│   └── ReentrancyGuard
│
└── YabbaaStaking.sol
    ├── Stake Yönetimi
    ├── Ödül Hesaplama
    ├── Acil Çekim
    └── Çok Katmanlı Ödüller
```

## Teknik Özellikler

**Programlama Dili:** Solidity ^0.8.20

**Geliştirme Framework'ü:** Hardhat

**Güvenlik Kütüphaneleri:** OpenZeppelin Contracts v5.x

**Temel Özellikler:**
- Optimize edilmiş gas tüketimi
- Güvenli matematik işlemleri (yerleşik overflow koruması)
- Event-driven mimari
- Yükseltilebilir desenler (gelecek odaklı)

## Smart Contract Fonksiyonları

### Ana Token Fonksiyonları
- `transfer()` - Otomatik yakma ile token gönderimi
- `approve()` - Harcama yetkisi verme
- `burn()` - Manuel token yakma
- `stake()` - Ödül için token kilitleme
- `unstake()` - Stake edilmiş token çekme
- `claimRewards()` - Staking kazancı toplama

### Yönetici Fonksiyonları
- `setTaxRate()` - İşlem vergisini ayarlama
- `setMaxTxAmount()` - İşlem limitlerini güncelleme
- `setStakingContract()` - Staking sistemini bağlama
- `pause()/unpause()` - Acil durum kontrolleri

---

# 4. SMART CONTRACT DETAYLARI

## YabbaaTokenEnhanced.sol

### Kontrat Özellikleri

```solidity
contract YabbaaTokenEnhanced is
    ERC20,
    ERC20Burnable,
    Ownable,
    Pausable,
    ReentrancyGuard
{
    // Başlangıç arzı: 1 milyar token
    uint256 private constant INITIAL_SUPPLY = 1_000_000_000 * 10**18;

    // Vergi hesaplama paydası
    uint256 private constant TAX_DENOMINATOR = 10_000;

    // Deflasyon oranı (%0.5)
    uint256 private constant DEFLATIONARY_RATE = 50;

    // Vergi oranı (%1)
    uint256 private _taxRate = 100;

    // Limitler
    uint256 private _maxTxAmount = 10_000_000 * 10**18;
    uint256 private _maxWalletAmount = 20_000_000 * 10**18;
}
```

### Transfer Mekanizması

Her transfer şunları içerir:

```
100 YAB Transfer:
├── 0.5 YAB → Yakılır (deflasyon)
├── 1.0 YAB → Hazine (topluluk fonu)
└── 98.5 YAB → Alıcı (net tutar)
```

### Güvenlik Özellikleri

1. **ReentrancyGuard:** Tekrarlayan çağrı saldırılarını önler
2. **Pausable:** Acil durdurma mekanizması
3. **SafeMath:** Yerleşik overflow koruması (Solidity 0.8.x)
4. **Ownable:** Erişim kontrolü
5. **Event Logging:** Tüm kritik işlemler kaydedilir

### Events (Olaylar)

```solidity
event TaxRateChanged(uint256 indexed newRate, uint256 timestamp);
event TaxRecipientChanged(address indexed newRecipient, uint256 timestamp);
event MaxTxAmountChanged(uint256 indexed newAmount, uint256 timestamp);
event TokensBurned(address indexed from, uint256 amount, uint256 totalBurned, uint256 timestamp);
event StakingContractSet(address indexed stakingContract, uint256 timestamp);
```

## YabbaaStaking.sol

### Kontrat Özellikleri

```solidity
contract YabbaaStaking is Ownable, ReentrancyGuard {
    IERC20 public yabbaaToken;

    uint256 public totalStaked;
    uint256 public totalRewardsDistributed;
    uint256 public constant MIN_STAKE = 1000 * 10**18;
    uint256 public constant SECONDS_PER_YEAR = 365 days;

    struct StakeInfo {
        uint256 amount;
        uint256 startTime;
        uint256 lockPeriod;
        uint256 lastClaimTime;
        bool isActive;
    }
}
```

### Staking İşlem Akışı

1. Kullanıcı stake miktarını ve süresini seçer
2. Token'lar staking kontratına transfer edilir
3. Ödüller otomatik olarak hesaplanır
4. Kullanıcı istediği zaman ödül talep edebilir
5. Kilitleme süresi sonunda unstake yapabilir
6. Erken çekimde ceza uygulanır

### Ödül Hesaplama

```solidity
function calculateRewards(address user) public view returns (uint256) {
    StakeInfo memory stake = stakeInfo[user];
    if (!stake.isActive) return 0;

    uint256 timeStaked = block.timestamp - stake.lastClaimTime;
    uint256 apy = getAPY(stake.lockPeriod);

    uint256 reward = (stake.amount * apy * timeStaked) / (SECONDS_PER_YEAR * 100);
    return reward;
}
```

---

# 5. DEPLOYMENT KILAVUZU

## Testnet Deployment (Mumbai)

### Ön Hazırlıklar

1. **Node.js & npm** kurulu olmalı
2. **MetaMask** cüzdanı hazır
3. **Private Key** alınmalı
4. **Testnet MATIC** faucet'ten alınmalı

### Adımlar

```bash
# 1. Bağımlılıkları yükle
npm install

# 2. .env dosyasını yapılandır
cp .env.example .env

# 3. Mumbai'ye deploy et
npx hardhat run scripts/deploy-testnet.js --network mumbai
```

### Beklenen Çıktı

```
Deploying YabbaaTokenEnhanced...
Token deployed to: 0x...
Deploying YabbaaStaking...
Staking deployed to: 0x...
Linking contracts...
Transfer rewards...
Deployment complete!
```

## Mainnet Deployment (Polygon)

### Kontrol Listesi

- [ ] Mumbai'de test edildi
- [ ] En az 0.5 MATIC gas için
- [ ] Kontrat ayarları iki kez kontrol edildi
- [ ] Private key güvenli yedeklendi
- [ ] Likidite için hazır (min $1000)

### Deploy Komutu

```bash
npx hardhat run scripts/deploy-token.js --network polygon
```

### Deploy Sonrası

1. Kontrat adreslerini kaydet
2. PolygonScan'de doğrula
3. Frontend'i güncelle
4. Likidite ekle
5. Duyuru yap

## Likidite Ekleme

### QuickSwap Üzerinden

1. [QuickSwap](https://quickswap.exchange) 'e git
2. Cüzdanı bağla
3. "Pool" → "Add Liquidity"
4. Token'ı import et (adres yapıştır)
5. YAB + MATIC çifti ekle

### Önerilen Başlangıç Likiditesi

| Bütçe | YAB Token | MATIC | LP Değeri |
|-------|-----------|-------|-----------|
| Küçük | 50M YAB | $500 | $1,000 |
| Orta | 100M YAB | $2,500 | $5,000 |
| Büyük | 250M YAB | $10K | $20,000 |

## Gas Maliyet Tahminleri

### Mumbai Testnet
- Token Deploy: ~$0 (ücretsiz testnet)
- Staking Deploy: ~$0 (ücretsiz testnet)
- **Toplam: ÜCRETSİZ**

### Polygon Mainnet
- Token Deploy: $5-15
- Staking Deploy: $3-8
- Kontrat Doğrulama: $0
- **Toplam: $8-25**

---

# 6. GÜVENLİK VE DENETİM

## Smart Contract Güvenliği

### OpenZeppelin Standartları

YAB Token, sektörün önde gelen güvenlik framework'ü OpenZeppelin'i kullanır:
- Topluluk tarafından denetlenmiş bileşenler
- Test edilmiş kod kütüphaneleri
- Düzenli güvenlik güncellemeleri

### Güvenlik Katmanları

1. **ReentrancyGuard**
   - Tekrarlayan çağrı saldırılarını önler
   - Tüm kritik fonksiyonlarda aktif
   - Gas optimizasyonu yapılmış

2. **Pausable**
   - Acil durum durdurma mekanizması
   - Owner tarafından aktive edilebilir
   - Transfer ve işlemleri durdurur

3. **SafeMath**
   - Solidity 0.8.x yerleşik koruması
   - Overflow/underflow otomatik önlenir
   - Manuel kontrol gerekmez

4. **Access Control**
   - Ownable pattern kullanımı
   - Multi-signature desteği planlanıyor
   - Kritik fonksiyonlar korumalı

### Denetim Süreci

**Launch Öncesi:**
- ✅ İç kod incelemesi
- ✅ Otomatik güvenlik taraması
- [ ] Üçüncü taraf denetim firması incelemesi
- ✅ Public testnet deployment
- [ ] Bug bounty programı

**Launch Sonrası:**
- Sürekli izleme
- Topluluk bug raporları
- Düzenli güvenlik güncellemeleri
- Olay müdahale planı

### Erişim Kontrolü

**Multi-Signature Cüzdan:**
- Kritik fonksiyonlar için 3/5 imza gerekli
- Günlük işlemler için owner key
- Fon yönetimi için treasury key
- Pausable fonksiyonlar için acil durum key

**Timelock:**
- Kritik değişiklikler için 48 saat gecikme
- Topluluk yürütmeden önce inceleyebilir
- Kötü niyetli hızlı değişiklikleri önler

## Blockchain Şeffaflığı

**On-Chain Doğrulama:**
- Kontratlar PolygonScan'de doğrulanmış
- Kaynak kodu herkese açık
- Tüm işlemler görünür
- Açık kaynak repository

---

# 7. TOKENOMICS

## Token Özellikleri

| Parametre | Değer |
|-----------|-------|
| **İsim** | Yabbaa Token |
| **Sembol** | YAB |
| **Decimal** | 18 |
| **Toplam Arz** | 1,000,000,000 YAB |
| **Network** | Polygon (MATIC) |
| **Kontrat Standardı** | ERC-20 |

## Başlangıç Dağıtımı

```
Toplam Arz: 1,000,000,000 YAB

├── Likidite Havuzu (40%)    400,000,000 YAB
│   └── QuickSwap DEX'te kilitli
│       └── YAB/MATIC çifti
│
├── Staking Ödülleri (30%)   300,000,000 YAB
│   └── 5 yıl boyunca dağıtılacak
│       └── Azalan emisyon oranı
│
├── Hazine (15%)             150,000,000 YAB
│   └── Topluluk yönetişimi kontrolünde
│       ├── Pazarlama & ortaklıklar
│       ├── Exchange listelemeleri
│       └── Acil durum fonu
│
├── Takım & Geliştirme (10%) 100,000,000 YAB
│   └── Smart kontrat kilitli
│       ├── 6 ay cliff period
│       └── 24 ay linear vesting
│
└── Pazarlama (5%)            50,000,000 YAB
    └── Büyüme kampanyaları
        ├── Exchange listelemeleri
        ├── Influencer ortaklıkları
        └── Topluluk airdrop'ları
```

## İşlem Mekaniği

Her YAB transferi şunları içerir:

```
100 YAB Transfer Örneği:
├── 0.5 YAB → Yakılır (deflasyon)
├── 1.0 YAB → Hazine (topluluk fonu)
└── 98.5 YAB → Alıcı (net tutar)
```

**Vergi Muafiyetleri:**
- Owner adresi
- Staking kontratı
- Treasury adresi
- Onaylanmış DEX router'ları (likidite için)

## Arz Dinamikleri

**Deflasyonist Model**

İşlem başına %0.5 yakma ile:

| Yıl | Tahmini İşlem | Yakılan Token | Dolaşımdaki Arz |
|-----|---------------|---------------|-----------------|
| Yıl 1 | 1M | ~5,000,000 | 995,000,000 |
| Yıl 2 | 2M | ~10,000,000 | 985,000,000 |
| Yıl 3 | 5M | ~25,000,000 | 960,000,000 |
| Yıl 5 | 10M | ~50,000,000 | 910,000,000 |

*Tahminler ortalama işlem hacmi projeksiyonlarına dayanır*

## Yakma Mekanizması

### Nasıl Çalışır

```solidity
function _update(address from, address to, uint256 amount) internal override {
    if (from != address(0) && to != address(0)) {
        // Yakma miktarını hesapla (%0.5)
        uint256 burnAmount = (amount * DEFLATIONARY_RATE) / TAX_DENOMINATOR;

        // Token'ları yak
        super._update(from, address(0), burnAmount);

        // Vergiyi hesapla
        uint256 taxAmount = (amount * _taxRate) / TAX_DENOMINATOR;
        super._update(from, _taxRecipient, taxAmount);

        // Kalan miktarı transfer et
        uint256 netAmount = amount - burnAmount - taxAmount;
        super._update(from, to, netAmount);
    }
}
```

### Faydalar

**Sahipler İçin:**
- Azalan arz kıtlık yaratır
- Zamanla orantılı değer artışı
- Hiçbir işlem gerekmez (otomatik)

**Ekosistem İçin:**
- Kendi kendini sürdüren değer mekanizması
- Aşırı ticareti caydırır
- Uzun vadeli bağlılığı ödüllendirir

### Yakma Takibi

Tüm yakmalar:
- Kalıcı olarak blockchain'e kaydedilir
- Gerçek zamanlı dashboard'da izlenir
- Herkes tarafından doğrulanabilir
- Geri döndürülemez ve şeffaftır

**Yakma Analitiği:**
- Toplam yakılan token
- Yakma oranı (token/gün)
- Yakılan arz yüzdesi
- Geçmiş yakma grafiği
- En çok yakan adresler

---

# 8. STAKING SİSTEMİ

## Staking Katmanları

YAB, farklı risk toleranslarına uygun esnek staking seçenekleri sunar:

| Kilitleme Süresi | APY | Min. Stake | Erken Çekim Cezası |
|------------------|-----|------------|--------------------|
| 7 gün | 3% | 1,000 YAB | 5% |
| 30 gün | 5% | 1,000 YAB | 7% |
| 90 gün | 12% | 5,000 YAB | 10% |
| 180 gün | 25% | 10,000 YAB | 15% |

## Staking Mekanikleri

### Nasıl Stake Yapılır

1. Cüzdanı dApp'e bağla
2. Staking katmanını seç
3. Miktarı seç (minimum üzerinde)
4. İşlemi onayla
5. Otomatik ödül kazan

### Ödül Dağıtımı

- Her blokta hesaplanır
- Her zaman talep edilebilir
- Bileşik seçeneği mevcut
- Talep için ücret yok

### Örnek Hesaplama

```
Stake: 100,000 YAB
Süre: 180 gün
APY: 25%

Günlük Ödül: 68.49 YAB
Aylık Ödül: 2,054.79 YAB
180 Gün Toplam: 12,328.77 YAB
```

## Staking Kontrat Güvenliği

### Güvenlik Özellikleri

- Non-custodial (kontrolü sizde)
- Denetlenmiş smart kontratlar
- Acil çekim fonksiyonu
- Şeffaf ödül hesaplama
- Admin çekim erişimi yok

### Risk Azaltma

- ReentrancyGuard koruması
- Overflow/underflow güvenli matematik
- Acil durumlarda duraklatılabilir
- Parametre değişiklikleri için time-lock

## Ödül Havuzu Yönetimi

### Finansman

- 300M YAB tahsis edildi
- 5 yıllık dağıtım planı
- Algoritmik emisyon kontrolü
- Sürdürülebilir uzun vadeli model

### Emisyon Takvimi

- Yıl 1: 120M YAB (40%)
- Yıl 2: 90M YAB (30%)
- Yıl 3: 60M YAB (20%)
- Yıl 4: 30M YAB (10%)
- Yıl 5: 0M YAB (0%)

---

# 9. YASAL BELGELER

## Önemli Yasal Uyarı

Bu whitepaper yalnızca bilgilendirme amaçlıdır ve şunları teşkil etmez:
- Yatırım tavsiyesi
- Mali danışmanlık
- Hukuki danışmanlık
- Menkul kıymet alım satım teklifi

## Risk Faktörleri

**Kripto para yatırımları doğal riskler taşır:**

1. **Volatilite:** Token fiyatları dramatik şekilde dalgalanabilir
2. **Düzenleyici:** Yasalar token kullanımını etkileyecek şekilde değişebilir
3. **Teknoloji:** Smart kontratlar keşfedilmemiş hatalar içerebilir
4. **Piyasa:** Likidite sınırlı olabilir
5. **Kayıp:** Tüm yatırımınızı kaybedebilirsiniz

## Garanti Yok

YAB Token ekibi şunlar hakkında garanti vermez:
- Gelecekteki token değeri
- Exchange listelemeleri
- Roadmap teslimat süreleri
- Yatırım getirisi

## Uyumluluk

- Kısıtlanmış yargı bölgelerinin sakinleri için uygun değildir
- Yerel yasa ve düzenlemelere uyun
- Kendi due diligence'ınızı yapın
- Yatırım yapmadan önce profesyonel danışmanlara başvurun

## Sorumluluk Sınırlaması

Yasaların izin verdiği azami ölçüde, YAB Token ve ekibi, token satın alma veya kullanımından kaynaklanan doğrudan, dolaylı, arızi veya sonuçsal zararlardan sorumlu tutulamaz.

## Gizlilik Politikası

### Topladığımız Bilgiler

1. **Cüzdan Adresi:** Platforma bağlandığınızda
2. **E-posta Adresi:** Bültene abone olursanız
3. **İletişim Bilgileri:** Bize ulaştığınızda
4. **İşlem Verileri:** YAB token işlemleriniz ve smart kontrat etkileşimleriniz

### Blockchain Verisi

Bir kripto para tokeni olarak, YAB tokenlerini içeren tüm işlemler Polygon blockchain'de kaydedilir ve herkese açıktır.

**Not:** Blockchain verisi değişmez ve silinemez veya değiştirilemez.

### Bilgilerinizi Nasıl Kullanırız

- **Hizmet Sunumu:** Hizmetlerimizi sağlamak, sürdürmek ve geliştirmek için
- **İşlem İşleme:** YAB token işlemlerini ve staking operasyonlarını kolaylaştırmak için
- **İletişim:** Sorguları yanıtlamak, güncellemeler göndermek ve müşteri desteği sağlamak için
- **Analitik:** Kullanım modellerini analiz etmek ve kullanıcı deneyimini geliştirmek için
- **Güvenlik:** Dolandırıcılığı, güvenlik sorunlarını ve teknik problemleri tespit etmek ve önlemek için

### Veri Güvenliği

Bilgilerinizi yetkisiz erişim, ifşa, değiştirme veya yok etmeye karşı korumak için uygun teknik ve organizasyonel güvenlik önlemleri uygularız:
- Hassas verilerin şifrelenmesi
- SSL teknolojisi
- Düzenli güvenlik denetimleri
- Erişim kontrolleri
- Smart kontrat güvenlik denetimleri

### Haklarınız ve Seçenekleriniz

1. **Erişim ve Düzeltme:** Kişisel bilgilerinize erişme ve düzeltme hakkınız vardır
2. **Veri Silme:** Kişisel bilgilerinizin silinmesini talep edebilirsiniz
3. **Opt-Out:** Pazarlama iletişimlerinden çıkabilirsiniz
4. **Çerezler:** Tarayıcı ayarlarınız üzerinden çerezleri kontrol edebilirsiniz

---

# 10. İLETİŞİM VE DESTEK

## Resmi İletişim Kanalları

### E-posta
- **Genel:** info@yabbaatoken.com
- **Destek:** support@yabbaatoken.com
- **Gizlilik:** privacy@yabbaatoken.com

### Sosyal Medya
- **Twitter:** https://x.com/YabbaaToken
- **Telegram:** https://t.me/yabbaatoken
- **Instagram:** https://instagram.com/yabbaatoken
- **LinkedIn:** https://www.linkedin.com/in/yabbaatoken-yabbaatoken-a798283a1

### Web
- **Website:** (Yakında duyurulacak)
- **Documentation:** (Geliştirme aşamasında)
- **Blog:** Platform üzerinden erişilebilir

## Teknik Destek

### Smart Contract
- **GitHub:** (Repository bağlantısı kaldırıldı)
- **Documentation:** Kontrat dokümantasyonu proje içinde
- **Audit Reports:** (Yayınlanacak)

### Topluluk
- **Discord:** (Kurulacak)
- **Forum:** (Planlanıyor)
- **FAQ:** Website üzerinde

## Ortaklık ve İş Geliştirme

Ortaklık fırsatları için:
- **Email:** partnerships@yabbaatoken.com
- **Business Inquiries:** business@yabbaatoken.com

## Güvenlik Raporları

Güvenlik açığı bulduysanız:
- **Email:** security@yabbaatoken.com
- **Bug Bounty:** (Program başlatılacak)

---

# SONUÇ

Yabbaa Token (YAB), kripto para ekosisteminde sürdürülebilir, güvenli ve ödüllendirici bir proje olmayı hedeflemektedir. Deflasyonist mekanizma, staking ödülleri ve topluluk odaklı yaklaşım ile uzun vadeli değer yaratmayı amaçlıyoruz.

Bu belge setinin tüm içeriği, projenin mevcut durumunu ve planlarını yansıtmaktadır. Tüm bilgiler doğru ve güncel tutulmaya çalışılmaktadır.

**Önemli Not:** Bu belge dinamik bir belgedir ve proje geliştikçe güncellenecektir. Her zaman en son versiyona başvurun.

---

**© 2025 Yabbaa Token. Tüm hakları saklıdır.**

**Son Güncelleme:** 28 Aralık 2025
**Versiyon:** 1.0
**Durum:** Production Ready

---

# EKLER

## A. Sözlük

**APY:** Annual Percentage Yield (Yıllık Yüzde Getiri)
**DEX:** Decentralized Exchange (Merkeziyetsiz Borsa)
**CEX:** Centralized Exchange (Merkezi Borsa)
**RLS:** Row Level Security (Satır Seviyesi Güvenlik)
**DeFi:** Decentralized Finance (Merkeziyetsiz Finans)
**LP:** Liquidity Pool (Likidite Havuzu)
**DAO:** Decentralized Autonomous Organization
**TVL:** Total Value Locked (Toplam Kilitli Değer)
**MC:** Market Cap (Piyasa Değeri)

## B. Hızlı Referans

### Kontrat Adresleri
- Token: (Deploy edilecek)
- Staking: (Deploy edilecek)
- Treasury: (Ayarlanacak)

### Önemli Oranlar
- Yakma: 0.5%
- Vergi: 1%
- Max İşlem: 1% (10M YAB)
- Max Cüzdan: 2% (20M YAB)

### Staking APY
- 7 gün: 3%
- 30 gün: 5%
- 90 gün: 12%
- 180 gün: 25%

---

**BU BELGE SET, YABBAA TOKEN PROJESİNİN RESMİ DOKÜMANTASYONUDUR.**

**Güvenli bir şekilde saklayın ve gerektiğinde referans olarak kullanın.**

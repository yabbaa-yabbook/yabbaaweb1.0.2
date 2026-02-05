# 🧪 YABBAA TOKEN TESTNET DEPLOYMENT GUIDE

## 📋 HAZIRLIK AŞAMASI

### 1. Polygon Amoy Testnet Wallet Hazırlığı

**Önemli Not:** Mumbai testnet kapatıldı, artık **Polygon Amoy** testnet kullanıyoruz.

#### Adım 1: Wallet Private Key Al
- MetaMask veya başka bir wallet kullanarak yeni bir test wallet oluştur
- **ÖNEMLİ:** Mainnet için FARKLI bir wallet kullanacaksın, bu sadece test için!
- Private key'i export et (Settings > Security & Privacy > Reveal Private Key)

#### Adım 2: Polygon Amoy Network Ekle
MetaMask'e Polygon Amoy ağını ekle:
- **Network Name:** Polygon Amoy Testnet
- **RPC URL:** https://rpc-amoy.polygon.technology
- **Chain ID:** 80002
- **Currency Symbol:** MATIC
- **Block Explorer:** https://amoy.polygonscan.com

#### Adım 3: Test MATIC Al
Faucet'ten test MATIC al (en az 0.5 MATIC önerilir):
1. https://faucet.polygon.technology/ adresine git
2. **Amoy Testnet** seç (Mumbai değil!)
3. Wallet adresini yapıştır
4. MATIC talep et (0.5 MATIC yeterli)

### 2. API Keys Hazırlığı

#### PolygonScan API Key (Opsiyonel - Contract Verification için)
1. https://polygonscan.com/register adresine git
2. Hesap oluştur ve email doğrula
3. API Keys > Add > Create New API Key
4. Key'i kopyala

### 3. Environment Variables Ayarla

`.env` dosyasını düzenle:

```bash
# Blockchain Configuration
DEPLOYER_PRIVATE_KEY=your_private_key_here_without_0x_prefix
POLYGONSCAN_API_KEY=your_polygonscan_api_key_here
AMOY_RPC_URL=https://rpc-amoy.polygon.technology
```

**UYARI:**
- Private key'i asla paylaşma!
- `.env` dosyası `.gitignore`'da olmalı
- Test wallet'ı mainnet için kullanma!

---

## 🚀 DEPLOYMENT AŞAMASI

### Adım 1: Environment Check
```bash
# Balance kontrolü
npm run compile
```

### Adım 2: Deploy to Amoy Testnet
```bash
npm run deploy:testnet
```

### Deployment Sırasında Ne Olur?
1. ✅ YabbaaTokenEnhanced deploy edilir (1B token)
2. ✅ YabbaaStaking contract deploy edilir
3. ✅ Contract'lar birbirine bağlanır (setStakingContract)
4. ✅ Staking contract'a 100M token transfer edilir (rewards için)
5. ✅ Token bilgileri test edilir
6. ✅ Contract adresleri gösterilir

### Beklenen Çıktı
```
🧪 YAB Token TESTNET Deployment (Polygon Amoy)

📋 Deployment Details:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Deployer: 0x...
Network: Polygon Amoy Testnet
Balance: 0.5 MATIC
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📝 Deploying YabbaaTokenEnhanced...
✅ Token deployed at: 0x...

📝 Deploying YabbaaStaking...
✅ Staking deployed at: 0x...

🔗 Linking contracts...
✅ Contracts linked!

💰 Transferring tokens to staking contract...
✅ Transferred 100000000.0 YAB for rewards

📊 Testing token functions...
Name: Yabbaa Token
Symbol: YAB
Supply: 1000000000.0

🎉 Testnet Deployment Complete!

🔗 Contract Addresses:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Token: 0x...
Staking: 0x...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📍 View on Amoy Explorer:
https://amoy.polygonscan.com/address/0x...
```

---

## 🔍 VERIFICATION AŞAMASI

### Adım 1: Contract Addresses Kaydet
Deployment sonrası aldığın contract adreslerini kaydet:
- Token Address: `0x...`
- Staking Address: `0x...`

### Adım 2: PolygonScan'de Verify (Opsiyonel)
```bash
npm run verify
```

### Adım 3: Block Explorer'da Kontrol
1. https://amoy.polygonscan.com adresine git
2. Token adresini arat
3. Contract tab'ından kodu gör
4. Read/Write Contract ile fonksiyonları test et

---

## 🧪 TEST AŞAMASI

### 1. Token Functions Test

#### MetaMask'e Token Ekle
- Token Address'i kullan
- Symbol: YAB
- Decimals: 18

#### Transfer Test
```
1. MetaMask'ten başka bir adrese token gönder
2. Transaction hash'i kopyala
3. PolygonScan'de kontrol et
4. Burn'ün çalıştığını gör (0.5% yakıldı)
5. Tax'in uygulandığını gör (1% tax)
```

### 2. Staking Functions Test

#### Polygon Amoy'de Read Contract Kullan
https://amoy.polygonscan.com/address/STAKING_ADDRESS#readContract

Test edilecek fonksiyonlar:
```
✓ getStakingStats() - Toplam stake ve rewards
✓ getAPY(30 days) - APY oranlarını gör
✓ getStakeInfo(your_address) - Stake bilgilerini gör
```

#### Write Contract ile Stake Et
https://amoy.polygonscan.com/address/STAKING_ADDRESS#writeContract

1. Connect Wallet (MetaMask)
2. Token'ı approve et (Token Contract'tan)
3. `stake` fonksiyonunu çağır:
   - amount: 1000000000000000000000 (1000 YAB)
   - lockPeriod: 2592000 (30 days)

### 3. Frontend Integration Test

`.env` dosyasına contract adreslerini ekle:
```bash
VITE_TOKEN_ADDRESS=0x_your_token_address
VITE_STAKING_ADDRESS=0x_your_staking_address
VITE_NETWORK_CHAIN_ID=80002
```

Frontend'i test et:
```bash
npm run dev
```

Tarayıcıda test et:
- ✓ Wallet bağlama
- ✓ Token balance görme
- ✓ Transfer yapma
- ✓ Staking yapma
- ✓ Rewards görme

---

## 📊 TEST SENARYOLARI

### Scenario 1: Basic Transfer
```
1. 10,000 YAB transfer et
2. Alıcı aldığı miktarı kontrol et (tax ve burn sonrası)
3. Total supply azaldı mı kontrol et (burn nedeniyle)
4. Tax recipient bakiyesi arttı mı kontrol et
```

### Scenario 2: Staking Lifecycle
```
1. 5,000 YAB stake et (90 gün)
2. Stake bilgilerini oku
3. 1 gün bekle (test için block.timestamp'i artır)
4. Rewards hesapla
5. Claim rewards
6. Unstake et
```

### Scenario 3: Limits Test
```
1. Max transaction limit'i test et (10M token)
2. Max wallet limit'i test et (20M token)
3. Exempt address için limitsiz transfer test et
```

### Scenario 4: Security Tests
```
1. Pause contract (onlyOwner)
2. Transfer deneme (başarısız olmalı)
3. Unpause contract
4. Transfer yap (başarılı olmalı)
```

---

## 🐛 TROUBLESHOOTING

### Problem: "insufficient funds for intrinsic transaction cost"
**Çözüm:** Faucet'ten daha fazla test MATIC al

### Problem: "nonce too high"
**Çözüm:** MetaMask Settings > Advanced > Reset Account

### Problem: "contract deployment failed"
**Çözüm:**
1. Gas price'ı artır
2. RPC URL'i değiştir
3. Network'e tekrar bağlan

### Problem: Contract verify olmuyor
**Çözüm:**
1. API key'i kontrol et
2. Compiler version'u kontrol et (0.8.20)
3. Constructor arguments'i kontrol et

---

## ✅ BAŞARILI DEPLOYMENT CHECKLİSTİ

- [ ] Amoy testnet eklendi
- [ ] Test MATIC alındı (min 0.5)
- [ ] Private key .env'ye eklendi
- [ ] Contract'lar compile oldu
- [ ] Token contract deploy edildi
- [ ] Staking contract deploy edildi
- [ ] Contract'lar link edildi
- [ ] Reward tokens transfer edildi
- [ ] PolygonScan'de görünüyor
- [ ] Contract verify oldu (opsiyonel)
- [ ] Token transfer test edildi
- [ ] Staking test edildi
- [ ] Frontend entegrasyonu yapıldı
- [ ] Tüm fonksiyonlar çalışıyor

---

## 🔥 SONRASI ADIMLAR

Testnet deployment başarılı olduysa:

### 1. Audit Hazırlığı
- [ ] Test raporunu hazırla
- [ ] Gas cost analizi yap
- [ ] Security checklist tamamla
- [ ] Audit için döküman hazırla

### 2. Mainnet Hazırlığı
- [ ] Mainnet wallet hazırla (YENİ WALLET!)
- [ ] Real MATIC al (min 10 MATIC önerilir)
- [ ] Multi-sig setup (güvenlik için)
- [ ] Mainnet deployment planı oluştur

### 3. Community Testing
- [ ] Testnet contract adreslerini paylaş
- [ ] Community feedback topla
- [ ] Bug bounty programı başlat
- [ ] Test case'leri genişlet

---

## 📞 İHTİYAÇ DUYULAN KAYNAKLAR

### Faucets
- Polygon Amoy: https://faucet.polygon.technology/

### Explorers
- Amoy: https://amoy.polygonscan.com

### Documentation
- Hardhat: https://hardhat.org/docs
- Polygon: https://docs.polygon.technology
- OpenZeppelin: https://docs.openzeppelin.com

### Tools
- Remix IDE: https://remix.ethereum.org
- Tenderly: https://tenderly.co (debugging)
- Alchemy: https://www.alchemy.com (RPC provider)

---

## 🎯 SONRAKİ ADIM

Deployment tamamlandığında:
```bash
# Deployment bilgilerini kaydet
echo "TOKEN_ADDRESS=0x..." >> deployment-addresses.txt
echo "STAKING_ADDRESS=0x..." >> deployment-addresses.txt
echo "DEPLOYMENT_DATE=$(date)" >> deployment-addresses.txt
```

Ardından audit hazırlık aşamasına geçebiliriz!

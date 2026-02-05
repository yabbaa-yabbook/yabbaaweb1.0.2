# Multi-Sig Wallet Setup Guide

Bu guide Gnosis Safe kullanarak YAB Token için Multi-Sig wallet kurulumunu açıklar.

## Neden Multi-Sig?

Multi-Sig wallet ile:
- ✅ Single point of failure riski ortadan kalkar
- ✅ Rug pull önlenir
- ✅ Token sahipliği güvenli bir şekilde yönetilir
- ✅ Topluluk güveni artar

## Önerilen Yapılandırma

**3-of-5 Multi-Sig:**
- 5 signer (imzalayan)
- 3 imza gerekli (işlem onayı için)

### Signer Rolleri

1. **Founder/CEO** - Ana karar verici
2. **CTO/Lead Developer** - Teknik kararlar
3. **CFO/Treasury Manager** - Finansal kararlar
4. **Community Representative** - Topluluk temsilcisi
5. **Legal Advisor** - Yasal uyumluluk

## Adım Adım Kurulum

### 1. Gnosis Safe Oluşturma

1. Git: https://app.safe.global/
2. "Create new Safe" tıkla
3. Polygon mainnet seç
4. Wallet'ını bağla

### 2. Signer Adresleri Ekle

```
Signer 1: 0x... (Founder)
Signer 2: 0x... (CTO)
Signer 3: 0x... (CFO)
Signer 4: 0x... (Community Rep)
Signer 5: 0x... (Legal Advisor)
```

### 3. Threshold Ayarla

- Threshold: **3 out of 5**
- Bu, 3 imza olmadan hiçbir işlem gerçekleşemez demektir

### 4. Deploy Safe

- Deploy butonuna tıkla
- Gaz ücretini öde
- Safe adresini kaydet

### 5. Token Ownership Transfer

Safe deploy edildikten sonra, token ownership'ini transfer et:

```javascript
// YabbaaTokenEnhanced contract'ında
const token = await ethers.getContractAt("YabbaaTokenEnhanced", TOKEN_ADDRESS);
await token.transferOwnership(SAFE_ADDRESS);
```

### 6. Timelock ile Entegrasyon (Opsiyonel ama Önerilen)

Daha fazla güvenlik için:
1. Önce Timelock deploy et
2. Token ownership'ini Timelock'a transfer et
3. Timelock'un proposer role'ünü Safe'e ver

Bu yapıda:
- Safe, işlemleri başlatır (propose)
- Timelock, 48 saat bekler
- Safe, işlemi execute eder

## Günlük Kullanım

### İşlem Oluşturma

1. Safe dashboard'a git
2. "New Transaction" tıkla
3. Token contract address gir
4. Function seç (örn: updateTaxRates)
5. Parametreleri gir
6. Submit

### İşlem Onaylama

1. Diğer signerlar Safe dashboard'a girer
2. Pending transaction'ı görürler
3. İnceleyip "Approve" tıklarlar
4. 3. onaydan sonra işlem execute edilir

## Güvenlik Best Practices

### ✅ Yapılması Gerekenler

- Her signer'ın ayrı, güvenli wallet kullanması
- Hardware wallet kullanımı (Ledger, Trezor)
- 2FA aktif olması
- Regular security audits
- Transaction review process

### ❌ Yapılmaması Gerekenler

- Private key'leri paylaşmak
- Aynı kişinin birden fazla signer olması
- Test edilmeden mainnet'te işlem yapmak
- Threshold'u 1 veya 2 gibi düşük tutmak

## Acil Durum Prosedürü

Eğer bir signer'ın wallet'ı compromise olursa:

1. Derhal Safe'den signer'ı kaldır
2. Yeni güvenli address ekle
3. Tüm pending transaction'ları iptal et
4. Security audit yap

## Yaygın Multi-Sig İşlemleri

### Tax Rate Güncelleme

```javascript
// 1. Safe dashboard'dan yeni transaction
// 2. Token contract seç
// 3. Function: updateTaxRates(uint256 _buyTax, uint256 _sellTax)
// 4. Parameters: _buyTax: 200, _sellTax: 200 (2%)
// 5. Submit & get approvals
```

### Pause/Unpause

```javascript
// Emergency durumda trading'i durdur
// Function: pause()
// 3 imza al
// Execute
```

### Wallet Address Güncelleme

```javascript
// Function: updateTreasuryWallet(address _wallet)
// Parameter: new address
// 3 onay gerekli
```

### Emergency Withdraw

```javascript
// Function: emergencyWithdraw()
// SADECE ACİL DURUMLARDA
// 3 onay + 30 gün cooldown
```

## Maliyet Tahmini

| İşlem | Gas Tahmini | ~USD (MATIC=$0.50) |
|-------|-------------|-------------------|
| Safe Deploy | ~200,000 gas | ~$1-2 |
| Ownership Transfer | ~50,000 gas | ~$0.25-0.50 |
| Transaction Proposal | ~100,000 gas | ~$0.50-1 |
| Transaction Execute | ~150,000 gas | ~$0.75-1.50 |

## Support ve Kaynaklar

- **Gnosis Safe Docs:** https://docs.safe.global/
- **Discord:** Safe Community Discord
- **Telegram:** @gnosissafe

## Örnek Safe'ler

Referans için büyük projelerin Safe adresleri:
- Uniswap: `0x1a9C8182C09F50C8318d769245beA52c32BE35BC`
- Aave: `0xEC568fffba86c094cf06b22134B23074DFE2252c`
- Compound: `0x6d903f6003cca6255D85CcA4D3B5E5146dC33925`

---

**ÖNEMLI:** Multi-Sig kurulumu mainnet'te kalıcıdır. Test senaryolarını mutlaka Mumbai testnet'te deneyin!

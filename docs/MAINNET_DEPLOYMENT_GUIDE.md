# Mainnet Deployment Guide

## Overview

This guide provides step-by-step instructions for deploying Yabbaa Token contracts to Polygon mainnet.

## Prerequisites

### 1. Testnet Validation
- All testnet tests must pass successfully
- Contract functionality verified on Amoy testnet
- No critical bugs or issues identified

### 2. Required Resources
- **MATIC Tokens**: Minimum 10 MATIC for deployment gas fees
- **Multi-Sig Wallet**: Setup and tested with at least 3 signers
- **Team Wallets**: Prepared for token distribution
- **API Keys**: PolygonScan API key for contract verification

### 3. Security Requirements
- [ ] Smart contract audit completed (recommended)
- [ ] Security best practices reviewed
- [ ] Emergency procedures documented
- [ ] Backup and recovery plan in place

## Deployment Process

### Phase 1: Pre-Deployment Preparation

#### 1.1 Final Code Review
```bash
# Ensure latest code is committed
git status
git log -1

# Run full test suite
npm test

# Compile contracts
npm run compile
```

#### 1.2 Environment Configuration
Create `.env.mainnet` file:
```env
PRIVATE_KEY=your_deployer_private_key
POLYGONSCAN_API_KEY=your_polygonscan_api_key
POLYGON_RPC_URL=https://polygon-rpc.com
```

**CRITICAL**: Never commit `.env.mainnet` to version control!

#### 1.3 Verify Deployment Parameters
Review `scripts/deploy-mainnet.js`:
- Initial supply: 1,000,000,000 YAB
- Tax rates: Buy 2%, Sell 3%
- Burn rate: 1%
- Staking reward rate: 10% APY
- Timelock delay: 2 days

### Phase 2: Contract Deployment

#### 2.1 Deploy Token Contract
```bash
# Deploy YabbaaTokenEnhanced
npx hardhat run scripts/deploy-token.js --network polygon
```

**Expected Output:**
```
YabbaaTokenEnhanced deployed to: 0x...
Transaction hash: 0x...
```

**Action Items:**
- [ ] Save token contract address
- [ ] Save transaction hash
- [ ] Verify deployment on PolygonScan

#### 2.2 Deploy Staking Contract
```bash
# Deploy YabbaaStaking
npx hardhat run scripts/deploy-staking.js --network polygon
```

**Expected Output:**
```
YabbaaStaking deployed to: 0x...
Transaction hash: 0x...
```

**Action Items:**
- [ ] Save staking contract address
- [ ] Save transaction hash
- [ ] Verify STAKING_ROLE assigned

#### 2.3 Deploy Timelock Contract
```bash
# Deploy YabbaaTimelock
npx hardhat run scripts/deploy-timelock.js --network polygon
```

**Expected Output:**
```
YabbaaTimelock deployed to: 0x...
Transaction hash: 0x...
```

**Action Items:**
- [ ] Save timelock contract address
- [ ] Configure proposers and executors
- [ ] Test timelock with small operation

#### 2.4 Verify Contracts
```bash
# Verify all contracts on PolygonScan
npm run verify
```

**Verification Checklist:**
- [ ] Token contract verified
- [ ] Staking contract verified
- [ ] Timelock contract verified
- [ ] All contract source code visible on PolygonScan

### Phase 3: Post-Deployment Configuration

#### 3.1 Transfer Ownership
Transfer contract ownership to multi-sig wallet:

```javascript
// Using ethers.js
const token = await ethers.getContractAt('YabbaaTokenEnhanced', TOKEN_ADDRESS);
await token.transferOwnership(MULTISIG_ADDRESS);

const staking = await ethers.getContractAt('YabbaaStaking', STAKING_ADDRESS);
await staking.transferOwnership(MULTISIG_ADDRESS);
```

**Action Items:**
- [ ] Verify ownership transferred
- [ ] Test multi-sig approval process
- [ ] Document all signers

#### 3.2 Configure Roles and Permissions
```javascript
// Grant necessary roles
await token.grantRole(MINTER_ROLE, STAKING_ADDRESS);
await token.grantRole(BURNER_ROLE, BURN_ADDRESS);
```

#### 3.3 Initial Liquidity Setup
**IMPORTANT**: This is a critical step!

1. Calculate liquidity amounts:
   - Token amount: TBD based on tokenomics
   - MATIC amount: TBD based on initial price

2. Add liquidity on QuickSwap:
   - Go to: https://quickswap.exchange/#/pool
   - Connect multi-sig wallet
   - Add YAB/MATIC pair
   - Lock liquidity tokens (recommended)

**Action Items:**
- [ ] Liquidity added successfully
- [ ] LP tokens secured
- [ ] Initial price verified

### Phase 4: Integration and Testing

#### 4.1 Update Frontend
Update contract addresses in frontend:
```typescript
// src/lib/contracts.ts
export const MAINNET_ADDRESSES = {
  token: '0x...', // YabbaaTokenEnhanced address
  staking: '0x...', // YabbaaStaking address
  timelock: '0x...' // YabbaaTimelock address
};
```

#### 4.2 Test All Functions
- [ ] Token transfers work correctly
- [ ] Staking/unstaking functional
- [ ] Tax calculation accurate
- [ ] Burn mechanism working
- [ ] Rewards distribution correct

#### 4.3 Monitor Contract Activity
Set up monitoring for:
- Large transactions (> 1% of supply)
- Unusual contract calls
- Failed transactions
- Gas price spikes

**Monitoring Tools:**
- Tenderly: https://tenderly.co
- BlockNative: https://www.blocknative.com
- Custom alerts via Supabase

### Phase 5: Public Launch

#### 5.1 Announcements
- [ ] Tweet launch announcement
- [ ] Update website with mainnet info
- [ ] Post in Telegram/Discord
- [ ] Send email to waitlist

#### 5.2 Listings
Submit to crypto data aggregators:

**CoinGecko:**
- URL: https://www.coingecko.com/en/coins/new
- Required info:
  - Contract address
  - Official website
  - Logo (200x200 PNG)
  - Description
  - Social links

**CoinMarketCap:**
- URL: https://coinmarketcap.com/request/
- Required info:
  - Contract address
  - Market data
  - Project description
  - Logo (200x200 PNG)

#### 5.3 Exchange Listings
Research and apply to:
- QuickSwap (DEX) - Already listed via liquidity
- Gate.io
- MEXC
- Bitget
- KuCoin

**Application Requirements:**
- Project details and whitepaper
- Token economics
- Smart contract audit (if available)
- Marketing plan
- Community metrics

## Emergency Procedures

### Contract Pause
If critical issue discovered:
```javascript
// Via multi-sig wallet
await token.pause();
await staking.pause();
```

### Timelock Operations
For urgent changes requiring timelock:
1. Propose operation (requires proposer role)
2. Wait minimum delay (2 days)
3. Execute operation (requires executor role)

### Communication Protocol
In case of emergency:
1. Pause contracts immediately
2. Post status update on all channels
3. Investigate issue thoroughly
4. Prepare fix and test extensively
5. Communicate resolution plan
6. Resume operations when safe

## Security Best Practices

### Ongoing Monitoring
- Monitor contract transactions daily
- Review large transfers
- Check for unusual patterns
- Track token holder distribution

### Regular Audits
- Code review before major updates
- Third-party security audits annually
- Bug bounty program (consider)

### Access Control
- Keep private keys secure (hardware wallet)
- Use multi-sig for all critical operations
- Rotate keys periodically
- Document all signers and their roles

## Post-Launch Checklist

### Week 1
- [ ] Monitor contract 24/7
- [ ] Respond to community questions
- [ ] Track trading volume
- [ ] Verify all functions working
- [ ] Address any issues immediately

### Month 1
- [ ] Apply for CoinGecko listing
- [ ] Apply for CoinMarketCap listing
- [ ] Engage with community daily
- [ ] Start marketing campaigns
- [ ] Track holder growth

### Quarter 1
- [ ] Apply for CEX listings
- [ ] Expand partnerships
- [ ] Release product updates
- [ ] Consider security audit
- [ ] Plan future developments

## Key Contacts

### Technical Team
- Lead Developer: [Contact]
- Smart Contract Auditor: [Contact]
- DevOps: [Contact]

### Operations Team
- Project Manager: [Contact]
- Community Manager: [Contact]
- Marketing Lead: [Contact]

### Emergency Contacts
- Multi-sig Signers: [List all]
- Security Consultant: [Contact]
- Legal Advisor: [Contact]

## Resources

### Documentation
- Whitepaper: /public/WHITEPAPER.md
- Security Policy: /SECURITY.md
- API Documentation: [Link]

### Tools
- PolygonScan: https://polygonscan.com
- QuickSwap: https://quickswap.exchange
- Hardhat: https://hardhat.org
- OpenZeppelin: https://openzeppelin.com

### Support
- Discord: [Link]
- Telegram: [Link]
- Email: support@yabbaa.io

## Version History

- v1.0.0 - Initial mainnet deployment guide
- Date: February 2026

---

**Remember**: Mainnet deployment is irreversible. Double-check everything before executing!

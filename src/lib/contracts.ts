import { Contract, formatUnits, parseUnits } from 'ethers';
import { web3Service } from './web3';

const TOKEN_ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function totalSupply() view returns (uint256)',
  'function balanceOf(address) view returns (uint256)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function getTotalBurned() view returns (uint256)',
  'function getTaxRate() view returns (uint256)',
  'function getDeflatioaryRate() view returns (uint256)',
  'function getTokenInfo() view returns (string, string, uint8, uint256, uint256, uint256, uint256, uint256, uint256)',
  'function getWalletInfo(address) view returns (uint256, bool, bool, uint256, uint256)',
  'event Transfer(address indexed from, address indexed to, uint256 value)',
  'event TokensBurned(address indexed from, uint256 amount, uint256 totalBurned, uint256 timestamp)',
];

const STAKING_ABI = [
  'function stake(uint256 amount, uint256 lockPeriod)',
  'function unstake()',
  'function claimRewards()',
  'function calculateReward(address user) view returns (uint256)',
  'function getAPY() view returns (uint256)',
  'function getStakeInfo(address user) view returns (uint256, uint256, uint256, uint256, bool, bool)',
  'function getStakingStats() view returns (uint256, uint256, uint256, uint256)',
  'function totalStaked() view returns (uint256)',
  'function MIN_STAKE() view returns (uint256)',
  'event Staked(address indexed user, uint256 amount, uint256 lockPeriod, uint256 timestamp)',
  'event Unstaked(address indexed user, uint256 amount, uint256 penalty, uint256 timestamp)',
  'event RewardsClaimed(address indexed user, uint256 reward, uint256 timestamp)',
];

export interface TokenInfo {
  name: string;
  symbol: string;
  decimals: number;
  totalSupply: string;
  totalBurned: string;
  taxRate: string;
  deflationaryRate: string;
  maxTxAmount: string;
  maxWalletAmount: string;
}

export interface WalletInfo {
  balance: string;
  exemptFromLimits: boolean;
  exemptFromTax: boolean;
  percentageOfMaxWallet: string;
  totalBurnedByWallet: string;
}

export interface StakeInfo {
  amount: string;
  startTime: number;
  lockPeriod: number;
  pendingReward: string;
  isActive: boolean;
  isLocked: boolean;
}

export interface StakingStats {
  totalStaked: string;
  totalRewardsDistributed: string;
  currentAPY: string;
  stakersCount: number;
}

export class TokenContract {
  private contract: Contract | null = null;
  private address: string;

  constructor(address: string) {
    this.address = address;
  }

  private getContract(): Contract {
    if (!this.contract) {
      const signer = web3Service.getSigner();
      if (!signer) {
        throw new Error('Wallet not connected');
      }
      this.contract = new Contract(this.address, TOKEN_ABI, signer);
    }
    return this.contract;
  }

  private getReadOnlyContract(): Contract {
    const provider = web3Service.getProvider();
    if (!provider) {
      throw new Error('Provider not available');
    }
    return new Contract(this.address, TOKEN_ABI, provider);
  }

  async getTokenInfo(): Promise<TokenInfo> {
    const contract = this.getReadOnlyContract();
    const info = await contract.getTokenInfo();

    return {
      name: info[0],
      symbol: info[1],
      decimals: Number(info[2]),
      totalSupply: formatUnits(info[3], 18),
      totalBurned: formatUnits(info[4], 18),
      taxRate: (Number(info[5]) / 100).toString(),
      deflationaryRate: (Number(info[6]) / 100).toString(),
      maxTxAmount: formatUnits(info[7], 18),
      maxWalletAmount: formatUnits(info[8], 18),
    };
  }

  async getWalletInfo(address: string): Promise<WalletInfo> {
    const contract = this.getReadOnlyContract();
    const info = await contract.getWalletInfo(address);

    return {
      balance: formatUnits(info[0], 18),
      exemptFromLimits: info[1],
      exemptFromTax: info[2],
      percentageOfMaxWallet: info[3].toString(),
      totalBurnedByWallet: formatUnits(info[4], 18),
    };
  }

  async getBalance(address: string): Promise<string> {
    const contract = this.getReadOnlyContract();
    const balance = await contract.balanceOf(address);
    return formatUnits(balance, 18);
  }

  async transfer(to: string, amount: string): Promise<any> {
    const contract = this.getContract();
    const amountWei = parseUnits(amount, 18);
    return await contract.transfer(to, amountWei);
  }

  async approve(spender: string, amount: string): Promise<any> {
    const contract = this.getContract();
    const amountWei = parseUnits(amount, 18);
    return await contract.approve(spender, amountWei);
  }

  async allowance(owner: string, spender: string): Promise<string> {
    const contract = this.getReadOnlyContract();
    const allowance = await contract.allowance(owner, spender);
    return formatUnits(allowance, 18);
  }
}

export class StakingContract {
  private contract: Contract | null = null;
  private address: string;

  constructor(address: string) {
    this.address = address;
  }

  private getContract(): Contract {
    if (!this.contract) {
      const signer = web3Service.getSigner();
      if (!signer) {
        throw new Error('Wallet not connected');
      }
      this.contract = new Contract(this.address, STAKING_ABI, signer);
    }
    return this.contract;
  }

  private getReadOnlyContract(): Contract {
    const provider = web3Service.getProvider();
    if (!provider) {
      throw new Error('Provider not available');
    }
    return new Contract(this.address, STAKING_ABI, provider);
  }

  async stake(amount: string, lockPeriodDays: number): Promise<any> {
    const contract = this.getContract();
    const amountWei = parseUnits(amount, 18);
    const lockPeriodSeconds = lockPeriodDays * 24 * 60 * 60;
    return await contract.stake(amountWei, lockPeriodSeconds);
  }

  async unstake(): Promise<any> {
    const contract = this.getContract();
    return await contract.unstake();
  }

  async claimRewards(): Promise<any> {
    const contract = this.getContract();
    return await contract.claimRewards();
  }

  async getStakeInfo(address: string): Promise<StakeInfo> {
    const contract = this.getReadOnlyContract();
    const info = await contract.getStakeInfo(address);

    return {
      amount: formatUnits(info[0], 18),
      startTime: Number(info[1]),
      lockPeriod: Number(info[2]),
      pendingReward: formatUnits(info[3], 18),
      isActive: info[4],
      isLocked: info[5],
    };
  }

  async getStakingStats(): Promise<StakingStats> {
    const contract = this.getReadOnlyContract();
    const stats = await contract.getStakingStats();

    return {
      totalStaked: formatUnits(stats[0], 18),
      totalRewardsDistributed: formatUnits(stats[1], 18),
      currentAPY: (Number(stats[2]) / 100).toString(),
      stakersCount: Number(stats[3]),
    };
  }

  async getAPY(): Promise<string> {
    const contract = this.getReadOnlyContract();
    const apy = await contract.getAPY();
    return (Number(apy) / 100).toString();
  }

  async getMinStake(): Promise<string> {
    const contract = this.getReadOnlyContract();
    const minStake = await contract.MIN_STAKE();
    return formatUnits(minStake, 18);
  }
}

export function getTokenContract(): TokenContract | null {
  const address = import.meta.env.VITE_TOKEN_ADDRESS;
  if (!address || address === '') {
    return null;
  }
  return new TokenContract(address);
}

export function getStakingContract(): StakingContract | null {
  const address = import.meta.env.VITE_STAKING_ADDRESS;
  if (!address || address === '') {
    return null;
  }
  return new StakingContract(address);
}

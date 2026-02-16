import { BrowserProvider, formatUnits } from 'ethers';

export interface WalletInfo {
  address: string;
  chainId: number;
  network: string;
  balance: string;
}

export interface WalletState {
  address: string | null;
  chainId?: number;
  balance?: string;
  isConnected: boolean;
}

type AccountsChangedCallback = (accounts: string[]) => void;
type ChainChangedCallback = () => void;

const NETWORK_NAMES: Record<number, string> = {
  1: 'Ethereum Mainnet',
  137: 'Polygon Mainnet',
  80001: 'Mumbai Testnet',
  56: 'BSC Mainnet',
  43114: 'Avalanche C-Chain',
  42161: 'Arbitrum One',
  10: 'Optimism',
};

class Web3Service {
  private provider: BrowserProvider | null = null;
  private signer: any = null;
  private connected = false;
  private currentAddress: string | null = null;
  private accountsChangedCallback: AccountsChangedCallback | null = null;
  private chainChangedCallback: ChainChangedCallback | null = null;

  async getWalletInfo(): Promise<WalletInfo | null> {
    if (typeof window === 'undefined' || typeof window.ethereum === 'undefined') {
      return null;
    }

    try {
      const provider = new BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_accounts', []);

      if (accounts.length === 0) {
        return null;
      }

      const network = await provider.getNetwork();
      const balance = await provider.getBalance(accounts[0]);
      const chainId = Number(network.chainId);

      this.provider = provider;
      this.signer = await provider.getSigner();
      this.connected = true;
      this.currentAddress = accounts[0];

      return {
        address: accounts[0],
        chainId,
        network: NETWORK_NAMES[chainId] || `Chain ${chainId}`,
        balance: formatUnits(balance, 18),
      };
    } catch (error) {
      console.error('Failed to get wallet info:', error);
      return null;
    }
  }

  async connectWallet(): Promise<WalletInfo> {
    if (typeof window === 'undefined' || typeof window.ethereum === 'undefined') {
      throw new Error('MetaMask is not installed');
    }

    try {
      const provider = new BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      const network = await provider.getNetwork();
      const signer = await provider.getSigner();
      const balance = await provider.getBalance(accounts[0]);
      const chainId = Number(network.chainId);

      this.provider = provider;
      this.signer = signer;
      this.connected = true;
      this.currentAddress = accounts[0];

      return {
        address: accounts[0],
        chainId,
        network: NETWORK_NAMES[chainId] || `Chain ${chainId}`,
        balance: formatUnits(balance, 18),
      };
    } catch (error: any) {
      throw new Error(`Failed to connect wallet: ${error.message}`);
    }
  }

  async disconnectWallet(): Promise<void> {
    this.provider = null;
    this.signer = null;
    this.connected = false;
    this.currentAddress = null;
  }

  async disconnect(): Promise<void> {
    return this.disconnectWallet();
  }

  async getWalletState(): Promise<WalletState> {
    const walletInfo = await this.getWalletInfo();

    if (!walletInfo) {
      return {
        address: null,
        isConnected: false,
      };
    }

    return {
      address: walletInfo.address,
      chainId: walletInfo.chainId,
      balance: walletInfo.balance,
      isConnected: true,
    };
  }

  isConnected(): boolean {
    return this.connected && this.currentAddress !== null;
  }

  getAddress(): string | null {
    return this.currentAddress;
  }

  async getETHBalance(): Promise<string> {
    if (!this.provider || !this.currentAddress) {
      return '0';
    }

    try {
      const balance = await this.provider.getBalance(this.currentAddress);
      return formatUnits(balance, 18);
    } catch (error) {
      console.error('Failed to get ETH balance:', error);
      return '0';
    }
  }

  onAccountsChanged(callback: AccountsChangedCallback): void {
    if (typeof window === 'undefined' || typeof window.ethereum === 'undefined') {
      return;
    }

    this.accountsChangedCallback = callback;
    window.ethereum.on('accountsChanged', callback);
  }

  onChainChanged(callback: ChainChangedCallback): void {
    if (typeof window === 'undefined' || typeof window.ethereum === 'undefined') {
      return;
    }

    this.chainChangedCallback = callback;
    window.ethereum.on('chainChanged', callback);
  }

  removeListeners(): void {
    if (typeof window === 'undefined' || typeof window.ethereum === 'undefined') {
      return;
    }

    if (this.accountsChangedCallback) {
      window.ethereum.removeListener('accountsChanged', this.accountsChangedCallback);
      this.accountsChangedCallback = null;
    }

    if (this.chainChangedCallback) {
      window.ethereum.removeListener('chainChanged', this.chainChangedCallback);
      this.chainChangedCallback = null;
    }
  }

  async switchToPolygon(): Promise<void> {
    if (typeof window === 'undefined' || typeof window.ethereum === 'undefined') {
      throw new Error('MetaMask is not installed');
    }

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0x89' }],
      });
    } catch (switchError: any) {
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: '0x89',
                chainName: 'Polygon Mainnet',
                nativeCurrency: {
                  name: 'MATIC',
                  symbol: 'MATIC',
                  decimals: 18,
                },
                rpcUrls: ['https://polygon-rpc.com/'],
                blockExplorerUrls: ['https://polygonscan.com/'],
              },
            ],
          });
        } catch (addError: any) {
          throw new Error(`Failed to add Polygon network: ${addError.message}`);
        }
      } else {
        throw new Error(`Failed to switch to Polygon: ${switchError.message}`);
      }
    }
  }

  getProvider(): BrowserProvider | null {
    return this.provider;
  }

  getSigner(): any {
    return this.signer;
  }
}

export const web3Service = new Web3Service();

declare global {
  interface Window {
    ethereum?: any;
  }
}

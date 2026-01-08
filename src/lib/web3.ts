import { BrowserProvider, formatUnits } from 'ethers';

export interface WalletState {
  address: string | null;
  isConnected: boolean;
  chainId: number | null;
  balance: string | null;
}

export class Web3Service {
  private provider: BrowserProvider | null = null;
  private signer: any = null;

  async connectWallet(): Promise<WalletState> {
    if (typeof window.ethereum === 'undefined') {
      throw new Error('MetaMask is not installed');
    }

    try {
      const provider = new BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      const network = await provider.getNetwork();
      const signer = await provider.getSigner();
      const balance = await provider.getBalance(accounts[0]);

      this.provider = provider;
      this.signer = signer;

      return {
        address: accounts[0],
        isConnected: true,
        chainId: Number(network.chainId),
        balance: formatUnits(balance, 18),
      };
    } catch (error: any) {
      throw new Error(`Failed to connect wallet: ${error.message}`);
    }
  }

  async getWalletState(): Promise<WalletState | null> {
    if (typeof window.ethereum === 'undefined') {
      return null;
    }

    try {
      const provider = new BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_accounts', []);

      if (accounts.length === 0) {
        return {
          address: null,
          isConnected: false,
          chainId: null,
          balance: null,
        };
      }

      const network = await provider.getNetwork();
      const balance = await provider.getBalance(accounts[0]);

      this.provider = provider;
      this.signer = await provider.getSigner();

      return {
        address: accounts[0],
        isConnected: true,
        chainId: Number(network.chainId),
        balance: formatUnits(balance, 18),
      };
    } catch (error) {
      return null;
    }
  }

  async switchToPolygon(): Promise<void> {
    if (typeof window.ethereum === 'undefined') {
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

  disconnect(): void {
    this.provider = null;
    this.signer = null;
  }
}

export const web3Service = new Web3Service();

declare global {
  interface Window {
    ethereum?: any;
  }
}

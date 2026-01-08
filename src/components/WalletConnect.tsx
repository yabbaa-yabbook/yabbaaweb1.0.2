import { useState, useEffect } from 'react';
import { Wallet, LogOut, AlertCircle } from 'lucide-react';
import { web3Service, WalletState } from '../lib/web3';
import { useAuth } from '../contexts/AuthContext';

interface WalletConnectProps {
  isDark: boolean;
}

export default function WalletConnect({ isDark }: WalletConnectProps) {
  const { user, profile, connectWallet: saveWalletToProfile } = useAuth();
  const [wallet, setWallet] = useState<WalletState>({
    address: null,
    isConnected: false,
    chainId: null,
    balance: null,
  });
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkWalletConnection();

    if (typeof window.ethereum !== 'undefined') {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);

      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      };
    }
  }, []);

  const checkWalletConnection = async () => {
    const state = await web3Service.getWalletState();
    if (state) {
      setWallet(state);
    }
  };

  const handleAccountsChanged = async () => {
    const state = await web3Service.getWalletState();
    if (state) {
      setWallet(state);
    } else {
      setWallet({
        address: null,
        isConnected: false,
        chainId: null,
        balance: null,
      });
    }
  };

  const handleChainChanged = () => {
    window.location.reload();
  };

  const connectWallet = async () => {
    if (!user) {
      setError('Lütfen önce giriş yapın');
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      const state = await web3Service.connectWallet();
      setWallet(state);

      if (state.chainId !== 137) {
        await web3Service.switchToPolygon();
      }

      if (state.address && user) {
        await saveWalletToProfile(state.address);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    web3Service.disconnect();
    setWallet({
      address: null,
      isConnected: false,
      chainId: null,
      balance: null,
    });
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatBalance = (balance: string) => {
    return parseFloat(balance).toFixed(4);
  };

  if (wallet.isConnected && wallet.address) {
    return (
      <div className="flex items-center gap-3">
        <div className={`px-4 py-2 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {formatAddress(wallet.address)}
            </span>
            {wallet.balance && (
              <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                ({formatBalance(wallet.balance)} MATIC)
              </span>
            )}
          </div>
        </div>
        <button
          onClick={disconnectWallet}
          className={`p-2 rounded-lg transition-colors ${
            isDark
              ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
              : 'bg-red-50 text-red-600 hover:bg-red-100'
          }`}
          title="Disconnect Wallet"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={connectWallet}
        disabled={isConnecting}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
          isDark
            ? 'bg-green-600 text-white hover:bg-green-700'
            : 'bg-green-500 text-white hover:bg-green-600'
        } ${isConnecting ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <Wallet className="w-5 h-5" />
        <span>{isConnecting ? 'Connecting...' : 'Connect Wallet'}</span>
      </button>

      {error && (
        <div className={`mt-2 p-3 rounded-lg flex items-start gap-2 ${
          isDark ? 'bg-red-500/20 border border-red-500/30' : 'bg-red-50 border border-red-200'
        }`}>
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className={`text-sm ${isDark ? 'text-red-400' : 'text-red-700'}`}>{error}</p>
        </div>
      )}
    </div>
  );
}

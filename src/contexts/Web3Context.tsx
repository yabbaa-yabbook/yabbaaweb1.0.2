import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { web3Service, WalletInfo } from '../lib/web3';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

interface Web3ContextType {
  walletInfo: WalletInfo | null;
  isConnecting: boolean;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => Promise<void>;
  ethBalance: string;
  refreshBalance: () => Promise<void>;
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

export function Web3Provider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [walletInfo, setWalletInfo] = useState<WalletInfo | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [ethBalance, setEthBalance] = useState('0');

  useEffect(() => {
    const initWallet = async () => {
      const info = await web3Service.getWalletInfo();
      if (info) {
        setWalletInfo(info);
        await refreshBalance();
      }
    };

    initWallet();

    web3Service.onAccountsChanged((accounts) => {
      if (accounts.length === 0) {
        handleDisconnect();
      } else {
        initWallet();
      }
    });

    web3Service.onChainChanged(() => {
      initWallet();
    });

    return () => {
      web3Service.removeListeners();
    };
  }, []);

  const connectWallet = async () => {
    if (!user) {
      throw new Error('Please login first');
    }

    setIsConnecting(true);
    try {
      const info = await web3Service.connectWallet();
      setWalletInfo(info);

      const { data: existingWallet } = await supabase
        .from('wallets')
        .select('id')
        .eq('user_id', user.id)
        .eq('wallet_type', 'web3')
        .maybeSingle();

      let walletId = existingWallet?.id;

      if (!walletId) {
        const { data: newWallet, error: walletError } = await supabase
          .from('wallets')
          .insert({
            user_id: user.id,
            wallet_type: 'web3',
          })
          .select()
          .single();

        if (walletError) throw walletError;
        walletId = newWallet.id;
      }

      const { data: existingWeb3Wallet } = await supabase
        .from('web3_wallets')
        .select('*')
        .eq('user_id', user.id)
        .eq('address', info.address)
        .eq('chain_id', info.chainId)
        .maybeSingle();

      if (!existingWeb3Wallet) {
        await supabase.from('web3_wallets').insert({
          user_id: user.id,
          wallet_id: walletId,
          address: info.address,
          chain_id: info.chainId,
          network: info.network,
          is_active: true,
        });
      } else {
        await supabase
          .from('web3_wallets')
          .update({ is_active: true })
          .eq('id', existingWeb3Wallet.id);
      }

      await refreshBalance();
    } catch (error: any) {
      console.error('Failed to connect wallet:', error);
      throw error;
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = async () => {
    await handleDisconnect();
  };

  const handleDisconnect = async () => {
    if (user && walletInfo) {
      await supabase
        .from('web3_wallets')
        .update({ is_active: false })
        .eq('user_id', user.id)
        .eq('address', walletInfo.address);
    }

    await web3Service.disconnectWallet();
    setWalletInfo(null);
    setEthBalance('0');
  };

  const refreshBalance = async () => {
    if (web3Service.isConnected()) {
      try {
        const balance = await web3Service.getETHBalance();
        setEthBalance(balance);
      } catch (error) {
        console.error('Failed to fetch balance:', error);
      }
    }
  };

  return (
    <Web3Context.Provider
      value={{
        walletInfo,
        isConnecting,
        connectWallet,
        disconnectWallet,
        ethBalance,
        refreshBalance,
      }}
    >
      {children}
    </Web3Context.Provider>
  );
}

export function useWeb3() {
  const context = useContext(Web3Context);
  if (context === undefined) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
}

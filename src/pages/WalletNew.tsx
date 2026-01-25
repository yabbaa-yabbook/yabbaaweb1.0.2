import { useEffect, useState } from 'react';
import { Wallet as WalletIcon, RefreshCw, Link as LinkIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useWeb3 } from '../contexts/Web3Context';
import { tradingService, Balance } from '../lib/trading';

export default function WalletNew() {
  const { user } = useAuth();
  const { walletInfo, connectWallet, disconnectWallet, isConnecting, ethBalance, refreshBalance } = useWeb3();

  const [simulatedBalances, setSimulatedBalances] = useState<Balance[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user) {
      loadWalletData();
    }
  }, [user]);

  const loadWalletData = async () => {
    setRefreshing(true);
    try {
      const wallet = await tradingService.getSimulatedWallet(user!.id);
      if (wallet) {
        const balances = await tradingService.getBalances(wallet.id);
        setSimulatedBalances(balances);
      }
    } catch (error) {
      console.error('Failed to load wallet:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const refresh = async () => {
    await Promise.all([
      loadWalletData(),
      refreshBalance(),
    ]);
  };

  const totalSimulatedValue = simulatedBalances.reduce((sum, b) => sum + b.amount, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-900">
        <RefreshCw className="w-12 h-12 text-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white p-6">
      <div className="container mx-auto max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">My Wallet</h1>
          <button
            onClick={refresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl p-6 shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <WalletIcon className="w-8 h-8 text-white" />
              <h2 className="text-xl font-semibold">Simulated Wallet</h2>
            </div>
            <div className="text-4xl font-bold mb-2">
              ${totalSimulatedValue.toFixed(2)}
            </div>
            <div className="text-blue-200 text-sm">
              {simulatedBalances.length} assets
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <LinkIcon className="w-8 h-8 text-white" />
                <h2 className="text-xl font-semibold">Web3 Wallet</h2>
              </div>
              {!walletInfo && (
                <button
                  onClick={connectWallet}
                  disabled={isConnecting}
                  className="px-4 py-2 bg-white text-purple-600 rounded-lg font-medium hover:bg-purple-100 transition-colors disabled:opacity-50"
                >
                  {isConnecting ? 'Connecting...' : 'Connect'}
                </button>
              )}
            </div>

            {walletInfo ? (
              <>
                <div className="text-2xl font-bold mb-2">
                  {parseFloat(ethBalance).toFixed(4)} ETH
                </div>
                <div className="text-purple-200 text-sm mb-3">
                  {walletInfo.address.slice(0, 6)}...{walletInfo.address.slice(-4)}
                </div>
                <div className="text-purple-200 text-xs">
                  Network: {walletInfo.network}
                </div>
                <button
                  onClick={disconnectWallet}
                  className="mt-4 w-full py-2 bg-purple-900 hover:bg-purple-950 rounded-lg text-sm transition-colors"
                >
                  Disconnect
                </button>
              </>
            ) : (
              <div className="text-purple-200 text-sm">
                Connect your MetaMask wallet to use DEX features
              </div>
            )}
          </div>
        </div>

        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h2 className="text-2xl font-semibold mb-6">Simulated Balances</h2>

          {simulatedBalances.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <WalletIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>No balances yet. Start trading to build your portfolio!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {simulatedBalances.map((balance) => (
                <div
                  key={balance.symbol}
                  className="flex items-center justify-between p-4 bg-slate-900 rounded-lg hover:bg-slate-850 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center">
                      <span className="text-lg font-bold">{balance.symbol.charAt(0)}</span>
                    </div>
                    <div>
                      <div className="font-semibold text-lg">{balance.symbol}</div>
                      <div className="text-sm text-slate-400">
                        Available: {balance.available.toFixed(8)}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xl font-bold">
                      {balance.amount.toFixed(8)}
                    </div>
                    {balance.locked > 0 && (
                      <div className="text-sm text-yellow-500">
                        Locked: {balance.locked.toFixed(8)}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {walletInfo && (
          <div className="mt-8 bg-slate-800 rounded-xl p-6 border border-slate-700">
            <h2 className="text-2xl font-semibold mb-6">Web3 Info</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-900 rounded-lg">
                <div className="text-sm text-slate-400 mb-1">Address</div>
                <div className="font-mono text-sm">{walletInfo.address}</div>
              </div>

              <div className="p-4 bg-slate-900 rounded-lg">
                <div className="text-sm text-slate-400 mb-1">Network</div>
                <div className="font-medium">{walletInfo.network}</div>
              </div>

              <div className="p-4 bg-slate-900 rounded-lg">
                <div className="text-sm text-slate-400 mb-1">Chain ID</div>
                <div className="font-medium">{walletInfo.chainId}</div>
              </div>

              <div className="p-4 bg-slate-900 rounded-lg">
                <div className="text-sm text-slate-400 mb-1">ETH Balance</div>
                <div className="font-medium">{parseFloat(ethBalance).toFixed(8)} ETH</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

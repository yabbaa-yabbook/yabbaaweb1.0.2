import { useEffect, useState } from 'react';
import {
  Wallet as WalletIcon,
  RefreshCw,
  Link as LinkIcon,
  Copy,
  Check,
  Bell,
  X,
  QrCode
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../contexts/AuthContext';
import { useWeb3 } from '../contexts/Web3Context';
import { tradingService, Wallet, Notification } from '../lib/trading';

export default function WalletNew() {
  const { user } = useAuth();
  const { walletInfo, connectWallet, disconnectWallet, isConnecting, ethBalance, refreshBalance } = useWeb3();

  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false);

  useEffect(() => {
    if (user) {
      loadWalletData();
      loadNotifications();
    }
  }, [user]);

  const loadWalletData = async () => {
    setRefreshing(true);
    try {
      const walletData = await tradingService.getSimulatedWallet(user!.id);
      setWallet(walletData);
    } catch (error) {
      console.error('Failed to load wallet:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadNotifications = async () => {
    try {
      const [notifs, count] = await Promise.all([
        tradingService.getNotifications(user!.id),
        tradingService.getUnreadNotificationCount(user!.id)
      ]);
      setNotifications(notifs);
      setUnreadCount(count);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    }
  };

  const refresh = async () => {
    await Promise.all([
      loadWalletData(),
      loadNotifications(),
      refreshBalance(),
    ]);
  };

  const copyAddress = async () => {
    if (wallet?.wallet_address) {
      await navigator.clipboard.writeText(wallet.wallet_address);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2000);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      await tradingService.markNotificationAsRead(notificationId);
      await loadNotifications();
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await tradingService.markAllNotificationsAsRead(user!.id);
      await loadNotifications();
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success': return '✓';
      case 'error': return '✕';
      case 'warning': return '⚠';
      case 'transaction': return '↔';
      default: return 'ℹ';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'success': return 'from-green-600 to-green-800';
      case 'error': return 'from-red-600 to-red-800';
      case 'warning': return 'from-yellow-600 to-yellow-800';
      case 'transaction': return 'from-blue-600 to-blue-800';
      default: return 'from-slate-600 to-slate-800';
    }
  };

  const totalValue = wallet ? (
    Number(wallet.balance_usd) +
    Number(wallet.balance_yab) * 0.0001 +
    Number(wallet.balance_eth) * 2000 +
    Number(wallet.balance_btc) * 45000 +
    Number(wallet.balance_usdt) +
    Number(wallet.balance_usdc) +
    Number(wallet.balance_matic) * 0.8
  ) : 0;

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
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              onClick={refresh}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {showNotifications && (
          <div className="mb-6 bg-slate-800 rounded-xl p-6 border border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Notifications</h2>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-sm text-blue-400 hover:text-blue-300"
                  >
                    Mark all as read
                  </button>
                )}
                <button
                  onClick={() => setShowNotifications(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {notifications.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <Bell className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No notifications yet</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    onClick={() => !notif.is_read && markAsRead(notif.id)}
                    className={`p-4 rounded-lg cursor-pointer transition-colors ${
                      notif.is_read
                        ? 'bg-slate-900 opacity-60'
                        : 'bg-gradient-to-r ' + getNotificationColor(notif.type)
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="text-2xl">{getNotificationIcon(notif.type)}</div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-semibold">{notif.title}</h3>
                          <span className="text-xs text-slate-300">
                            {new Date(notif.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-slate-200">{notif.message}</p>
                        <div className="mt-2 text-xs text-slate-300">
                          {notif.category.toUpperCase()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl p-6 shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <WalletIcon className="w-8 h-8 text-white" />
              <h2 className="text-xl font-semibold">Simulated Wallet</h2>
            </div>
            <div className="text-4xl font-bold mb-4">
              ${totalValue.toFixed(2)}
            </div>

            {wallet?.wallet_address && (
              <div className="space-y-3">
                <div className="bg-blue-900/50 rounded-lg p-3">
                  <div className="text-xs text-blue-200 mb-1">Wallet Address</div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-mono text-sm truncate">
                      {wallet.wallet_address}
                    </div>
                    <button
                      onClick={copyAddress}
                      className="flex-shrink-0 p-2 hover:bg-blue-800 rounded transition-colors"
                      title="Copy address"
                    >
                      {copiedAddress ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => setShowQRCode(!showQRCode)}
                  className="w-full flex items-center justify-center gap-2 py-2 bg-blue-900/50 hover:bg-blue-800 rounded-lg transition-colors"
                >
                  <QrCode className="w-4 h-4" />
                  {showQRCode ? 'Hide' : 'Show'} QR Code
                </button>

                {showQRCode && (
                  <div className="bg-white p-4 rounded-lg flex items-center justify-center">
                    <QRCodeSVG
                      value={wallet.wallet_address}
                      size={200}
                      level="H"
                      includeMargin={true}
                    />
                  </div>
                )}
              </div>
            )}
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
          <h2 className="text-2xl font-semibold mb-6">Token Balances</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { symbol: 'USD', balance: wallet?.balance_usd || 0, color: 'from-green-500 to-green-700' },
              { symbol: 'YAB', balance: wallet?.balance_yab || 0, color: 'from-blue-500 to-blue-700' },
              { symbol: 'USDT', balance: wallet?.balance_usdt || 0, color: 'from-emerald-500 to-emerald-700' },
              { symbol: 'USDC', balance: wallet?.balance_usdc || 0, color: 'from-cyan-500 to-cyan-700' },
              { symbol: 'ETH', balance: wallet?.balance_eth || 0, color: 'from-indigo-500 to-indigo-700' },
              { symbol: 'BTC', balance: wallet?.balance_btc || 0, color: 'from-orange-500 to-orange-700' },
              { symbol: 'MATIC', balance: wallet?.balance_matic || 0, color: 'from-purple-500 to-purple-700' },
            ].map((token) => (
              <div
                key={token.symbol}
                className="p-4 bg-slate-900 rounded-lg hover:bg-slate-850 transition-colors"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-10 h-10 bg-gradient-to-br ${token.color} rounded-full flex items-center justify-center`}>
                    <span className="text-sm font-bold">{token.symbol.charAt(0)}</span>
                  </div>
                  <div className="font-semibold">{token.symbol}</div>
                </div>
                <div className="text-xl font-bold">
                  {Number(token.balance).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: token.symbol === 'BTC' || token.symbol === 'ETH' ? 8 : 2
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {walletInfo && (
          <div className="mt-8 bg-slate-800 rounded-xl p-6 border border-slate-700">
            <h2 className="text-2xl font-semibold mb-6">Web3 Info</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-900 rounded-lg">
                <div className="text-sm text-slate-400 mb-1">Address</div>
                <div className="font-mono text-sm break-all">{walletInfo.address}</div>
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

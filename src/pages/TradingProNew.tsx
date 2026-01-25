import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useWeb3 } from '../contexts/Web3Context';
import { binanceAPI, BinanceTicker } from '../lib/binance';
import { tradingService, Balance, Order, Trade } from '../lib/trading';
import { dexService } from '../lib/dex';
import { TrendingUp, TrendingDown, RefreshCw, Wallet as WalletIcon } from 'lucide-react';
import { BrowserProvider } from 'ethers';

export default function TradingProNew() {
  const { user } = useAuth();
  const { walletInfo, connectWallet, isConnecting } = useWeb3();

  const [tickers, setTickers] = useState<BinanceTicker[]>([]);
  const [selectedSymbol, setSelectedSymbol] = useState('BTCUSDT');
  const [selectedTicker, setSelectedTicker] = useState<BinanceTicker | null>(null);
  const [balances, setBalances] = useState<Balance[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [walletId, setWalletId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [tradingMode, setTradingMode] = useState<'simulated' | 'dex'>('simulated');

  const [tradeForm, setTradeForm] = useState({
    type: 'buy' as 'buy' | 'sell',
    orderType: 'market' as 'market' | 'limit',
    amount: '',
    price: '',
  });

  useEffect(() => {
    if (user) {
      initializeData();
    }
  }, [user]);

  useEffect(() => {
    const interval = setInterval(updatePrices, 3000);
    return () => clearInterval(interval);
  }, [tickers]);

  const initializeData = async () => {
    try {
      const wallet = await tradingService.getSimulatedWallet(user!.id);
      if (wallet) {
        setWalletId(wallet.id);
        await Promise.all([
          loadTickers(),
          loadBalances(wallet.id),
          loadOrders(wallet.id),
          loadTrades(wallet.id),
        ]);
      }
    } catch (error) {
      console.error('Failed to initialize:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadTickers = async () => {
    try {
      const allTickers = await binanceAPI.getAllTickers();
      const usdtPairs = allTickers
        .filter(t => t.symbol.endsWith('USDT') && !t.symbol.includes('UP') && !t.symbol.includes('DOWN'))
        .sort((a, b) => parseFloat(b.quoteVolume) - parseFloat(a.quoteVolume))
        .slice(0, 50);

      setTickers(usdtPairs);

      const selected = usdtPairs.find(t => t.symbol === selectedSymbol) || usdtPairs[0];
      setSelectedTicker(selected);
      setSelectedSymbol(selected.symbol);
    } catch (error) {
      console.error('Failed to load tickers:', error);
    }
  };

  const updatePrices = async () => {
    if (tickers.length === 0) return;

    try {
      const updated = await Promise.all(
        tickers.map(t => binanceAPI.getTicker(t.symbol))
      );
      setTickers(updated);

      const selected = updated.find(t => t.symbol === selectedSymbol);
      if (selected) {
        setSelectedTicker(selected);
      }
    } catch (error) {
      console.error('Failed to update prices:', error);
    }
  };

  const loadBalances = async (wId: string) => {
    try {
      const balanceData = await tradingService.getBalances(wId);
      setBalances(balanceData);
    } catch (error) {
      console.error('Failed to load balances:', error);
    }
  };

  const loadOrders = async (wId: string) => {
    try {
      const orderData = await tradingService.getOrders(wId);
      setOrders(orderData);
    } catch (error) {
      console.error('Failed to load orders:', error);
    }
  };

  const loadTrades = async (wId: string) => {
    try {
      const tradeData = await tradingService.getTrades(wId, 20);
      setTrades(tradeData);
    } catch (error) {
      console.error('Failed to load trades:', error);
    }
  };

  const executeTrade = async () => {
    if (!selectedTicker || !user || !walletId) return;

    const amount = parseFloat(tradeForm.amount);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    try {
      const symbol = selectedTicker.symbol.replace('USDT', '/USDT');

      if (tradeForm.orderType === 'market') {
        await tradingService.createMarketOrder(
          user.id,
          walletId,
          symbol,
          tradeForm.type,
          amount
        );

        alert(`${tradeForm.type === 'buy' ? 'Bought' : 'Sold'} ${amount} ${symbol}`);
      } else {
        const price = parseFloat(tradeForm.price);
        if (isNaN(price) || price <= 0) {
          alert('Please enter a valid price');
          return;
        }

        await tradingService.createLimitOrder(
          user.id,
          walletId,
          symbol,
          tradeForm.type,
          price,
          amount
        );

        alert('Limit order placed successfully');
      }

      await Promise.all([
        loadBalances(walletId),
        loadOrders(walletId),
        loadTrades(walletId),
      ]);

      setTradeForm({ type: 'buy', orderType: 'market', amount: '', price: '' });
    } catch (error: any) {
      alert(error.message || 'Trade failed');
    }
  };

  const executeDEXSwap = async () => {
    if (!walletInfo || !selectedTicker) {
      alert('Please connect your Web3 wallet first');
      return;
    }

    const amount = parseFloat(tradeForm.amount);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    try {
      const provider = new BrowserProvider(window.ethereum);
      const commonTokens = dexService.getCommonTokens(walletInfo.chainId);

      const txHash = await dexService.swapETHForTokens(
        provider,
        walletInfo.chainId,
        commonTokens.USDT,
        amount.toString(),
        0.5
      );

      if (user && walletId) {
        await tradingService.recordDEXTrade(
          user.id,
          walletId,
          selectedTicker.symbol.replace('USDT', '/USDT'),
          'buy',
          parseFloat(selectedTicker.lastPrice),
          amount,
          txHash
        );

        await loadTrades(walletId);
      }

      alert('DEX swap completed successfully!');
    } catch (error: any) {
      alert(error.message || 'DEX swap failed');
    }
  };

  const cancelOrder = async (orderId: string) => {
    if (!user) return;

    try {
      await tradingService.cancelOrder(orderId, user.id);
      await loadOrders(walletId);
      await loadBalances(walletId);
      alert('Order cancelled');
    } catch (error: any) {
      alert(error.message || 'Failed to cancel order');
    }
  };

  const formatPrice = (price: string | number): string => {
    const num = typeof price === 'string' ? parseFloat(price) : price;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 8,
    }).format(num);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-900">
        <RefreshCw className="w-12 h-12 text-blue-500 animate-spin" />
      </div>
    );
  }

  const usdtBalance = balances.find(b => b.symbol === 'USDT');

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Live Trading</h1>

          <div className="flex items-center gap-4">
            <div className="flex gap-2 bg-slate-800 p-1 rounded-lg">
              <button
                onClick={() => setTradingMode('simulated')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  tradingMode === 'simulated'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Simulated
              </button>
              <button
                onClick={() => setTradingMode('dex')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  tradingMode === 'dex'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                DEX
              </button>
            </div>

            {tradingMode === 'dex' && (
              <button
                onClick={connectWallet}
                disabled={isConnecting || !!walletInfo}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50"
              >
                <WalletIcon className="w-5 h-5" />
                {walletInfo
                  ? `${walletInfo.address.slice(0, 6)}...${walletInfo.address.slice(-4)}`
                  : 'Connect Wallet'}
              </button>
            )}

            {usdtBalance && (
              <div className="px-4 py-2 bg-slate-800 rounded-lg">
                <span className="text-slate-400 text-sm">Balance: </span>
                <span className="font-bold">{formatPrice(usdtBalance.available)}</span>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-3 bg-slate-800 rounded-xl p-4 max-h-screen overflow-y-auto">
            <h2 className="text-lg font-semibold mb-4">Markets</h2>
            <div className="space-y-2">
              {tickers.map(ticker => (
                <button
                  key={ticker.symbol}
                  onClick={() => {
                    setSelectedSymbol(ticker.symbol);
                    setSelectedTicker(ticker);
                  }}
                  className={`w-full p-3 rounded-lg transition-colors text-left ${
                    selectedSymbol === ticker.symbol
                      ? 'bg-blue-600'
                      : 'bg-slate-700 hover:bg-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium">{ticker.symbol}</span>
                    <div className={`flex items-center gap-1 text-sm ${
                      parseFloat(ticker.priceChangePercent) >= 0
                        ? 'text-green-400'
                        : 'text-red-400'
                    }`}>
                      {parseFloat(ticker.priceChangePercent) >= 0 ? (
                        <TrendingUp className="w-4 h-4" />
                      ) : (
                        <TrendingDown className="w-4 h-4" />
                      )}
                      {parseFloat(ticker.priceChangePercent).toFixed(2)}%
                    </div>
                  </div>
                  <div className="text-sm text-slate-300">
                    {formatPrice(ticker.lastPrice)}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="col-span-6 space-y-6">
            {selectedTicker && (
              <>
                <div className="bg-slate-800 rounded-xl p-6">
                  <h2 className="text-2xl font-bold mb-2">{selectedTicker.symbol}</h2>
                  <div className="flex items-baseline gap-4 mb-4">
                    <span className="text-4xl font-bold">
                      {formatPrice(selectedTicker.lastPrice)}
                    </span>
                    <span className={`text-xl ${
                      parseFloat(selectedTicker.priceChangePercent) >= 0
                        ? 'text-green-400'
                        : 'text-red-400'
                    }`}>
                      {parseFloat(selectedTicker.priceChangePercent) >= 0 ? '+' : ''}
                      {parseFloat(selectedTicker.priceChangePercent).toFixed(2)}%
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <div className="text-slate-400">24h High</div>
                      <div className="font-medium">{formatPrice(selectedTicker.highPrice)}</div>
                    </div>
                    <div>
                      <div className="text-slate-400">24h Low</div>
                      <div className="font-medium">{formatPrice(selectedTicker.lowPrice)}</div>
                    </div>
                    <div>
                      <div className="text-slate-400">24h Volume</div>
                      <div className="font-medium">
                        {parseFloat(selectedTicker.volume).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-800 rounded-xl p-6">
                  <h3 className="text-lg font-semibold mb-4">Place Order</h3>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <button
                      onClick={() => setTradeForm({ ...tradeForm, type: 'buy' })}
                      className={`py-3 rounded-lg font-semibold transition-colors ${
                        tradeForm.type === 'buy'
                          ? 'bg-green-600 text-white'
                          : 'bg-slate-700 text-slate-400'
                      }`}
                    >
                      BUY
                    </button>
                    <button
                      onClick={() => setTradeForm({ ...tradeForm, type: 'sell' })}
                      className={`py-3 rounded-lg font-semibold transition-colors ${
                        tradeForm.type === 'sell'
                          ? 'bg-red-600 text-white'
                          : 'bg-slate-700 text-slate-400'
                      }`}
                    >
                      SELL
                    </button>
                  </div>

                  {tradingMode === 'simulated' && (
                    <div className="flex gap-2 mb-4">
                      <button
                        onClick={() => setTradeForm({ ...tradeForm, orderType: 'market' })}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                          tradeForm.orderType === 'market'
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-700 text-slate-400'
                        }`}
                      >
                        Market
                      </button>
                      <button
                        onClick={() => setTradeForm({ ...tradeForm, orderType: 'limit' })}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                          tradeForm.orderType === 'limit'
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-700 text-slate-400'
                        }`}
                      >
                        Limit
                      </button>
                    </div>
                  )}

                  {tradeForm.orderType === 'limit' && tradingMode === 'simulated' && (
                    <div className="mb-4">
                      <label className="block text-sm text-slate-400 mb-2">Price (USDT)</label>
                      <input
                        type="number"
                        step="any"
                        value={tradeForm.price}
                        onChange={(e) => setTradeForm({ ...tradeForm, price: e.target.value })}
                        placeholder={selectedTicker.lastPrice}
                        className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  )}

                  <div className="mb-4">
                    <label className="block text-sm text-slate-400 mb-2">
                      Amount ({selectedTicker.symbol.replace('USDT', '')})
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={tradeForm.amount}
                      onChange={(e) => setTradeForm({ ...tradeForm, amount: e.target.value })}
                      placeholder="0.00"
                      className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <button
                    onClick={tradingMode === 'simulated' ? executeTrade : executeDEXSwap}
                    disabled={!tradeForm.amount}
                    className={`w-full py-3 rounded-lg font-semibold transition-colors ${
                      tradeForm.type === 'buy'
                        ? 'bg-green-600 hover:bg-green-700'
                        : 'bg-red-600 hover:bg-red-700'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {tradingMode === 'dex' ? 'Execute DEX Swap' : `${tradeForm.type.toUpperCase()} ${selectedTicker.symbol}`}
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="col-span-3 space-y-6">
            <div className="bg-slate-800 rounded-xl p-4">
              <h3 className="text-lg font-semibold mb-4">Balances</h3>
              <div className="space-y-2">
                {balances.length > 0 ? (
                  balances.map(balance => (
                    <div key={balance.symbol} className="flex justify-between py-2 border-b border-slate-700">
                      <span className="font-medium">{balance.symbol}</span>
                      <div className="text-right">
                        <div className="text-sm">{balance.available.toFixed(8)}</div>
                        {balance.locked > 0 && (
                          <div className="text-xs text-slate-400">
                            Locked: {balance.locked.toFixed(8)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-slate-400 text-sm">No balances</div>
                )}
              </div>
            </div>

            <div className="bg-slate-800 rounded-xl p-4 max-h-96 overflow-y-auto">
              <h3 className="text-lg font-semibold mb-4">Open Orders</h3>
              <div className="space-y-2">
                {orders.filter(o => o.status === 'pending' || o.status === 'partial').length > 0 ? (
                  orders
                    .filter(o => o.status === 'pending' || o.status === 'partial')
                    .map(order => (
                      <div key={order.id} className="p-3 bg-slate-700 rounded-lg">
                        <div className="flex justify-between items-start mb-2">
                          <span className={`font-medium ${
                            order.side === 'buy' ? 'text-green-400' : 'text-red-400'
                          }`}>
                            {order.side.toUpperCase()}
                          </span>
                          <button
                            onClick={() => cancelOrder(order.id)}
                            className="text-xs text-red-400 hover:text-red-300"
                          >
                            Cancel
                          </button>
                        </div>
                        <div className="text-sm text-slate-300">
                          {order.symbol} @ {formatPrice(order.price)}
                        </div>
                        <div className="text-xs text-slate-400">
                          {order.filled} / {order.amount}
                        </div>
                      </div>
                    ))
                ) : (
                  <div className="text-slate-400 text-sm">No open orders</div>
                )}
              </div>
            </div>

            <div className="bg-slate-800 rounded-xl p-4 max-h-96 overflow-y-auto">
              <h3 className="text-lg font-semibold mb-4">Recent Trades</h3>
              <div className="space-y-2">
                {trades.length > 0 ? (
                  trades.map(trade => (
                    <div key={trade.id} className="p-2 border-b border-slate-700">
                      <div className="flex justify-between items-center">
                        <span className={`text-sm font-medium ${
                          trade.side === 'buy' ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {trade.side.toUpperCase()}
                        </span>
                        <span className="text-xs text-slate-400">
                          {new Date(trade.created_at).toLocaleTimeString()}
                        </span>
                      </div>
                      <div className="text-sm text-slate-300">
                        {trade.amount.toFixed(8)} @ {formatPrice(trade.price)}
                      </div>
                      {trade.tx_hash && (
                        <div className="text-xs text-blue-400 truncate">
                          TX: {trade.tx_hash.slice(0, 10)}...
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-slate-400 text-sm">No trades yet</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

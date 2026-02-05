import { supabase } from './supabase';
import { binanceAPI } from './binance';

export interface Order {
  id: string;
  symbol: string;
  side: 'buy' | 'sell';
  type: 'market' | 'limit';
  price: number;
  amount: number;
  filled: number;
  status: 'pending' | 'filled' | 'cancelled' | 'partial';
  created_at: string;
}

export interface Trade {
  id: string;
  symbol: string;
  side: 'buy' | 'sell';
  price: number;
  amount: number;
  fee: number;
  total: number;
  trade_type: 'simulated' | 'dex';
  tx_hash?: string;
  created_at: string;
}

export interface Balance {
  symbol: string;
  amount: number;
  locked: number;
  available: number;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'transaction';
  category: 'trade' | 'presale' | 'staking' | 'wallet' | 'system';
  is_read: boolean;
  related_transaction_id?: string;
  metadata: Record<string, any>;
  created_at: string;
}

export interface Wallet {
  id: string;
  user_id: string;
  wallet_type: 'real' | 'simulated';
  wallet_address: string;
  balance_usd: number;
  balance_yab: number;
  balance_eth: number;
  balance_matic: number;
  balance_usdt: number;
  balance_usdc: number;
  balance_btc: number;
  created_at: string;
  updated_at: string;
}

class TradingService {
  async getSimulatedWallet(userId: string): Promise<Wallet | null> {
    const { data, error } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', userId)
      .eq('wallet_type', 'simulated')
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async getNotifications(userId: string, limit: number = 20): Promise<Notification[]> {
    const { data, error } = await supabase
      .from('user_notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  }

  async getUnreadNotificationCount(userId: string): Promise<number> {
    const { count, error } = await supabase
      .from('user_notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) throw error;
    return count || 0;
  }

  async markNotificationAsRead(notificationId: string): Promise<void> {
    const { error } = await supabase
      .from('user_notifications')
      .update({ is_read: true })
      .eq('id', notificationId);

    if (error) throw error;
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    const { error } = await supabase
      .from('user_notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) throw error;
  }

  async getOrCreateSimulatedWallet(userId: string) {
    let wallet = await this.getSimulatedWallet(userId);

    if (!wallet) {
      const { data: newWallet, error: walletError } = await supabase
        .from('wallets')
        .upsert({
          user_id: userId,
          wallet_type: 'simulated',
          balance_usd: 10000,
        }, {
          onConflict: 'user_id,wallet_type',
          ignoreDuplicates: true,
        })
        .select()
        .maybeSingle();

      if (walletError) throw walletError;

      wallet = newWallet || await this.getSimulatedWallet(userId);

      if (!wallet) throw new Error('Failed to create wallet');

      const { data: existingBalance } = await supabase
        .from('balances')
        .select('id')
        .eq('wallet_id', wallet.id)
        .eq('symbol', 'USDT')
        .maybeSingle();

      if (!existingBalance) {
        await supabase
          .from('balances')
          .insert({
            wallet_id: wallet.id,
            user_id: userId,
            symbol: 'USDT',
            amount: 10000,
            locked: 0,
          });
      }
    }

    return wallet;
  }

  async getBalances(walletId: string): Promise<Balance[]> {
    const { data, error } = await supabase
      .from('balances')
      .select('*')
      .eq('wallet_id', walletId);

    if (error) throw error;

    return (data || []).map(b => ({
      symbol: b.symbol,
      amount: parseFloat(b.amount),
      locked: parseFloat(b.locked),
      available: parseFloat(b.amount) - parseFloat(b.locked),
    }));
  }

  async getBalance(walletId: string, symbol: string): Promise<Balance | null> {
    const { data, error } = await supabase
      .from('balances')
      .select('*')
      .eq('wallet_id', walletId)
      .eq('symbol', symbol)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    return {
      symbol: data.symbol,
      amount: parseFloat(data.amount),
      locked: parseFloat(data.locked),
      available: parseFloat(data.amount) - parseFloat(data.locked),
    };
  }

  async createMarketOrder(
    userId: string,
    walletId: string,
    symbol: string,
    side: 'buy' | 'sell',
    amount: number
  ): Promise<Trade> {
    const ticker = await binanceAPI.getTicker(symbol.replace('/', ''));
    const currentPrice = parseFloat(ticker.lastPrice);

    const [baseSymbol, quoteSymbol] = symbol.split('/');

    if (side === 'buy') {
      const total = amount * currentPrice;
      const balance = await this.getBalance(walletId, quoteSymbol);

      if (!balance || balance.available < total) {
        throw new Error(`Insufficient ${quoteSymbol} balance`);
      }

      await this.updateBalance(walletId, userId, quoteSymbol, -total, 0);
      await this.updateBalance(walletId, userId, baseSymbol, amount, 0);
    } else {
      const balance = await this.getBalance(walletId, baseSymbol);

      if (!balance || balance.available < amount) {
        throw new Error(`Insufficient ${baseSymbol} balance`);
      }

      const total = amount * currentPrice;
      await this.updateBalance(walletId, userId, baseSymbol, -amount, 0);
      await this.updateBalance(walletId, userId, quoteSymbol, total, 0);
    }

    const fee = amount * currentPrice * 0.001;
    const total = amount * currentPrice;

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: userId,
        wallet_id: walletId,
        symbol,
        side,
        type: 'market',
        price: currentPrice,
        amount,
        filled: amount,
        status: 'filled',
      })
      .select()
      .single();

    if (orderError) throw orderError;

    const { data: trade, error: tradeError } = await supabase
      .from('trades')
      .insert({
        user_id: userId,
        wallet_id: walletId,
        order_id: order.id,
        symbol,
        side,
        price: currentPrice,
        amount,
        fee,
        total,
        trade_type: 'simulated',
      })
      .select()
      .single();

    if (tradeError) throw tradeError;

    return {
      id: trade.id,
      symbol: trade.symbol,
      side: trade.side,
      price: parseFloat(trade.price),
      amount: parseFloat(trade.amount),
      fee: parseFloat(trade.fee),
      total: parseFloat(trade.total),
      trade_type: trade.trade_type,
      created_at: trade.created_at,
    };
  }

  async createLimitOrder(
    userId: string,
    walletId: string,
    symbol: string,
    side: 'buy' | 'sell',
    price: number,
    amount: number
  ): Promise<Order> {
    const [baseSymbol, quoteSymbol] = symbol.split('/');

    if (side === 'buy') {
      const total = amount * price;
      const balance = await this.getBalance(walletId, quoteSymbol);

      if (!balance || balance.available < total) {
        throw new Error(`Insufficient ${quoteSymbol} balance`);
      }

      await this.updateBalance(walletId, userId, quoteSymbol, 0, total);
    } else {
      const balance = await this.getBalance(walletId, baseSymbol);

      if (!balance || balance.available < amount) {
        throw new Error(`Insufficient ${baseSymbol} balance`);
      }

      await this.updateBalance(walletId, userId, baseSymbol, 0, amount);
    }

    const { data, error } = await supabase
      .from('orders')
      .insert({
        user_id: userId,
        wallet_id: walletId,
        symbol,
        side,
        type: 'limit',
        price,
        amount,
        filled: 0,
        status: 'pending',
      })
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      symbol: data.symbol,
      side: data.side,
      type: data.type,
      price: parseFloat(data.price),
      amount: parseFloat(data.amount),
      filled: parseFloat(data.filled),
      status: data.status,
      created_at: data.created_at,
    };
  }

  async cancelOrder(orderId: string, userId: string): Promise<void> {
    const { data: order, error: fetchError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .eq('user_id', userId)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (!order) throw new Error('Order not found');

    if (order.status !== 'pending' && order.status !== 'partial') {
      throw new Error('Only pending or partial orders can be cancelled');
    }

    const [baseSymbol, quoteSymbol] = order.symbol.split('/');
    const unfilledAmount = parseFloat(order.amount) - parseFloat(order.filled);

    if (order.side === 'buy') {
      const lockedAmount = unfilledAmount * parseFloat(order.price);
      await this.updateBalance(order.wallet_id, userId, quoteSymbol, 0, -lockedAmount);
    } else {
      await this.updateBalance(order.wallet_id, userId, baseSymbol, 0, -unfilledAmount);
    }

    const { error: updateError } = await supabase
      .from('orders')
      .update({ status: 'cancelled' })
      .eq('id', orderId);

    if (updateError) throw updateError;
  }

  async getOrders(walletId: string, status?: string): Promise<Order[]> {
    let query = supabase
      .from('orders')
      .select('*')
      .eq('wallet_id', walletId)
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query;

    if (error) throw error;

    return (data || []).map(o => ({
      id: o.id,
      symbol: o.symbol,
      side: o.side,
      type: o.type,
      price: parseFloat(o.price),
      amount: parseFloat(o.amount),
      filled: parseFloat(o.filled),
      status: o.status,
      created_at: o.created_at,
    }));
  }

  async getTrades(walletId: string, limit: number = 50): Promise<Trade[]> {
    const { data, error } = await supabase
      .from('trades')
      .select('*')
      .eq('wallet_id', walletId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    return (data || []).map(t => ({
      id: t.id,
      symbol: t.symbol,
      side: t.side,
      price: parseFloat(t.price),
      amount: parseFloat(t.amount),
      fee: parseFloat(t.fee),
      total: parseFloat(t.total),
      trade_type: t.trade_type,
      tx_hash: t.tx_hash,
      created_at: t.created_at,
    }));
  }

  private async updateBalance(
    walletId: string,
    userId: string,
    symbol: string,
    amountDelta: number,
    lockedDelta: number
  ): Promise<void> {
    const { data: existing } = await supabase
      .from('balances')
      .select('*')
      .eq('wallet_id', walletId)
      .eq('symbol', symbol)
      .maybeSingle();

    if (existing) {
      const newAmount = parseFloat(existing.amount) + amountDelta;
      const newLocked = parseFloat(existing.locked) + lockedDelta;

      if (newAmount < 0 || newLocked < 0) {
        throw new Error('Insufficient balance');
      }

      const { error } = await supabase
        .from('balances')
        .update({
          amount: newAmount,
          locked: newLocked,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id);

      if (error) throw error;
    } else {
      if (amountDelta < 0) {
        throw new Error('Insufficient balance');
      }

      const { error } = await supabase
        .from('balances')
        .insert({
          wallet_id: walletId,
          user_id: userId,
          symbol,
          amount: amountDelta,
          locked: lockedDelta,
        });

      if (error) throw error;
    }
  }

  async recordDEXTrade(
    userId: string,
    walletId: string,
    symbol: string,
    side: 'buy' | 'sell',
    price: number,
    amount: number,
    txHash: string
  ): Promise<Trade> {
    const fee = amount * price * 0.003;
    const total = amount * price;

    const { data, error } = await supabase
      .from('trades')
      .insert({
        user_id: userId,
        wallet_id: walletId,
        symbol,
        side,
        price,
        amount,
        fee,
        total,
        trade_type: 'dex',
        tx_hash: txHash,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      symbol: data.symbol,
      side: data.side,
      price: parseFloat(data.price),
      amount: parseFloat(data.amount),
      fee: parseFloat(data.fee),
      total: parseFloat(data.total),
      trade_type: data.trade_type,
      tx_hash: data.tx_hash,
      created_at: data.created_at,
    };
  }
}

export const tradingService = new TradingService();

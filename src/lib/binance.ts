export interface BinanceTicker {
  symbol: string;
  priceChange: string;
  priceChangePercent: string;
  lastPrice: string;
  bidPrice: string;
  askPrice: string;
  volume: string;
  quoteVolume: string;
  openPrice: string;
  highPrice: string;
  lowPrice: string;
}

export interface BinanceOrderBookEntry {
  price: string;
  quantity: string;
}

export interface BinanceOrderBook {
  lastUpdateId: number;
  bids: BinanceOrderBookEntry[];
  asks: BinanceOrderBookEntry[];
}

export interface BinanceTrade {
  id: number;
  price: string;
  qty: string;
  time: number;
  isBuyerMaker: boolean;
}

export interface BinanceKline {
  openTime: number;
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
  closeTime: number;
}

const BINANCE_API_BASE = 'https://api.binance.com/api/v3';

class BinanceAPI {
  private async fetchBinance<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(`${BINANCE_API_BASE}${endpoint}`);

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, value);
      });
    }

    const response = await fetch(url.toString());

    if (!response.ok) {
      throw new Error(`Binance API error: ${response.statusText}`);
    }

    return response.json();
  }

  async getTicker(symbol: string): Promise<BinanceTicker> {
    return this.fetchBinance<BinanceTicker>('/ticker/24hr', { symbol });
  }

  async getAllTickers(): Promise<BinanceTicker[]> {
    return this.fetchBinance<BinanceTicker[]>('/ticker/24hr');
  }

  async getOrderBook(symbol: string, limit: number = 20): Promise<BinanceOrderBook> {
    return this.fetchBinance<BinanceOrderBook>('/depth', {
      symbol,
      limit: limit.toString(),
    });
  }

  async getRecentTrades(symbol: string, limit: number = 100): Promise<BinanceTrade[]> {
    return this.fetchBinance<BinanceTrade[]>('/trades', {
      symbol,
      limit: limit.toString(),
    });
  }

  async getKlines(
    symbol: string,
    interval: '1m' | '5m' | '15m' | '1h' | '4h' | '1d' | '1w',
    limit: number = 100
  ): Promise<BinanceKline[]> {
    const rawData = await this.fetchBinance<any[]>('/klines', {
      symbol,
      interval,
      limit: limit.toString(),
    });

    return rawData.map(k => ({
      openTime: k[0],
      open: k[1],
      high: k[2],
      low: k[3],
      close: k[4],
      volume: k[5],
      closeTime: k[6],
    }));
  }

  async getExchangeInfo() {
    return this.fetchBinance<any>('/exchangeInfo');
  }

  createWebSocket(symbol: string, streams: string[]): WebSocket {
    const streamNames = streams.map(s => `${symbol.toLowerCase()}@${s}`).join('/');
    return new WebSocket(`wss://stream.binance.com:9443/stream?streams=${streamNames}`);
  }

  createTickerWebSocket(symbol: string): WebSocket {
    return new WebSocket(`wss://stream.binance.com:9443/ws/${symbol.toLowerCase()}@ticker`);
  }

  createTradeWebSocket(symbol: string): WebSocket {
    return new WebSocket(`wss://stream.binance.com:9443/ws/${symbol.toLowerCase()}@trade`);
  }

  createDepthWebSocket(symbol: string): WebSocket {
    return new WebSocket(`wss://stream.binance.com:9443/ws/${symbol.toLowerCase()}@depth20@100ms`);
  }

  createKlineWebSocket(symbol: string, interval: string): WebSocket {
    return new WebSocket(`wss://stream.binance.com:9443/ws/${symbol.toLowerCase()}@kline_${interval}`);
  }
}

export const binanceAPI = new BinanceAPI();

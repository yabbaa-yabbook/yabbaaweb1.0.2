export interface CryptoData {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap_change_24h: number;
  market_cap_change_percentage_24h: number;
  circulating_supply: number;
  total_supply: number;
  max_supply: number;
  ath: number;
  ath_change_percentage: number;
  ath_date: string;
  atl: number;
  atl_change_percentage: number;
  atl_date: string;
  last_updated: string;
  sparkline_in_7d?: {
    price: number[];
  };
}

const COINGECKO_API = 'https://api.coingecko.com/api/v3';

export const fetchCryptoData = async (): Promise<CryptoData[]> => {
  try {
    const response = await fetch(
      `${COINGECKO_API}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=true&price_change_percentage=24h`
    );
    if (!response.ok) throw new Error('Failed to fetch crypto data');
    return await response.json();
  } catch (error) {
    console.error('Error fetching crypto data:', error);
    return [];
  }
};

export const fetchCryptoDetails = async (id: string): Promise<any> => {
  try {
    const response = await fetch(`${COINGECKO_API}/coins/${id}`);
    if (!response.ok) throw new Error('Failed to fetch crypto details');
    return await response.json();
  } catch (error) {
    console.error('Error fetching crypto details:', error);
    return null;
  }
};

export const fetchTopCryptos = async (limit: number = 20): Promise<any[]> => {
  try {
    const response = await fetch(
      `${COINGECKO_API}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${limit}&page=1&sparkline=false&price_change_percentage=24h`
    );
    if (!response.ok) throw new Error('Failed to fetch top cryptos');
    return await response.json();
  } catch (error) {
    console.error('Error fetching top cryptos:', error);
    return [];
  }
};

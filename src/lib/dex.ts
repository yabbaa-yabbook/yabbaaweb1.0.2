import { Contract, BrowserProvider, parseUnits, formatUnits } from 'ethers';

const UNISWAP_V2_ROUTER_ADDRESS = '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D';
const PANCAKESWAP_ROUTER_ADDRESS = '0x10ED43C718714eb63d5aA57B78B54704E256024E';
const QUICKSWAP_ROUTER_ADDRESS = '0xa5E0829CaCEd8fFDD4De3c43696c57F7D7A678ff';

const ROUTER_ABI = [
  'function getAmountsOut(uint amountIn, address[] memory path) public view returns (uint[] memory amounts)',
  'function swapExactTokensForTokens(uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline) external returns (uint[] memory amounts)',
  'function swapExactETHForTokens(uint amountOutMin, address[] calldata path, address to, uint deadline) external payable returns (uint[] memory amounts)',
  'function swapExactTokensForETH(uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline) external returns (uint[] memory amounts)',
];

const ERC20_ABI = [
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function decimals() view returns (uint8)',
];

export interface SwapQuote {
  amountIn: string;
  amountOut: string;
  path: string[];
  priceImpact: string;
}

export interface SwapParams {
  tokenIn: string;
  tokenOut: string;
  amountIn: string;
  slippage: number;
  deadline?: number;
}

const COMMON_TOKENS: Record<number, Record<string, string>> = {
  1: {
    WETH: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    USDT: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
    USDC: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    DAI: '0x6B175474E89094C44Da98b954EedeAC495271d0F',
  },
  56: {
    WBNB: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c',
    BUSD: '0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56',
    USDT: '0x55d398326f99059fF775485246999027B3197955',
  },
  137: {
    WMATIC: '0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270',
    USDT: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
    USDC: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
    DAI: '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063',
    WETH: '0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619',
  },
};

class DEXService {
  private getRouterAddress(chainId: number): string {
    if (chainId === 1) {
      return UNISWAP_V2_ROUTER_ADDRESS;
    } else if (chainId === 56) {
      return PANCAKESWAP_ROUTER_ADDRESS;
    } else if (chainId === 137) {
      return QUICKSWAP_ROUTER_ADDRESS;
    }
    return QUICKSWAP_ROUTER_ADDRESS;
  }

  async getQuote(
    provider: BrowserProvider,
    chainId: number,
    tokenIn: string,
    tokenOut: string,
    amountIn: string
  ): Promise<SwapQuote> {
    const routerAddress = this.getRouterAddress(chainId);
    const router = new Contract(routerAddress, ROUTER_ABI, provider);

    const tokenInContract = new Contract(tokenIn, ERC20_ABI, provider);
    const decimalsIn = await tokenInContract.decimals();

    const amountInWei = parseUnits(amountIn, decimalsIn);
    const path = [tokenIn, tokenOut];

    try {
      const amounts = await router.getAmountsOut(amountInWei, path);
      const amountOut = amounts[1];

      const tokenOutContract = new Contract(tokenOut, ERC20_ABI, provider);
      const decimalsOut = await tokenOutContract.decimals();

      return {
        amountIn,
        amountOut: formatUnits(amountOut, decimalsOut),
        path,
        priceImpact: '0.5',
      };
    } catch (error) {
      throw new Error('Unable to get quote. Please check token addresses and liquidity.');
    }
  }

  async swap(
    provider: BrowserProvider,
    chainId: number,
    params: SwapParams
  ): Promise<string> {
    const signer = await provider.getSigner();
    const routerAddress = this.getRouterAddress(chainId);
    const router = new Contract(routerAddress, ROUTER_ABI, signer);

    const tokenInContract = new Contract(params.tokenIn, ERC20_ABI, signer);
    const decimalsIn = await tokenInContract.decimals();
    const amountInWei = parseUnits(params.amountIn, decimalsIn);

    const userAddress = await signer.getAddress();
    const allowance = await tokenInContract.allowance(userAddress, routerAddress);

    if (allowance < amountInWei) {
      const approveTx = await tokenInContract.approve(routerAddress, amountInWei);
      await approveTx.wait();
    }

    const quote = await this.getQuote(
      provider,
      chainId,
      params.tokenIn,
      params.tokenOut,
      params.amountIn
    );

    const amountOutMin = parseUnits(
      (parseFloat(quote.amountOut) * (1 - params.slippage / 100)).toString(),
      await new Contract(params.tokenOut, ERC20_ABI, provider).decimals()
    );

    const deadline = params.deadline || Math.floor(Date.now() / 1000) + 60 * 20;

    try {
      const tx = await router.swapExactTokensForTokens(
        amountInWei,
        amountOutMin,
        [params.tokenIn, params.tokenOut],
        userAddress,
        deadline
      );

      const receipt = await tx.wait();
      return receipt?.hash || '';
    } catch (error: any) {
      throw new Error(error.message || 'Swap failed');
    }
  }

  async swapETHForTokens(
    provider: BrowserProvider,
    chainId: number,
    tokenOut: string,
    amountIn: string,
    slippage: number = 0.5
  ): Promise<string> {
    const signer = await provider.getSigner();
    const routerAddress = this.getRouterAddress(chainId);
    const router = new Contract(routerAddress, ROUTER_ABI, signer);

    const wrappedToken = chainId === 137
      ? COMMON_TOKENS[137].WMATIC
      : chainId === 56
      ? COMMON_TOKENS[56].WBNB
      : COMMON_TOKENS[1].WETH;
    const amountInWei = parseUnits(amountIn, 18);

    const amounts = await router.getAmountsOut(amountInWei, [wrappedToken, tokenOut]);
    const amountOutMin = amounts[1] * BigInt(Math.floor((1 - slippage / 100) * 100)) / BigInt(100);

    const deadline = Math.floor(Date.now() / 1000) + 60 * 20;
    const userAddress = await signer.getAddress();

    try {
      const tx = await router.swapExactETHForTokens(
        amountOutMin,
        [wrappedToken, tokenOut],
        userAddress,
        deadline,
        { value: amountInWei }
      );

      const receipt = await tx.wait();
      return receipt?.hash || '';
    } catch (error: any) {
      throw new Error(error.message || 'Swap failed');
    }
  }

  getCommonTokens(chainId: number): Record<string, string> {
    return COMMON_TOKENS[chainId] || COMMON_TOKENS[1];
  }
}

export const dexService = new DEXService();

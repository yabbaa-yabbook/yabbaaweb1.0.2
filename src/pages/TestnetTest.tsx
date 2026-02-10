import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { ArrowRight, Coins, Lock, Flame, CheckCircle, AlertCircle, Loader, RefreshCw, History, Info } from 'lucide-react';
import { useWeb3 } from '../contexts/Web3Context';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

const TESTNET_ADDRESSES = {
  token: '0x77DbEEe6f3ea2de4A22A3fBB23F7EEE75c14df58',
  staking: '0xCb18f88A14b84d54fDF10A43B5C9E44d851f3F77',
  timelock: '0xA882D9bAeE7fa8A3EBdCDE54031E54Ef2Be32bb2'
};

const TOKEN_ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function totalSupply() view returns (uint256)',
  'function balanceOf(address) view returns (uint256)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function buyTaxRate() view returns (uint256)',
  'function sellTaxRate() view returns (uint256)',
  'function burnRate() view returns (uint256)',
  'function totalBurned() view returns (uint256)'
];

const STAKING_ABI = [
  'function stake(uint256 amount)',
  'function unstake(uint256 amount)',
  'function claimRewards()',
  'function getStakedAmount(address user) view returns (uint256)',
  'function getPendingRewards(address user) view returns (uint256)',
  'function totalStaked() view returns (uint256)',
  'function rewardRate() view returns (uint256)'
];

interface TestResult {
  test: string;
  status: 'success' | 'error' | 'pending';
  message: string;
  txHash?: string;
}

interface TestHistory {
  id: string;
  test_type: string;
  status: string;
  message: string;
  tx_hash: string | null;
  amount: number;
  created_at: string;
}

export default function TestnetTest() {
  const { account, signer } = useWeb3();
  const { user } = useAuth();
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [testHistory, setTestHistory] = useState<TestHistory[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [tokenInfo, setTokenInfo] = useState<any>(null);
  const [stakingInfo, setStakingInfo] = useState<any>(null);

  const addTestResult = (result: TestResult) => {
    setTestResults(prev => [...prev, result]);
  };

  const saveTestResult = async (testType: string, status: string, message: string, txHash?: string, amount?: number) => {
    if (!user) return;

    try {
      await supabase.from('testnet_tests').insert({
        user_id: user.id,
        test_type: testType,
        status,
        message,
        tx_hash: txHash || null,
        contract_address: TESTNET_ADDRESSES.token,
        amount: amount || 0
      });

      await loadTestHistory();
    } catch (error) {
      console.error('Error saving test result:', error);
    }
  };

  const loadTestHistory = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('testnet_tests')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setTestHistory(data || []);
    } catch (error) {
      console.error('Error loading test history:', error);
    }
  };

  const loadContractInfo = async () => {
    if (!signer) return;

    try {
      const tokenContract = new ethers.Contract(TESTNET_ADDRESSES.token, TOKEN_ABI, signer);
      const stakingContract = new ethers.Contract(TESTNET_ADDRESSES.staking, STAKING_ABI, signer);

      const [name, symbol, decimals, totalSupply, balance, buyTax, sellTax, burnRate, totalBurned] = await Promise.all([
        tokenContract.name(),
        tokenContract.symbol(),
        tokenContract.decimals(),
        tokenContract.totalSupply(),
        tokenContract.balanceOf(account),
        tokenContract.buyTaxRate(),
        tokenContract.sellTaxRate(),
        tokenContract.burnRate(),
        tokenContract.totalBurned()
      ]);

      setTokenInfo({
        name,
        symbol,
        decimals,
        totalSupply: ethers.formatUnits(totalSupply, decimals),
        balance: ethers.formatUnits(balance, decimals),
        buyTax: Number(buyTax) / 100,
        sellTax: Number(sellTax) / 100,
        burnRate: Number(burnRate) / 100,
        totalBurned: ethers.formatUnits(totalBurned, decimals)
      });

      const [stakedAmount, pendingRewards, totalStaked, rewardRate] = await Promise.all([
        stakingContract.getStakedAmount(account),
        stakingContract.getPendingRewards(account),
        stakingContract.totalStaked(),
        stakingContract.rewardRate()
      ]);

      setStakingInfo({
        stakedAmount: ethers.formatUnits(stakedAmount, decimals),
        pendingRewards: ethers.formatUnits(pendingRewards, decimals),
        totalStaked: ethers.formatUnits(totalStaked, decimals),
        rewardRate: Number(rewardRate) / 100
      });
    } catch (error: any) {
      console.error('Error loading contract info:', error);
    }
  };

  useEffect(() => {
    if (signer && account) {
      loadContractInfo();
    }
  }, [signer, account]);

  useEffect(() => {
    if (user) {
      loadTestHistory();
    }
  }, [user]);

  const testTokenTransfer = async () => {
    if (!signer) return;

    setIsLoading(true);
    try {
      const tokenContract = new ethers.Contract(TESTNET_ADDRESSES.token, TOKEN_ABI, signer);
      const decimals = await tokenContract.decimals();
      const amount = ethers.parseUnits('100', decimals);

      const testAddress = '0x0000000000000000000000000000000000000001';

      addTestResult({
        test: 'Token Transfer',
        status: 'pending',
        message: 'Transfering 100 YAB tokens...'
      });

      const tx = await tokenContract.transfer(testAddress, amount);
      await tx.wait();

      addTestResult({
        test: 'Token Transfer',
        status: 'success',
        message: 'Successfully transferred 100 YAB tokens',
        txHash: tx.hash
      });

      await saveTestResult('token_transfer', 'success', 'Successfully transferred 100 YAB tokens', tx.hash, 100);
      await loadContractInfo();
    } catch (error: any) {
      const errorMsg = error.message || 'Transfer failed';
      addTestResult({
        test: 'Token Transfer',
        status: 'error',
        message: errorMsg
      });
      await saveTestResult('token_transfer', 'error', errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const testStaking = async () => {
    if (!signer) return;

    setIsLoading(true);
    try {
      const tokenContract = new ethers.Contract(TESTNET_ADDRESSES.token, TOKEN_ABI, signer);
      const stakingContract = new ethers.Contract(TESTNET_ADDRESSES.staking, STAKING_ABI, signer);
      const decimals = await tokenContract.decimals();
      const amount = ethers.parseUnits('1000', decimals);

      addTestResult({
        test: 'Staking',
        status: 'pending',
        message: 'Approving tokens for staking...'
      });

      const approveTx = await tokenContract.approve(TESTNET_ADDRESSES.staking, amount);
      await approveTx.wait();

      addTestResult({
        test: 'Staking',
        status: 'pending',
        message: 'Staking 1000 YAB tokens...'
      });

      const stakeTx = await stakingContract.stake(amount);
      await stakeTx.wait();

      addTestResult({
        test: 'Staking',
        status: 'success',
        message: 'Successfully staked 1000 YAB tokens',
        txHash: stakeTx.hash
      });

      await saveTestResult('staking', 'success', 'Successfully staked 1000 YAB tokens', stakeTx.hash, 1000);
      await loadContractInfo();
    } catch (error: any) {
      const errorMsg = error.message || 'Staking failed';
      addTestResult({
        test: 'Staking',
        status: 'error',
        message: errorMsg
      });
      await saveTestResult('staking', 'error', errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const testUnstaking = async () => {
    if (!signer) return;

    setIsLoading(true);
    try {
      const tokenContract = new ethers.Contract(TESTNET_ADDRESSES.token, TOKEN_ABI, signer);
      const stakingContract = new ethers.Contract(TESTNET_ADDRESSES.staking, STAKING_ABI, signer);
      const decimals = await tokenContract.decimals();
      const amount = ethers.parseUnits('500', decimals);

      addTestResult({
        test: 'Unstaking',
        status: 'pending',
        message: 'Unstaking 500 YAB tokens...'
      });

      const tx = await stakingContract.unstake(amount);
      await tx.wait();

      addTestResult({
        test: 'Unstaking',
        status: 'success',
        message: 'Successfully unstaked 500 YAB tokens',
        txHash: tx.hash
      });

      await saveTestResult('unstaking', 'success', 'Successfully unstaked 500 YAB tokens', tx.hash, 500);
      await loadContractInfo();
    } catch (error: any) {
      const errorMsg = error.message || 'Unstaking failed';
      addTestResult({
        test: 'Unstaking',
        status: 'error',
        message: errorMsg
      });
      await saveTestResult('unstaking', 'error', errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const testClaimRewards = async () => {
    if (!signer) return;

    setIsLoading(true);
    try {
      const stakingContract = new ethers.Contract(TESTNET_ADDRESSES.staking, STAKING_ABI, signer);

      addTestResult({
        test: 'Claim Rewards',
        status: 'pending',
        message: 'Claiming staking rewards...'
      });

      const tx = await stakingContract.claimRewards();
      await tx.wait();

      addTestResult({
        test: 'Claim Rewards',
        status: 'success',
        message: 'Successfully claimed rewards',
        txHash: tx.hash
      });

      await saveTestResult('claim_rewards', 'success', 'Successfully claimed rewards', tx.hash);
      await loadContractInfo();
    } catch (error: any) {
      const errorMsg = error.message || 'Claim failed';
      addTestResult({
        test: 'Claim Rewards',
        status: 'error',
        message: errorMsg
      });
      await saveTestResult('claim_rewards', 'error', errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const runAllTests = async () => {
    setTestResults([]);
    await testTokenTransfer();
    await new Promise(resolve => setTimeout(resolve, 2000));
    await testStaking();
    await new Promise(resolve => setTimeout(resolve, 2000));
    await testClaimRewards();
  };

  if (!account) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-green-900 to-gray-900 pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-gray-800 rounded-xl p-8 text-center">
            <AlertCircle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Wallet Not Connected</h2>
            <p className="text-gray-400">Please connect your wallet to test the contracts</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-green-900 to-gray-900 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">Testnet Contract Testing</h1>
          <p className="text-gray-400">Test all contract functionalities on Amoy Testnet</p>
        </div>

        <div className="bg-blue-900/20 border border-blue-500 rounded-xl p-6 mb-8">
          <div className="flex items-start gap-3">
            <Info className="w-6 h-6 text-blue-500 flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-lg font-bold text-blue-500 mb-2">Test Talimatları</h3>
              <ol className="text-gray-300 space-y-2 text-sm list-decimal list-inside">
                <li>Önce cüzdanınızın Amoy Testnet'e bağlı olduğundan emin olun</li>
                <li>Test MATIC token almak için Polygon Faucet kullanın</li>
                <li>Testleri sırayla çalıştırın veya "Run All Tests" ile hepsini çalıştırın</li>
                <li>Her test sonucunu ve transaction hash'ini kaydedin</li>
                <li>Tüm testler başarılı olduktan sonra mainnet deployment yapabilirsiniz</li>
              </ol>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gray-800 rounded-xl p-6">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Coins className="w-6 h-6 text-green-500" />
              Token Information
            </h3>
            {tokenInfo ? (
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Name:</span>
                  <span className="text-white font-semibold">{tokenInfo.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Symbol:</span>
                  <span className="text-white font-semibold">{tokenInfo.symbol}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Total Supply:</span>
                  <span className="text-white font-semibold">{parseFloat(tokenInfo.totalSupply).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Your Balance:</span>
                  <span className="text-white font-semibold">{parseFloat(tokenInfo.balance).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Buy Tax:</span>
                  <span className="text-white font-semibold">{tokenInfo.buyTax}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Sell Tax:</span>
                  <span className="text-white font-semibold">{tokenInfo.sellTax}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Burn Rate:</span>
                  <span className="text-white font-semibold">{tokenInfo.burnRate}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Total Burned:</span>
                  <span className="text-red-500 font-semibold">{parseFloat(tokenInfo.totalBurned).toLocaleString()}</span>
                </div>
              </div>
            ) : (
              <div className="text-gray-400">Loading...</div>
            )}
          </div>

          <div className="bg-gray-800 rounded-xl p-6">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Lock className="w-6 h-6 text-blue-500" />
              Staking Information
            </h3>
            {stakingInfo ? (
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Your Staked:</span>
                  <span className="text-white font-semibold">{parseFloat(stakingInfo.stakedAmount).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Pending Rewards:</span>
                  <span className="text-green-500 font-semibold">{parseFloat(stakingInfo.pendingRewards).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Total Staked:</span>
                  <span className="text-white font-semibold">{parseFloat(stakingInfo.totalStaked).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Reward Rate:</span>
                  <span className="text-white font-semibold">{stakingInfo.rewardRate}% APY</span>
                </div>
              </div>
            ) : (
              <div className="text-gray-400">Loading...</div>
            )}
          </div>
        </div>

        <div className="bg-gray-800 rounded-xl p-6 mb-8">
          <h3 className="text-xl font-bold text-white mb-4">Test Actions</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              onClick={testTokenTransfer}
              disabled={isLoading}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <ArrowRight className="w-5 h-5" />
              Test Transfer
            </button>
            <button
              onClick={testStaking}
              disabled={isLoading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Lock className="w-5 h-5" />
              Test Staking
            </button>
            <button
              onClick={testUnstaking}
              disabled={isLoading}
              className="bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <RefreshCw className="w-5 h-5" />
              Test Unstake
            </button>
            <button
              onClick={testClaimRewards}
              disabled={isLoading}
              className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Coins className="w-5 h-5" />
              Claim Rewards
            </button>
          </div>
          <button
            onClick={runAllTests}
            disabled={isLoading}
            className="w-full mt-4 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 disabled:from-gray-700 disabled:to-gray-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            {isLoading ? <Loader className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
            Run All Tests
          </button>
        </div>

        <div className="bg-gray-800 rounded-xl p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-white">Test Results</h3>
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="text-blue-400 hover:text-blue-300 flex items-center gap-2"
            >
              <History className="w-5 h-5" />
              {showHistory ? 'Hide History' : 'Show History'}
            </button>
          </div>

          {showHistory && testHistory.length > 0 && (
            <div className="mb-6 border-b border-gray-700 pb-6">
              <h4 className="text-lg font-semibold text-white mb-3">Test History (Last 10)</h4>
              <div className="space-y-2">
                {testHistory.map((test) => (
                  <div
                    key={test.id}
                    className={`p-3 rounded-lg border ${
                      test.status === 'success'
                        ? 'bg-green-900/10 border-green-500/30'
                        : 'bg-red-900/10 border-red-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {test.status === 'success' ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-red-500" />
                        )}
                        <span className="text-white font-medium">{test.test_type}</span>
                        {test.amount > 0 && (
                          <span className="text-gray-400 text-sm">({test.amount} YAB)</span>
                        )}
                      </div>
                      <span className="text-gray-400 text-sm">
                        {new Date(test.created_at).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {testResults.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No tests run yet. Click a test button to begin.</p>
          ) : (
            <div className="space-y-3">
              {testResults.map((result, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${
                    result.status === 'success'
                      ? 'bg-green-900/20 border-green-500'
                      : result.status === 'error'
                      ? 'bg-red-900/20 border-red-500'
                      : 'bg-blue-900/20 border-blue-500'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {result.status === 'success' ? (
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    ) : result.status === 'error' ? (
                      <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    ) : (
                      <Loader className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5 animate-spin" />
                    )}
                    <div className="flex-1">
                      <h4 className="text-white font-semibold">{result.test}</h4>
                      <p className="text-gray-400 text-sm">{result.message}</p>
                      {result.txHash && (
                        <a
                          href={`https://amoy.polygonscan.com/tx/${result.txHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:text-blue-300 text-sm mt-1 inline-block"
                        >
                          View Transaction →
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 bg-gray-800 rounded-xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Contract Addresses</h3>
          <div className="space-y-2">
            <div>
              <span className="text-gray-400">Token:</span>
              <a
                href={`https://amoy.polygonscan.com/address/${TESTNET_ADDRESSES.token}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 ml-2"
              >
                {TESTNET_ADDRESSES.token}
              </a>
            </div>
            <div>
              <span className="text-gray-400">Staking:</span>
              <a
                href={`https://amoy.polygonscan.com/address/${TESTNET_ADDRESSES.staking}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 ml-2"
              >
                {TESTNET_ADDRESSES.staking}
              </a>
            </div>
            <div>
              <span className="text-gray-400">Timelock:</span>
              <a
                href={`https://amoy.polygonscan.com/address/${TESTNET_ADDRESSES.timelock}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 ml-2"
              >
                {TESTNET_ADDRESSES.timelock}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

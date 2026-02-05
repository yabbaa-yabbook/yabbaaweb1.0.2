const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Starting Mainnet Deployment Process...\n");

  // Pre-deployment checks
  console.log("📋 Running Pre-Deployment Checks...");
  await runPreDeploymentChecks();

  // Get network info
  const network = await hre.ethers.provider.getNetwork();
  console.log(`\n🌐 Network: ${network.name} (Chain ID: ${network.chainId})`);

  // Ensure we're on Polygon mainnet
  if (network.chainId !== 137n) {
    throw new Error("❌ This script is for Polygon Mainnet only! Current chain ID: " + network.chainId);
  }

  const [deployer] = await hre.ethers.getSigners();
  const deployerAddress = await deployer.getAddress();
  const balance = await hre.ethers.provider.getBalance(deployerAddress);

  console.log(`\n💼 Deployer: ${deployerAddress}`);
  console.log(`💰 Balance: ${hre.ethers.formatEther(balance)} MATIC`);

  // Check minimum balance (0.5 MATIC recommended)
  const minBalance = hre.ethers.parseEther("0.5");
  if (balance < minBalance) {
    throw new Error(`❌ Insufficient balance! Need at least 0.5 MATIC for deployment.`);
  }

  console.log("\n⏳ Waiting 10 seconds before deployment. Press Ctrl+C to cancel...");
  await sleep(10000);

  // Define wallet addresses
  const treasuryWallet = process.env.TREASURY_WALLET || deployerAddress;
  const marketingWallet = process.env.MARKETING_WALLET || deployerAddress;
  const developmentWallet = process.env.DEVELOPMENT_WALLET || deployerAddress;

  console.log("\n📍 Wallet Addresses:");
  console.log(`   Treasury: ${treasuryWallet}`);
  console.log(`   Marketing: ${marketingWallet}`);
  console.log(`   Development: ${developmentWallet}`);

  // Deploy YabbaaTokenEnhanced
  console.log("\n📝 Deploying YabbaaTokenEnhanced...");
  const YabbaaTokenEnhanced = await hre.ethers.getContractFactory("YabbaaTokenEnhanced");
  const token = await YabbaaTokenEnhanced.deploy(
    treasuryWallet,
    marketingWallet,
    developmentWallet
  );
  await token.waitForDeployment();
  const tokenAddress = await token.getAddress();

  console.log(`✅ YabbaaTokenEnhanced deployed to: ${tokenAddress}`);

  // Wait for confirmations
  console.log("⏳ Waiting for 5 confirmations...");
  await token.deploymentTransaction().wait(5);

  // Deploy YabbaaStaking
  console.log("\n📝 Deploying YabbaaStaking...");
  const YabbaaStaking = await hre.ethers.getContractFactory("YabbaaStaking");
  const staking = await YabbaaStaking.deploy(tokenAddress);
  await staking.waitForDeployment();
  const stakingAddress = await staking.getAddress();

  console.log(`✅ YabbaaStaking deployed to: ${stakingAddress}`);

  // Wait for confirmations
  console.log("⏳ Waiting for 5 confirmations...");
  await staking.deploymentTransaction().wait(5);

  // Fund staking contract with rewards (300M YAB = 30% of supply)
  console.log("\n💰 Funding Staking Contract with rewards...");
  const rewardAmount = hre.ethers.parseEther("300000000"); // 300M tokens
  const fundTx = await token.transfer(stakingAddress, rewardAmount);
  await fundTx.wait();
  console.log(`✅ Transferred 300M YAB to staking contract`);

  // Verify staking balance
  const stakingBalance = await token.balanceOf(stakingAddress);
  console.log(`✅ Staking contract balance: ${hre.ethers.formatEther(stakingBalance)} YAB`);

  // Set staking contract as exempt from limits
  console.log("\n⚙️ Configuring exemptions...");
  const exemptTx1 = await token.setLimitExempt(stakingAddress, true);
  await exemptTx1.wait();
  const exemptTx2 = await token.setTaxExempt(stakingAddress, true);
  await exemptTx2.wait();
  console.log(`✅ Staking contract exempt from limits and taxes`);

  // Save deployment info
  const deploymentInfo = {
    network: network.name,
    chainId: network.chainId.toString(),
    deployer: deployerAddress,
    timestamp: new Date().toISOString(),
    contracts: {
      YabbaaTokenEnhanced: {
        address: tokenAddress,
        transactionHash: token.deploymentTransaction().hash,
        treasuryWallet,
        marketingWallet,
        developmentWallet,
      },
      YabbaaStaking: {
        address: stakingAddress,
        transactionHash: staking.deploymentTransaction().hash,
        rewardsFunded: hre.ethers.formatEther(rewardAmount),
      },
    },
    gasUsed: {
      token: (await token.deploymentTransaction().wait()).gasUsed.toString(),
      staking: (await staking.deploymentTransaction().wait()).gasUsed.toString(),
    },
  };

  const deploymentsDir = path.join(__dirname, "..", "deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }

  const filename = `mainnet-${Date.now()}.json`;
  const filepath = path.join(deploymentsDir, filename);
  fs.writeFileSync(filepath, JSON.stringify(deploymentInfo, null, 2));

  console.log(`\n📄 Deployment info saved to: ${filepath}`);

  // Update .env.example
  console.log("\n📝 Updating environment variables template...");
  const envContent = `
# Add these to your .env file
VITE_TOKEN_ADDRESS=${tokenAddress}
VITE_STAKING_ADDRESS=${stakingAddress}
VITE_NETWORK=polygon
`;

  const envExamplePath = path.join(__dirname, "..", ".env.deployment");
  fs.writeFileSync(envExamplePath, envContent.trim());
  console.log(`✅ Environment variables saved to .env.deployment`);

  // Post-deployment verification checklist
  console.log("\n" + "=".repeat(60));
  console.log("✅ DEPLOYMENT COMPLETED SUCCESSFULLY!");
  console.log("=".repeat(60));
  console.log("\n📋 POST-DEPLOYMENT CHECKLIST:");
  console.log("   1. Verify contracts on PolygonScan");
  console.log(`      npx hardhat verify --network polygon ${tokenAddress} ${treasuryWallet} ${marketingWallet} ${developmentWallet}`);
  console.log(`      npx hardhat verify --network polygon ${stakingAddress} ${tokenAddress}`);
  console.log("\n   2. Update .env file with:");
  console.log(`      VITE_TOKEN_ADDRESS=${tokenAddress}`);
  console.log(`      VITE_STAKING_ADDRESS=${stakingAddress}`);
  console.log("\n   3. Test contract functions:");
  console.log("      - Transfer tokens");
  console.log("      - Stake tokens");
  console.log("      - Check balances");
  console.log("\n   4. Add liquidity to DEX (QuickSwap)");
  console.log("      - Create YAB/MATIC pair");
  console.log("      - Add initial liquidity");
  console.log("      - Lock liquidity (recommended: 1 year+)");
  console.log("\n   5. Setup Multi-Sig Wallet (Gnosis Safe)");
  console.log("      - Transfer ownership to multi-sig");
  console.log("      - Recommended: 3-of-5 signers");
  console.log("\n   6. Monitor contract on:");
  console.log(`      PolygonScan: https://polygonscan.com/address/${tokenAddress}`);
  console.log(`      DexScreener: https://dexscreener.com/polygon/${tokenAddress}`);
  console.log("\n   7. Submit to listing sites:");
  console.log("      - CoinGecko");
  console.log("      - CoinMarketCap");
  console.log("      - DexTools");
  console.log("\n" + "=".repeat(60));

  // Return deployment info for verification script
  return {
    tokenAddress,
    stakingAddress,
    treasuryWallet,
    marketingWallet,
    developmentWallet,
  };
}

async function runPreDeploymentChecks() {
  const checks = [];

  // Check 1: Environment variables
  if (!process.env.POLYGONSCAN_API_KEY) {
    checks.push("⚠️  POLYGONSCAN_API_KEY not set (needed for verification)");
  } else {
    checks.push("✅ POLYGONSCAN_API_KEY configured");
  }

  // Check 2: Network connection
  try {
    const blockNumber = await hre.ethers.provider.getBlockNumber();
    checks.push(`✅ Network connected (Latest block: ${blockNumber})`);
  } catch (error) {
    checks.push("❌ Network connection failed");
    throw error;
  }

  // Check 3: Compiler version
  const config = require("../hardhat.config.cjs");
  checks.push(`✅ Solidity version: ${config.solidity.version}`);

  // Check 4: Contracts exist
  const contractsExist = fs.existsSync(path.join(__dirname, "..", "contracts", "YabbaaTokenEnhanced.sol")) &&
    fs.existsSync(path.join(__dirname, "..", "contracts", "YabbaaStaking.sol"));

  if (contractsExist) {
    checks.push("✅ Contract files found");
  } else {
    checks.push("❌ Contract files not found");
    throw new Error("Contract files missing!");
  }

  // Check 5: Artifacts compiled
  const artifactsExist = fs.existsSync(path.join(__dirname, "..", "artifacts"));
  if (artifactsExist) {
    checks.push("✅ Contracts compiled");
  } else {
    checks.push("❌ Contracts not compiled - run 'npx hardhat compile'");
    throw new Error("Run 'npx hardhat compile' first!");
  }

  // Print all checks
  checks.forEach(check => console.log(check));

  const failed = checks.filter(c => c.startsWith("❌"));
  if (failed.length > 0) {
    throw new Error("Pre-deployment checks failed!");
  }

  console.log("\n✅ All pre-deployment checks passed!");
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Execute deployment
if (require.main === module) {
  main()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("\n❌ Deployment failed:");
      console.error(error);
      process.exit(1);
    });
}

module.exports = { main };

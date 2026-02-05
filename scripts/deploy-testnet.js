const hre = require("hardhat");

async function main() {
  console.log("\n🧪 YAB Token TESTNET Deployment (Polygon Amoy)\n");

  const [deployer] = await hre.ethers.getSigners();

  console.log("📋 Deployment Details:");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`Deployer: ${deployer.address}`);
  console.log(`Network: Polygon Amoy Testnet`);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log(`Balance: ${hre.ethers.formatEther(balance)} MATIC`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  if (balance < hre.ethers.parseEther("0.5")) {
    console.log("⚠️  Low balance detected!");
    console.log("💡 Get testnet MATIC from: https://faucet.polygon.technology/ (Select Amoy)\n");
  }

  console.log("📝 Deploying YabbaaTokenEnhanced...");
  const YabbaaToken = await hre.ethers.getContractFactory("YabbaaTokenEnhanced");
  const token = await YabbaaToken.deploy(deployer.address);
  await token.waitForDeployment();
  const tokenAddress = await token.getAddress();

  console.log("✅ Token deployed at:", tokenAddress);

  console.log("\n📝 Deploying YabbaaStaking...");
  const YabbaaStaking = await hre.ethers.getContractFactory("YabbaaStaking");
  const staking = await YabbaaStaking.deploy(tokenAddress, deployer.address);
  await staking.waitForDeployment();
  const stakingAddress = await staking.getAddress();

  console.log("✅ Staking deployed at:", stakingAddress);

  console.log("\n🔗 Linking contracts...");
  await token.setStakingContract(stakingAddress);
  console.log("✅ Contracts linked!");

  console.log("\n💰 Transferring tokens to staking contract...");
  const rewardAmount = hre.ethers.parseEther("100000000");
  await token.transfer(stakingAddress, rewardAmount);
  console.log(`✅ Transferred ${hre.ethers.formatEther(rewardAmount)} YAB for rewards`);

  console.log("\n📊 Testing token functions...");
  const tokenInfo = await token.getTokenInfo();
  console.log(`Name: ${tokenInfo[0]}`);
  console.log(`Symbol: ${tokenInfo[1]}`);
  console.log(`Supply: ${hre.ethers.formatEther(tokenInfo[3])}`);

  console.log("\n🎉 Testnet Deployment Complete!\n");
  console.log("🔗 Contract Addresses:");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`Token: ${tokenAddress}`);
  console.log(`Staking: ${stakingAddress}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
  console.log("📍 View on Amoy Explorer:");
  console.log(`https://amoy.polygonscan.com/address/${tokenAddress}\n`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Error:", error);
    process.exit(1);
  });

const hre = require("hardhat");

async function main() {
  const args = process.argv.slice(2);

  if (args.length < 2) {
    console.log("Usage: npx hardhat run scripts/verify-contracts.js --network <network>");
    console.log("\nYou need to provide contract addresses in the script or via environment variables");
    process.exit(1);
  }

  const tokenAddress = process.env.TOKEN_ADDRESS;
  const stakingAddress = process.env.STAKING_ADDRESS;
  const deployerAddress = process.env.DEPLOYER_ADDRESS;

  if (!tokenAddress || !stakingAddress || !deployerAddress) {
    console.log("❌ Missing environment variables:");
    console.log("   TOKEN_ADDRESS");
    console.log("   STAKING_ADDRESS");
    console.log("   DEPLOYER_ADDRESS");
    console.log("\nExample:");
    console.log("TOKEN_ADDRESS=0x... STAKING_ADDRESS=0x... DEPLOYER_ADDRESS=0x... npx hardhat run scripts/verify-contracts.js --network polygon");
    process.exit(1);
  }

  console.log("\n🔍 Verifying Contracts on PolygonScan...\n");
  console.log("Network:", hre.network.name);
  console.log("Token:", tokenAddress);
  console.log("Staking:", stakingAddress);
  console.log("Deployer:", deployerAddress);
  console.log("");

  try {
    console.log("📝 Verifying YabbaaTokenEnhanced...");
    await hre.run("verify:verify", {
      address: tokenAddress,
      constructorArguments: [deployerAddress],
    });
    console.log("✅ Token verified!\n");
  } catch (error) {
    if (error.message.includes("Already Verified")) {
      console.log("✓ Token already verified\n");
    } else {
      console.log("❌ Token verification failed:", error.message, "\n");
    }
  }

  try {
    console.log("📝 Verifying YabbaaStaking...");
    await hre.run("verify:verify", {
      address: stakingAddress,
      constructorArguments: [tokenAddress, deployerAddress],
    });
    console.log("✅ Staking verified!\n");
  } catch (error) {
    if (error.message.includes("Already Verified")) {
      console.log("✓ Staking already verified\n");
    } else {
      console.log("❌ Staking verification failed:", error.message, "\n");
    }
  }

  console.log("🎉 Verification process complete!\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

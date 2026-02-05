const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("\n🔍 Starting Contract Verification Process...\n");

  // Try to load from latest deployment file
  let deploymentInfo = null;
  const deploymentsDir = path.join(__dirname, "..", "deployments");

  if (fs.existsSync(deploymentsDir)) {
    const files = fs.readdirSync(deploymentsDir)
      .filter(f => f.endsWith(".json"))
      .sort()
      .reverse();

    if (files.length > 0) {
      const latestFile = path.join(deploymentsDir, files[0]);
      deploymentInfo = JSON.parse(fs.readFileSync(latestFile, "utf8"));
      console.log(`📄 Loading deployment info from: ${files[0]}\n`);
    }
  }

  // Fallback to environment variables
  const tokenAddress = process.env.VITE_TOKEN_ADDRESS ||
    (deploymentInfo?.contracts?.YabbaaTokenEnhanced?.address);
  const stakingAddress = process.env.VITE_STAKING_ADDRESS ||
    (deploymentInfo?.contracts?.YabbaaStaking?.address);

  // Get wallet addresses
  const treasuryWallet = process.env.TREASURY_WALLET ||
    deploymentInfo?.contracts?.YabbaaTokenEnhanced?.treasuryWallet;
  const marketingWallet = process.env.MARKETING_WALLET ||
    deploymentInfo?.contracts?.YabbaaTokenEnhanced?.marketingWallet;
  const developmentWallet = process.env.DEVELOPMENT_WALLET ||
    deploymentInfo?.contracts?.YabbaaTokenEnhanced?.developmentWallet;

  if (!tokenAddress || !stakingAddress) {
    console.log("❌ Contract addresses not found!");
    console.log("\nOptions:");
    console.log("1. Set environment variables:");
    console.log("   VITE_TOKEN_ADDRESS=0x...");
    console.log("   VITE_STAKING_ADDRESS=0x...");
    console.log("\n2. Or run deployment first:");
    console.log("   npx hardhat run scripts/deploy-mainnet.js --network polygon");
    console.log("\n3. Or provide manually:");
    console.log("   VITE_TOKEN_ADDRESS=0x... VITE_STAKING_ADDRESS=0x... npx hardhat run scripts/verify-contracts.js --network polygon");
    process.exit(1);
  }

  if (!process.env.POLYGONSCAN_API_KEY) {
    console.log("⚠️  Warning: POLYGONSCAN_API_KEY not set!");
    console.log("Set it in your .env file for verification to work.\n");
  }

  console.log("Network:", hre.network.name);
  console.log("Token Address:", tokenAddress);
  console.log("Staking Address:", stakingAddress);
  console.log("");

  // Verify YabbaaTokenEnhanced
  try {
    console.log("📝 Verifying YabbaaTokenEnhanced...");

    const constructorArgs = [
      treasuryWallet,
      marketingWallet,
      developmentWallet
    ];

    console.log("Constructor arguments:");
    console.log("  Treasury:", treasuryWallet);
    console.log("  Marketing:", marketingWallet);
    console.log("  Development:", developmentWallet);
    console.log("");

    await hre.run("verify:verify", {
      address: tokenAddress,
      constructorArguments: constructorArgs,
    });

    console.log("✅ Token verified successfully!\n");
  } catch (error) {
    if (error.message.includes("Already Verified")) {
      console.log("✓ Token already verified\n");
    } else if (error.message.includes("does not have bytecode")) {
      console.log("❌ Contract not found at this address\n");
    } else {
      console.log("❌ Token verification failed:", error.message, "\n");
    }
  }

  // Verify YabbaaStaking
  try {
    console.log("📝 Verifying YabbaaStaking...");

    const constructorArgs = [tokenAddress];

    console.log("Constructor arguments:");
    console.log("  Token Address:", tokenAddress);
    console.log("");

    await hre.run("verify:verify", {
      address: stakingAddress,
      constructorArguments: constructorArgs,
    });

    console.log("✅ Staking verified successfully!\n");
  } catch (error) {
    if (error.message.includes("Already Verified")) {
      console.log("✓ Staking already verified\n");
    } else if (error.message.includes("does not have bytecode")) {
      console.log("❌ Contract not found at this address\n");
    } else {
      console.log("❌ Staking verification failed:", error.message, "\n");
    }
  }

  console.log("=".repeat(60));
  console.log("🎉 Verification process complete!");
  console.log("=".repeat(60));
  console.log("\n📍 View on PolygonScan:");
  console.log(`Token: https://polygonscan.com/address/${tokenAddress}`);
  console.log(`Staking: https://polygonscan.com/address/${stakingAddress}`);
  console.log("");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

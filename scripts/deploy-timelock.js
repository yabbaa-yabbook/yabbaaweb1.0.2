const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🕐 Deploying YabbaaTimelock...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deployer:", await deployer.getAddress());

  // Timelock parameters
  const MIN_DELAY = 48 * 60 * 60; // 48 hours

  // Proposers: addresses that can schedule operations
  const proposers = process.env.TIMELOCK_PROPOSERS
    ? process.env.TIMELOCK_PROPOSERS.split(",")
    : [await deployer.getAddress()];

  // Executors: addresses that can execute operations (use zero address for anyone after delay)
  const executors = [hre.ethers.ZeroAddress];

  // Admin: address that can grant/revoke roles (recommended: zero address after setup)
  const admin = await deployer.getAddress();

  console.log("\nTimelock Configuration:");
  console.log(`  Min Delay: ${MIN_DELAY / 3600} hours`);
  console.log(`  Proposers: ${proposers.join(", ")}`);
  console.log(`  Executors: Anyone (after delay)`);
  console.log(`  Admin: ${admin}\n`);

  // Deploy
  const YabbaaTimelock = await hre.ethers.getContractFactory("YabbaaTimelock");
  const timelock = await YabbaaTimelock.deploy(
    MIN_DELAY,
    proposers,
    executors,
    admin
  );

  await timelock.waitForDeployment();
  const timelockAddress = await timelock.getAddress();

  console.log(`✅ YabbaaTimelock deployed to: ${timelockAddress}`);

  // Wait for confirmations
  console.log("⏳ Waiting for confirmations...");
  await timelock.deploymentTransaction().wait(5);

  // Save deployment info
  const deploymentInfo = {
    address: timelockAddress,
    minDelay: MIN_DELAY,
    proposers,
    executors,
    admin,
    deployedAt: new Date().toISOString(),
    network: hre.network.name,
  };

  const deploymentsDir = path.join(__dirname, "..", "deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }

  const filename = `timelock-${hre.network.name}-${Date.now()}.json`;
  const filepath = path.join(deploymentsDir, filename);
  fs.writeFileSync(filepath, JSON.stringify(deploymentInfo, null, 2));

  console.log(`\n📄 Deployment info saved to: ${filepath}`);

  console.log("\n" + "=".repeat(60));
  console.log("✅ TIMELOCK DEPLOYMENT COMPLETED!");
  console.log("=".repeat(60));

  console.log("\n📋 NEXT STEPS:");
  console.log("   1. Transfer YabbaaTokenEnhanced ownership to Timelock:");
  console.log(`      token.transferOwnership("${timelockAddress}")`);
  console.log("\n   2. Verify Timelock contract:");
  console.log(`      npx hardhat verify --network ${hre.network.name} ${timelockAddress} ${MIN_DELAY} "[${proposers}]" "[${executors}]" "${admin}"`);
  console.log("\n   3. (IMPORTANT) Renounce admin role after setup:");
  console.log("      timelock.renounceRole(TIMELOCK_ADMIN_ROLE, deployer)");
  console.log("\n   4. All token operations now require 48-hour delay");
  console.log("\n" + "=".repeat(60));

  return timelockAddress;
}

if (require.main === module) {
  main()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

module.exports = { main };

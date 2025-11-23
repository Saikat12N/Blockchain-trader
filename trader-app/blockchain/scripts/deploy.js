const hre = require("hardhat");

async function main() {
  console.log("Starting deployment...");

  // Deploy MoneyToken
  console.log("\n1. Deploying MoneyToken...");
  const MoneyToken = await hre.ethers.getContractFactory("MoneyToken");
  const moneyToken = await MoneyToken.deploy();
  await moneyToken.waitForDeployment();
  console.log(`MoneyToken deployed to: ${await moneyToken.getAddress()}`);

  // Deploy AssetToken
  console.log("\n2. Deploying AssetToken...");
  const AssetToken = await hre.ethers.getContractFactory("AssetToken");
  const assetToken = await AssetToken.deploy();
  await assetToken.waitForDeployment();
  console.log(`AssetToken deployed to: ${await assetToken.getAddress()}`);

  // Deploy Marketplace
  console.log("\n3. Deploying Marketplace...");
  const Marketplace = await hre.ethers.getContractFactory("Marketplace");
  const marketplace = await Marketplace.deploy(
    await moneyToken.getAddress(),
    await assetToken.getAddress()
  );
  await marketplace.waitForDeployment();
  console.log(`Marketplace deployed to: ${await marketplace.getAddress()}`);

  // Set Marketplace as owner of AssetToken for tracking transfers
  console.log("\n4. Setting up permissions...");
  await assetToken.transferOwnership(await marketplace.getAddress());
  console.log("AssetToken ownership transferred to Marketplace");

  console.log("\n=== Deployment Summary ===");
  console.log(`MoneyToken: ${await moneyToken.getAddress()}`);
  console.log(`AssetToken: ${await assetToken.getAddress()}`);
  console.log(`Marketplace: ${await marketplace.getAddress()}`);
  console.log("=========================\n");

  // Save deployment addresses
  const fs = require('fs');
  const addresses = {
    moneyToken: await moneyToken.getAddress(),
    assetToken: await assetToken.getAddress(),
    marketplace: await marketplace.getAddress(),
    network: hre.network.name,
    deployedAt: new Date().toISOString()
  };

  fs.writeFileSync(
    './deployments.json',
    JSON.stringify(addresses, null, 2)
  );
  console.log("Deployment addresses saved to deployments.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

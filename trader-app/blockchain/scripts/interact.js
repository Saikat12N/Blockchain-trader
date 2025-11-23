const hre = require("hardhat");
const fs = require('fs');

async function main() {
  // Load deployment addresses
  const deployments = JSON.parse(fs.readFileSync('./deployments.json', 'utf8'));
  
  const [owner, user1, user2] = await hre.ethers.getSigners();
  
  console.log("=== Interacting with deployed contracts ===\n");
  
  // Get contract instances
  const moneyToken = await hre.ethers.getContractAt("MoneyToken", deployments.moneyToken);
  const assetToken = await hre.ethers.getContractAt("AssetToken", deployments.assetToken);
  const marketplace = await hre.ethers.getContractAt("Marketplace", deployments.marketplace);
  
  // 1. Issue welcome bonus to user1
  console.log("1. Issuing welcome bonus to user1...");
  await moneyToken.issueWelcomeBonus(user1.address);
  let balance = await moneyToken.getBalance(user1.address);
  console.log(`   User1 money token balance: ${hre.ethers.formatEther(balance)}`);
  
  // 2. User1 creates an asset
  console.log("\n2. User1 creating an asset...");
  const tx = await assetToken.connect(user1).createAsset(
    "Rare Book Collection",
    "A collection of first edition books",
    "ipfs://QmX..."
  );
  const receipt = await tx.wait();
  const assetId = 1; // First asset
  console.log(`   Asset created with ID: ${assetId}`);
  
  // 3. User1 lists the asset
  console.log("\n3. User1 listing asset for sale...");
  const price = hre.ethers.parseEther("500"); // 500 tokens
  await assetToken.connect(user1).setApprovalForAll(marketplace.target, true);
  await marketplace.connect(user1).listAsset(assetId, price);
  console.log(`   Asset listed for ${hre.ethers.formatEther(price)} tokens`);
  
  // 4. User2 gets welcome bonus
  console.log("\n4. Issuing welcome bonus to user2...");
  await moneyToken.issueWelcomeBonus(user2.address);
  balance = await moneyToken.getBalance(user2.address);
  console.log(`   User2 money token balance: ${hre.ethers.formatEther(balance)}`);
  
  // 5. User2 purchases the asset
  console.log("\n5. User2 purchasing asset...");
  await moneyToken.connect(user2).setApprovalForAll(marketplace.target, true);
  await marketplace.connect(user2).purchaseAsset(assetId);
  console.log("   Asset purchased successfully!");
  
  // 6. Check final balances
  console.log("\n6. Final balances:");
  const user1Balance = await moneyToken.getBalance(user1.address);
  const user2Balance = await moneyToken.getBalance(user2.address);
  const user2AssetBalance = await assetToken.balanceOf(user2.address, assetId);
  
  console.log(`   User1 money tokens: ${hre.ethers.formatEther(user1Balance)}`);
  console.log(`   User2 money tokens: ${hre.ethers.formatEther(user2Balance)}`);
  console.log(`   User2 owns asset: ${user2AssetBalance > 0 ? 'Yes' : 'No'}`);
  
  // 7. Check ownership history
  console.log("\n7. Asset ownership history:");
  const history = await assetToken.getOwnershipHistory(assetId);
  history.forEach((owner, index) => {
    console.log(`   Owner ${index + 1}: ${owner}`);
  });
  
  console.log("\n=== Interaction complete ===");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
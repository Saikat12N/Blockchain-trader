const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Marketplace", function () {
  let moneyToken, assetToken, marketplace;
  let owner, seller, buyer;

  beforeEach(async function () {
    [owner, seller, buyer] = await ethers.getSigners();

    // Deploy contracts
    const MoneyToken = await ethers.getContractFactory("MoneyToken");
    moneyToken = await MoneyToken.deploy();
    await moneyToken.waitForDeployment();

    const AssetToken = await ethers.getContractFactory("AssetToken");
    assetToken = await AssetToken.deploy();
    await assetToken.waitForDeployment();

    const Marketplace = await ethers.getContractFactory("Marketplace");
    marketplace = await Marketplace.deploy(
      await moneyToken.getAddress(),
      await assetToken.getAddress()
    );
    await marketplace.waitForDeployment();

    // Transfer AssetToken ownership to Marketplace
    await assetToken.transferOwnership(await marketplace.getAddress());

    // Setup: Give welcome bonus to seller and buyer
    await moneyToken.issueWelcomeBonus(seller.address);
    await moneyToken.issueWelcomeBonus(buyer.address);

    // Seller creates an asset
    await assetToken.connect(seller).createAsset("Test Asset", "Description", "uri");
  });

  describe("Listing Assets", function () {
    it("Should allow listing an asset", async function () {
      const price = ethers.parseEther("500");
      await assetToken.connect(seller).setApprovalForAll(marketplace.target, true);
      
      await marketplace.connect(seller).listAsset(1, price);
      
      const listing = await marketplace.getListing(1);
      expect(listing.seller).to.equal(seller.address);
      expect(listing.price).to.equal(price);
      expect(listing.active).to.be.true;
    });

    it("Should transfer asset to marketplace on listing", async function () {
      const price = ethers.parseEther("500");
      await assetToken.connect(seller).setApprovalForAll(marketplace.target, true);
      
      await marketplace.connect(seller).listAsset(1, price);
      
      const marketplaceBalance = await assetToken.balanceOf(marketplace.target, 1);
      expect(marketplaceBalance).to.equal(1);
    });

    it("Should not allow listing without ownership", async function () {
      const price = ethers.parseEther("500");
      await assetToken.connect(buyer).setApprovalForAll(marketplace.target, true);
      
      await expect(
        marketplace.connect(buyer).listAsset(1, price)
      ).to.be.revertedWith("You don't own this asset");
    });
  });

  describe("Purchasing Assets", function () {
    beforeEach(async function () {
      const price = ethers.parseEther("500");
      await assetToken.connect(seller).setApprovalForAll(marketplace.target, true);
      await marketplace.connect(seller).listAsset(1, price);
      await moneyToken.connect(buyer).setApprovalForAll(marketplace.target, true);
    });

    it("Should allow purchasing a listed asset", async function () {
      await marketplace.connect(buyer).purchaseAsset(1);
      
      const buyerAssetBalance = await assetToken.balanceOf(buyer.address, 1);
      expect(buyerAssetBalance).to.equal(1);
    });

    it("Should transfer money tokens to seller", async function () {
      const initialBalance = await moneyToken.getBalance(seller.address);
      const price = ethers.parseEther("500");
      
      await marketplace.connect(buyer).purchaseAsset(1);
      
      const finalBalance = await moneyToken.getBalance(seller.address);
      expect(finalBalance).to.equal(initialBalance + price);
    });

    it("Should mark listing as inactive after purchase", async function () {
      await marketplace.connect(buyer).purchaseAsset(1);
      
      const listing = await marketplace.getListing(1);
      expect(listing.active).to.be.false;
    });

    it("Should not allow buying own asset", async function () {
      await expect(
        marketplace.connect(seller).purchaseAsset(1)
      ).to.be.revertedWith("Cannot buy your own asset");
    });

    it("Should not allow purchase with insufficient funds", async function () {
      // Create new buyer with no funds
      const [, , , poorBuyer] = await ethers.getSigners();
      await moneyToken.connect(poorBuyer).setApprovalForAll(marketplace.target, true);
      
      await expect(
        marketplace.connect(poorBuyer).purchaseAsset(1)
      ).to.be.revertedWith("Insufficient money tokens");
    });
  });

  describe("Cancel Listing", function () {
    beforeEach(async function () {
      const price = ethers.parseEther("500");
      await assetToken.connect(seller).setApprovalForAll(marketplace.target, true);
      await marketplace.connect(seller).listAsset(1, price);
    });

    it("Should allow seller to cancel listing", async function () {
      await marketplace.connect(seller).cancelListing(1);
      
      const listing = await marketplace.getListing(1);
      expect(listing.active).to.be.false;
    });

    it("Should return asset to seller on cancel", async function () {
      await marketplace.connect(seller).cancelListing(1);
      
      const sellerBalance = await assetToken.balanceOf(seller.address, 1);
      expect(sellerBalance).to.equal(1);
    });

    it("Should not allow non-seller to cancel", async function () {
      await expect(
        marketplace.connect(buyer).cancelListing(1)
      ).to.be.revertedWith("Only seller can cancel");
    });
  });
});
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AssetToken", function () {
  let assetToken;
  let owner, user1, user2;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();
    const AssetToken = await ethers.getContractFactory("AssetToken");
    assetToken = await AssetToken.deploy();
    await assetToken.waitForDeployment();
  });

  describe("Asset Creation", function () {
    it("Should create an asset and mint token to creator", async function () {
      const tx = await assetToken.connect(user1).createAsset(
        "Test Asset",
        "Description",
        "ipfs://test"
      );
      
      const balance = await assetToken.balanceOf(user1.address, 1);
      expect(balance).to.equal(1);
    });

    it("Should store asset metadata correctly", async function () {
      await assetToken.connect(user1).createAsset(
        "Test Asset",
        "Test Description",
        "ipfs://test"
      );

      const asset = await assetToken.getAsset(1);
      expect(asset.name).to.equal("Test Asset");
      expect(asset.description).to.equal("Test Description");
      expect(asset.creator).to.equal(user1.address);
    });

    it("Should increment token IDs", async function () {
      await assetToken.connect(user1).createAsset("Asset 1", "Desc", "uri1");
      await assetToken.connect(user1).createAsset("Asset 2", "Desc", "uri2");
      await assetToken.connect(user1).createAsset("Asset 3", "Desc", "uri3");

      const total = await assetToken.getTotalAssets();
      expect(total).to.equal(3);
    });
  });

  describe("Ownership History", function () {
    it("Should track initial owner", async function () {
      await assetToken.connect(user1).createAsset("Asset", "Desc", "uri");
      
      const history = await assetToken.getOwnershipHistory(1);
      expect(history.length).to.equal(1);
      expect(history[0]).to.equal(user1.address);
    });

    it("Should track ownership transfers", async function () {
      await assetToken.connect(user1).createAsset("Asset", "Desc", "uri");
      await assetToken.trackTransfer(1, user2.address);
      
      const history = await assetToken.getOwnershipHistory(1);
      expect(history.length).to.equal(2);
      expect(history[1]).to.equal(user2.address);
    });

    it("Should return current owner", async function () {
      await assetToken.connect(user1).createAsset("Asset", "Desc", "uri");
      await assetToken.trackTransfer(1, user2.address);
      
      const currentOwner = await assetToken.getCurrentOwner(1);
      expect(currentOwner).to.equal(user2.address);
    });
  });
});
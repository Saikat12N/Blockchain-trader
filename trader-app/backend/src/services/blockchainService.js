const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

class BlockchainService {
  constructor() {
    this.provider = null;
    this.wallet = null;
    this.moneyTokenContract = null;
    this.assetTokenContract = null;
    this.marketplaceContract = null;
    this.initialized = false;
  }

  async initialize() {
    try {
      // Connect to provider
      const rpcUrl = process.env.RPC_URL || "http://127.0.0.1:8545";
      this.provider = new ethers.JsonRpcProvider(rpcUrl);

      // Create wallet
      let privateKey = process.env.DEPLOYER_PRIVATE_KEY;
      // If running locally and no private key provided, fall back to Hardhat default dev key for convenience.
      if (!privateKey) {
        const localHosts = ["127.0.0.1", "localhost"];
        const isLocal = localHosts.some((h) => rpcUrl.includes(h));
        if (isLocal) {
          console.warn(
            "DEPLOYER_PRIVATE_KEY not set — using Hardhat default dev key for local provider"
          );
          privateKey =
            process.env.FALLBACK_PRIVATE_KEY ||
            "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
        } else {
          throw new Error("DEPLOYER_PRIVATE_KEY not set in environment");
        }
      }
      this.wallet = new ethers.Wallet(privateKey, this.provider);

      // Load contract addresses
      const deploymentsPath = path.join(
        __dirname,
        "../../../blockchain/deployments.json"
      );
      if (!fs.existsSync(deploymentsPath)) {
        console.warn(
          `Deployments file not found at ${deploymentsPath}. Contracts not initialized.`
        );
        return;
      }

      const deployments = JSON.parse(fs.readFileSync(deploymentsPath, "utf8"));

      // Load ABIs
      const moneyTokenArtifact = require(path.join(
        __dirname,
        "../../../blockchain/artifacts/contracts/MoneyToken.sol/MoneyToken.json"
      ));
      const assetTokenArtifact = require(path.join(
        __dirname,
        "../../../blockchain/artifacts/contracts/AssetToken.sol/AssetToken.json"
      ));
      const marketplaceArtifact = require(path.join(
        __dirname,
        "../../../blockchain/artifacts/contracts/Marketplace.sol/Marketplace.json"
      ));

      // Initialize contracts
      this.moneyTokenContract = new ethers.Contract(
        deployments.moneyToken,
        moneyTokenArtifact.abi,
        this.wallet
      );

      this.assetTokenContract = new ethers.Contract(
        deployments.assetToken,
        assetTokenArtifact.abi,
        this.wallet
      );

      this.marketplaceContract = new ethers.Contract(
        deployments.marketplace,
        marketplaceArtifact.abi,
        this.wallet
      );

      this.initialized = true;
      console.log("Blockchain service initialized successfully");
    } catch (error) {
      console.error("Failed to initialize blockchain service:", error);
      throw error;
    }
  }

  // Issue welcome bonus
  async issueWelcomeBonus(walletAddress) {
    if (!this.initialized)
      throw new Error("Blockchain service not initialized");

    try {
      const tx = await this.moneyTokenContract.issueWelcomeBonus(walletAddress);
      const receipt = await tx.wait();
      return receipt.hash;
    } catch (error) {
      console.error("Issue welcome bonus error:", error);
      throw error;
    }
  }

  // Get money token balance
  async getMoneyTokenBalance(walletAddress) {
    if (!this.initialized)
      throw new Error("Blockchain service not initialized");

    try {
      const balance = await this.moneyTokenContract.getBalance(walletAddress);
      return balance.toString();
    } catch (error) {
      console.error("Get balance error:", error);
      throw error;
    }
  }

  // Get transaction receipt
  async getTransactionReceipt(txHash) {
    if (!this.initialized)
      throw new Error("Blockchain service not initialized");

    try {
      const receipt = await this.provider.getTransactionReceipt(txHash);
      return receipt;
    } catch (error) {
      console.error("Get transaction receipt error:", error);
      throw error;
    }
  }

  // Get asset token ID from receipt
  async getAssetTokenIdFromReceipt(receipt) {
    try {
      const assetCreatedEvent = receipt.logs.find((log) => {
        try {
          const parsed = this.assetTokenContract.interface.parseLog(log);
          return parsed && parsed.name === "AssetCreated";
        } catch {
          return false;
        }
      });

      if (assetCreatedEvent) {
        const parsed =
          this.assetTokenContract.interface.parseLog(assetCreatedEvent);
        return Number(parsed.args.tokenId);
      }

      throw new Error("AssetCreated event not found in receipt");
    } catch (error) {
      console.error("Get asset token ID error:", error);
      throw error;
    }
  }

  // Get listing details
  async getListing(tokenId) {
    if (!this.initialized)
      throw new Error("Blockchain service not initialized");

    try {
      const listing = await this.marketplaceContract.getListing(tokenId);
      return {
        assetTokenId: Number(listing.assetTokenId),
        seller: listing.seller,
        price: listing.price.toString(),
        active: listing.active,
        listedAt: Number(listing.listedAt),
      };
    } catch (error) {
      console.error("Get listing error:", error);
      throw error;
    }
  }

  // Get active listings
  async getActiveListings() {
    if (!this.initialized)
      throw new Error("Blockchain service not initialized");

    try {
      const listingIds = await this.marketplaceContract.getActiveListings();
      return listingIds.map((id) => Number(id));
    } catch (error) {
      console.error("Get active listings error:", error);
      throw error;
    }
  }

  // Get asset details from blockchain
  async getAssetDetails(tokenId) {
    if (!this.initialized)
      throw new Error("Blockchain service not initialized");

    try {
      const asset = await this.assetTokenContract.getAsset(tokenId);
      return {
        tokenId: Number(asset.tokenId),
        name: asset.name,
        description: asset.description,
        uri: asset.uri,
        creator: asset.creator,
        createdAt: Number(asset.createdAt),
      };
    } catch (error) {
      console.error("Get asset details error:", error);
      throw error;
    }
  }

  // Get ownership history from blockchain
  async getOwnershipHistory(tokenId) {
    if (!this.initialized)
      throw new Error("Blockchain service not initialized");

    try {
      const history = await this.assetTokenContract.getOwnershipHistory(
        tokenId
      );
      return history;
    } catch (error) {
      console.error("Get ownership history error:", error);
      throw error;
    }
  }
}

// Create singleton instance
const blockchainService = new BlockchainService();

module.exports = blockchainService;

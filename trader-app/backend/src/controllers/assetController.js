const Asset = require('../models/Asset');
const Transaction = require('../models/Transaction');
const blockchainService = require('../services/blockchainService');

// Create new asset
exports.createAsset = async (req, res) => {
  try {
    const { name, description, uri, creator, category, metadata, transactionHash } = req.body;

    if (!name || !description || !uri || !creator || !transactionHash) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Verify transaction
    const receipt = await blockchainService.getTransactionReceipt(transactionHash);

    if (!receipt || !receipt.status) {
      return res.status(400).json({ error: 'Transaction failed or not found' });
    }

    // Get token ID from blockchain event
    const tokenId = await blockchainService.getAssetTokenIdFromReceipt(receipt);

    // Create asset in database
    const asset = new Asset({
      tokenId,
      name,
      description,
      uri,
      creator: creator.toLowerCase(),
      currentOwner: creator.toLowerCase(),
      category: category || 'other',
      metadata,
      transactionHash,
      ownershipHistory: [{
        owner: creator.toLowerCase(),
        timestamp: new Date(),
        transactionHash
      }]
    });

    await asset.save();

    // Record transaction
    await Transaction.create({
      transactionHash,
      type: 'CREATE_ASSET',
      from: creator.toLowerCase(),
      assetTokenId: tokenId,
      status: 'CONFIRMED',
      blockNumber: receipt.blockNumber
    });

    res.status(201).json({
      message: 'Asset created successfully',
      asset
    });
  } catch (error) {
    console.error('Create asset error:', error);
    res.status(500).json({ error: 'Failed to create asset', details: error.message });
  }
};

// Get all assets
exports.getAllAssets = async (req, res) => {
  try {
    const { category, isListed, owner, page = 1, limit = 20 } = req.query;

    const filter = {};
    if (category) filter.category = category;
    if (isListed !== undefined) filter.isListed = isListed === 'true';
    if (owner) filter.currentOwner = owner.toLowerCase();

    const skip = (page - 1) * limit;

    const assets = await Asset.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Asset.countDocuments(filter);

    res.json({
      assets,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get all assets error:', error);
    res.status(500).json({ error: 'Failed to get assets', details: error.message });
  }
};

// Get asset by token ID
exports.getAssetById = async (req, res) => {
  try {
    const { tokenId } = req.params;

    const asset = await Asset.findOne({ tokenId: parseInt(tokenId) });

    if (!asset) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    // Get current listing info from blockchain if listed
    if (asset.isListed) {
      const listing = await blockchainService.getListing(tokenId);
      if (listing) {
        asset.currentPrice = listing.price;
      }
    }

    res.json({ asset });
  } catch (error) {
    console.error('Get asset by ID error:', error);
    res.status(500).json({ error: 'Failed to get asset', details: error.message });
  }
};

// Get assets by owner
exports.getAssetsByOwner = async (req, res) => {
  try {
    const { walletAddress } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const skip = (page - 1) * limit;

    const assets = await Asset.find({ currentOwner: walletAddress.toLowerCase() })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Asset.countDocuments({ currentOwner: walletAddress.toLowerCase() });

    res.json({
      assets,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get assets by owner error:', error);
    res.status(500).json({ error: 'Failed to get assets', details: error.message });
  }
};

// List asset for sale
exports.listAsset = async (req, res) => {
  try {
    const { tokenId, price, seller, transactionHash } = req.body;

    if (!tokenId || !price || !seller || !transactionHash) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const asset = await Asset.findOne({ tokenId: parseInt(tokenId) });

    if (!asset) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    if (asset.currentOwner.toLowerCase() !== seller.toLowerCase()) {
      return res.status(403).json({ error: 'Not the owner of this asset' });
    }

    // Verify transaction
    const receipt = await blockchainService.getTransactionReceipt(transactionHash);

    if (!receipt || !receipt.status) {
      return res.status(400).json({ error: 'Transaction failed or not found' });
    }

    asset.isListed = true;
    asset.currentPrice = price;
    await asset.save();

    // Record transaction
    await Transaction.create({
      transactionHash,
      type: 'LIST_ASSET',
      from: seller.toLowerCase(),
      assetTokenId: parseInt(tokenId),
      price,
      status: 'CONFIRMED',
      blockNumber: receipt.blockNumber
    });

    res.json({
      message: 'Asset listed successfully',
      asset
    });
  } catch (error) {
    console.error('List asset error:', error);
    res.status(500).json({ error: 'Failed to list asset', details: error.message });
  }
};

// Purchase asset
exports.purchaseAsset = async (req, res) => {
  try {
    const { tokenId, buyer, transactionHash } = req.body;

    if (!tokenId || !buyer || !transactionHash) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const asset = await Asset.findOne({ tokenId: parseInt(tokenId) });

    if (!asset) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    if (!asset.isListed) {
      return res.status(400).json({ error: 'Asset is not listed for sale' });
    }

    // Verify transaction
    const receipt = await blockchainService.getTransactionReceipt(transactionHash);

    if (!receipt || !receipt.status) {
      return res.status(400).json({ error: 'Transaction failed or not found' });
    }

    const previousOwner = asset.currentOwner;
    const price = asset.currentPrice;

    // Update asset
    await asset.addOwnershipRecord(buyer.toLowerCase(), transactionHash);
    asset.isListed = false;
    asset.currentPrice = '0';
    await asset.save();

    // Record transaction
    await Transaction.create({
      transactionHash,
      type: 'PURCHASE_ASSET',
      from: buyer.toLowerCase(),
      to: previousOwner,
      assetTokenId: parseInt(tokenId),
      price,
      status: 'CONFIRMED',
      blockNumber: receipt.blockNumber
    });

    res.json({
      message: 'Asset purchased successfully',
      asset
    });
  } catch (error) {
    console.error('Purchase asset error:', error);
    res.status(500).json({ error: 'Failed to purchase asset', details: error.message });
  }
};

// Cancel listing
exports.cancelListing = async (req, res) => {
  try {
    const { tokenId, seller, transactionHash } = req.body;

    if (!tokenId || !seller || !transactionHash) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const asset = await Asset.findOne({ tokenId: parseInt(tokenId) });

    if (!asset) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    if (asset.currentOwner.toLowerCase() !== seller.toLowerCase()) {
      return res.status(403).json({ error: 'Not the owner of this asset' });
    }

    // Verify transaction
    const receipt = await blockchainService.getTransactionReceipt(transactionHash);

    if (!receipt || !receipt.status) {
      return res.status(400).json({ error: 'Transaction failed or not found' });
    }

    asset.isListed = false;
    asset.currentPrice = '0';
    await asset.save();

    // Record transaction
    await Transaction.create({
      transactionHash,
      type: 'CANCEL_LISTING',
      from: seller.toLowerCase(),
      assetTokenId: parseInt(tokenId),
      status: 'CONFIRMED',
      blockNumber: receipt.blockNumber
    });

    res.json({
      message: 'Listing cancelled successfully',
      asset
    });
  } catch (error) {
    console.error('Cancel listing error:', error);
    res.status(500).json({ error: 'Failed to cancel listing', details: error.message });
  }
};

// Get ownership history
exports.getOwnershipHistory = async (req, res) => {
  try {
    const { tokenId } = req.params;

    const asset = await Asset.findOne({ tokenId: parseInt(tokenId) });

    if (!asset) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    res.json({
      tokenId: asset.tokenId,
      name: asset.name,
      ownershipHistory: asset.ownershipHistory
    });
  } catch (error) {
    console.error('Get ownership history error:', error);
    res.status(500).json({ error: 'Failed to get ownership history', details: error.message });
  }
};
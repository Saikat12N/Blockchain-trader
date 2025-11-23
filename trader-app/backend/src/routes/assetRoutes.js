const express = require('express');
const router = express.Router();
const assetController = require('../controllers/assetController');

// Create new asset
router.post('/', assetController.createAsset);

// Get all assets
router.get('/', assetController.getAllAssets);

// Get asset by token ID
router.get('/:tokenId', assetController.getAssetById);

// Get assets by owner
router.get('/owner/:walletAddress', assetController.getAssetsByOwner);

// List asset for sale
router.post('/list', assetController.listAsset);

// Purchase asset
router.post('/purchase', assetController.purchaseAsset);

// Cancel listing
router.post('/cancel-listing', assetController.cancelListing);

// Get ownership history
router.get('/:tokenId/history', assetController.getOwnershipHistory);

module.exports = router;
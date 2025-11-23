const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');

// Get all transactions
router.get('/', transactionController.getAllTransactions);

// Get transaction by hash
router.get('/:hash', transactionController.getTransactionByHash);

// Get user transactions
router.get('/user/:walletAddress', transactionController.getUserTransactions);

module.exports = router;
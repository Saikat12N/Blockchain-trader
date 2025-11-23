const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");

// Register or login user
router.post("/register", userController.registerUser);
// Login (email + password)
router.post("/login", userController.loginUser);

// Get user profile
router.get("/:walletAddress", userController.getUserProfile);

// Update user profile
router.put("/:walletAddress", userController.updateUserProfile);

// Buy money tokens
router.post("/buy-tokens", userController.buyTokens);

// Get user balance
router.get("/:walletAddress/balance", userController.getUserBalance);

module.exports = router;

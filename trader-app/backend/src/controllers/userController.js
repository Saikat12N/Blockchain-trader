const User = require("../models/User");
const blockchainService = require("../services/blockchainService");

// Register or login user
exports.registerUser = async (req, res) => {
  try {
    const { walletAddress, username, email, password } = req.body;

    if (!walletAddress || !username || !email || !password) {
      return res
        .status(400)
        .json({
          error: "walletAddress, username, email and password are required",
        });
    }

    // Check if user exists by email or wallet
    let user = await User.findOne({
      $or: [
        { walletAddress: walletAddress.toLowerCase() },
        { email: email.toLowerCase() },
      ],
    });

    if (user) {
      return res
        .status(409)
        .json({ error: "User with this wallet or email already exists" });
    }

    // Create new user
    user = new User({
      walletAddress: walletAddress.toLowerCase(),
      username,
      email: email.toLowerCase(),
      password,
    });

    await user.save();

    // Issue welcome bonus on blockchain
    try {
      const txHash = await blockchainService.issueWelcomeBonus(walletAddress);
      user.welcomeBonusIssued = true;
      // fetch actual balance from chain if available
      try {
        const chainBalance = await blockchainService.getMoneyTokenBalance(
          walletAddress
        );
        user.moneyTokenBalance = chainBalance;
      } catch {
        user.moneyTokenBalance = "1000000000000000000000"; // fallback
      }
      await user.save();

      return res.status(201).json({
        message: "User registered successfully with welcome bonus",
        user: { ...user.toObject(), password: undefined },
        transactionHash: txHash,
        isNewUser: true,
      });
    } catch (blockchainError) {
      console.error("Blockchain error:", blockchainError);
      return res.status(201).json({
        message: "User registered, but welcome bonus pending",
        user: { ...user.toObject(), password: undefined },
        isNewUser: true,
        warning: "Welcome bonus will be issued shortly",
      });
    }
  } catch (error) {
    console.error("Register user error:", error);
    res
      .status(500)
      .json({ error: "Failed to register user", details: error.message });
  }
};

// Login with email + password
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(404).json({ error: "User not found" });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    return res.json({
      message: "Login successful",
      user: { ...user.toObject(), password: undefined },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Login failed", details: error.message });
  }
};

// Get user profile
exports.getUserProfile = async (req, res) => {
  try {
    const { walletAddress } = req.params;

    const user = await User.findOne({
      walletAddress: walletAddress.toLowerCase(),
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Get balance from blockchain
    const balance = await blockchainService.getMoneyTokenBalance(walletAddress);
    user.moneyTokenBalance = balance;
    await user.save();

    res.json({ user });
  } catch (error) {
    console.error("Get user profile error:", error);
    res
      .status(500)
      .json({ error: "Failed to get user profile", details: error.message });
  }
};

// Update user profile
exports.updateUserProfile = async (req, res) => {
  try {
    const { walletAddress } = req.params;
    const { username, email } = req.body;

    const user = await User.findOne({
      walletAddress: walletAddress.toLowerCase(),
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (username) user.username = username;
    if (email) user.email = email;

    await user.save();

    res.json({ message: "Profile updated successfully", user });
  } catch (error) {
    console.error("Update user profile error:", error);
    res
      .status(500)
      .json({ error: "Failed to update profile", details: error.message });
  }
};

// Buy money tokens
exports.buyTokens = async (req, res) => {
  try {
    const { walletAddress, amount, transactionHash } = req.body;

    if (!walletAddress || !amount || !transactionHash) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const user = await User.findOne({
      walletAddress: walletAddress.toLowerCase(),
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Verify transaction on blockchain
    const receipt = await blockchainService.getTransactionReceipt(
      transactionHash
    );

    if (!receipt || !receipt.status) {
      return res.status(400).json({ error: "Transaction failed or not found" });
    }

    // Update user balance
    const newBalance = await blockchainService.getMoneyTokenBalance(
      walletAddress
    );
    user.moneyTokenBalance = newBalance;
    await user.save();

    res.json({
      message: "Tokens purchased successfully",
      balance: newBalance,
      transactionHash,
    });
  } catch (error) {
    console.error("Buy tokens error:", error);
    res
      .status(500)
      .json({ error: "Failed to buy tokens", details: error.message });
  }
};

// Get user balance
exports.getUserBalance = async (req, res) => {
  try {
    const { walletAddress } = req.params;

    const balance = await blockchainService.getMoneyTokenBalance(walletAddress);

    res.json({ walletAddress, balance });
  } catch (error) {
    console.error("Get balance error:", error);
    res
      .status(500)
      .json({ error: "Failed to get balance", details: error.message });
  }
};

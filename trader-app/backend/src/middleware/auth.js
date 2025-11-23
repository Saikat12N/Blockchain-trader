const { ethers } = require('ethers');

// Verify wallet signature (for future authentication)
exports.verifySignature = async (req, res, next) => {
  try {
    const { signature, message, walletAddress } = req.body;

    if (!signature || !message || !walletAddress) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Verify signature
    const recoveredAddress = ethers.verifyMessage(message, signature);

    if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) {
      return res.status(401).json({ error: 'Invalid signature' });
    }

    req.authenticatedWallet = walletAddress;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(401).json({ error: 'Authentication failed' });
  }
};

// Rate limiting middleware
exports.rateLimiter = (windowMs = 15 * 60 * 1000, max = 100) => {
  const requests = new Map();

  return (req, res, next) => {
    const key = req.ip;
    const now = Date.now();
    const windowStart = now - windowMs;

    // Clean old entries
    if (requests.has(key)) {
      const timestamps = requests.get(key).filter(time => time > windowStart);
      requests.set(key, timestamps);
    }

    const timestamps = requests.get(key) || [];

    if (timestamps.length >= max) {
      return res.status(429).json({
        error: 'Too many requests',
        message: 'Please try again later'
      });
    }

    timestamps.push(now);
    requests.set(key, timestamps);
    next();
  };
};

// Validate Ethereum address
exports.validateAddress = (req, res, next) => {
  const { walletAddress } = req.body || req.params;

  if (walletAddress && !ethers.isAddress(walletAddress)) {
    return res.status(400).json({ error: 'Invalid Ethereum address' });
  }

  next();
};
module.exports = {
  networks: {
    development: {
      rpcUrl: 'http://127.0.0.1:8545',
      chainId: 1337,
      name: 'Localhost'
    },
    polygonMumbai: {
      rpcUrl: process.env.POLYGON_MUMBAI_RPC || 'https://rpc-mumbai.maticvigil.com',
      chainId: 80001,
      name: 'Polygon Mumbai Testnet',
      explorer: 'https://mumbai.polygonscan.com'
    },
    polygon: {
      rpcUrl: process.env.POLYGON_RPC || 'https://polygon-rpc.com',
      chainId: 137,
      name: 'Polygon Mainnet',
      explorer: 'https://polygonscan.com'
    },
    sepolia: {
      rpcUrl: process.env.SEPOLIA_RPC || 'https://rpc.sepolia.org',
      chainId: 11155111,
      name: 'Ethereum Sepolia Testnet',
      explorer: 'https://sepolia.etherscan.io'
    }
  },
  
  contracts: {
    moneyToken: {
      name: 'MoneyToken',
      symbol: 'MTK'
    },
    assetToken: {
      name: 'AssetToken',
      symbol: 'ATK'
    },
    marketplace: {
      name: 'Marketplace'
    }
  },
  
  gas: {
    limit: 3000000,
    price: '20000000000' // 20 gwei
  }
};

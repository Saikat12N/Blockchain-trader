Blockchain Marketplace - Complete Setup Guide
📋 Prerequisites
Before starting, ensure you have the following installed on your system:
Required Software

Node.js (v16.0.0 or higher)

Download: https://nodejs.org/
Verify installation: node --version and npm --version


MongoDB (v5.0 or higher)

Download: https://www.mongodb.com/try/download/community
Verify installation: mongod --version
Alternative: Use MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas


Git

Download: https://git-scm.com/downloads
Verify installation: git --version


MetaMask Browser Extension

Install from: https://metamask.io/download/
Create a wallet if you don't have one



Optional but Recommended

Visual Studio Code: https://code.visualstudio.com/
Postman (for API testing): https://www.postman.com/downloads/


🏗️ Project Setup
Step 1: Create Project Structure
bash# Create main project directory
mkdir blockchain-marketplace
cd blockchain-marketplace

# Create subdirectories
mkdir blockchain backend frontend

🔗 Part 1: Blockchain Setup
Step 1.1: Initialize Blockchain Project
bashcd blockchain

# Initialize npm project
npm init -y

# Install Hardhat and dependencies
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
npm install @openzeppelin/contracts dotenv ethers
Step 1.2: Initialize Hardhat
bash# Initialize Hardhat project
npx hardhat init

# Select: "Create a JavaScript project"
# Accept all default options
Step 1.3: Create Smart Contract Files
Create the following files in the contracts/ directory:

contracts/MoneyToken.sol - Copy the MoneyToken contract code
contracts/AssetToken.sol - Copy the AssetToken contract code
contracts/Marketplace.sol - Copy the Marketplace contract code

Step 1.4: Create Test Files
Create the following files in the test/ directory:

test/MoneyToken.test.js - Copy the MoneyToken test code
test/AssetToken.test.js - Copy the AssetToken test code
test/Marketplace.test.js - Copy the Marketplace test code

Step 1.5: Create Deployment Scripts
Create the following files in the scripts/ directory:

scripts/deploy.js - Copy the deployment script
scripts/interact.js - Copy the interaction script

Step 1.6: Configure Hardhat
Replace hardhat.config.js with the provided configuration.
Step 1.7: Create Environment File
bash# Create .env file
cp .env.example .env
For local development, you don't need to fill in the .env file yet.
Step 1.8: Compile Contracts
bash# Compile smart contracts
npx hardhat compile

# You should see: "Compiled X Solidity files successfully"
Step 1.9: Run Tests
bash# Run all tests
npx hardhat test

# All tests should pass (green checkmarks)
Step 1.10: Start Local Blockchain
Open a NEW TERMINAL window and keep it running:
bashcd blockchain-marketplace/blockchain

# Start local Hardhat node
npx hardhat node

# Keep this terminal running!
# You'll see 20 test accounts with private keys
# Copy Account #0 private key for later use
Step 1.11: Deploy Contracts
Open another NEW TERMINAL:
bashcd blockchain-marketplace/blockchain

# Deploy to local network
npx hardhat run scripts/deploy.js --network localhost

# You should see:
# MoneyToken deployed to: 0x5FbDB...
# AssetToken deployed to: 0xe7f17...
# Marketplace deployed to: 0x9fE46...

# Save these addresses! You'll need them later.
The deployment addresses are automatically saved in deployments.json.
Step 1.12: Test Interactions (Optional)
bash# Run interaction script
npx hardhat run scripts/interact.js --network localhost

# This will simulate the full workflow

🔧 Part 2: Backend Setup
Step 2.1: Initialize Backend Project
Open a NEW TERMINAL:
bashcd blockchain-marketplace/backend

# Initialize npm project
npm init -y

# Install dependencies
npm install express mongoose cors dotenv ethers helmet morgan compression
npm install --save-dev nodemon eslint
Step 2.2: Create Directory Structure
bash# Create directories
mkdir -p src/controllers src/models src/routes src/middleware src/services src/config
Step 2.3: Create Model Files
Create the following files in src/models/:

src/models/User.js - Copy the User model code
src/models/Asset.js - Copy the Asset model code
src/models/Transaction.js - Copy the Transaction model code

Step 2.4: Create Controller Files
Create the following files in src/controllers/:

src/controllers/userController.js - Copy the user controller code
src/controllers/assetController.js - Copy the asset controller code
src/controllers/transactionController.js - Copy the transaction controller code

Step 2.5: Create Service Files
Create in src/services/:

src/services/blockchainService.js - Copy the blockchain service code

Step 2.6: Create Route Files
Create the following files in src/routes/:

src/routes/userRoutes.js - Copy the user routes code
src/routes/assetRoutes.js - Copy the asset routes code
src/routes/transactionRoutes.js - Copy the transaction routes code

Step 2.7: Create Middleware Files
Create in src/middleware/:

src/middleware/auth.js - Copy the auth middleware code
src/middleware/errorHandler.js - Copy the error handler code

Step 2.8: Create Config Files
Create in src/config/:

src/config/database.js - Copy the database config code
src/config/blockchain.js - Copy the blockchain config code

Step 2.9: Create Server File
Create src/server.js - Copy the server code
Step 2.10: Create Package Configuration
Replace package.json with the provided backend package.json.
Step 2.11: Start MongoDB
Option A: Local MongoDB
Open a NEW TERMINAL:
bash# Start MongoDB service
# On macOS/Linux:
sudo systemctl start mongod
# or
mongod

# On Windows:
# Start MongoDB from Services or run:
"C:\Program Files\MongoDB\Server\5.0\bin\mongod.exe"
Option B: MongoDB Atlas (Cloud)

Create account at https://www.mongodb.com/cloud/atlas
Create a free cluster
Get connection string
Use it in .env file

Step 2.12: Create Blockchain Artifacts Link
bash# Create a symbolic link to blockchain artifacts
# From backend directory:
cd blockchain-marketplace/backend
ln -s ../blockchain ./blockchain

# On Windows (use Command Prompt as Administrator):
# mklink /D blockchain ..\blockchain
Step 2.13: Configure Environment
bash# Create .env file
cp .env.example .env
Edit .env file with your configuration:
envNODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000

# MongoDB
MONGODB_URI=mongodb://localhost:27017/blockchain-marketplace

# Blockchain
RPC_URL=http://127.0.0.1:8545
DEPLOYER_PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

# Use Account #0 private key from Hardhat node
Important: Copy the private key from Account #0 that appeared when you started the Hardhat node in Step 1.10.
Step 2.14: Update Contract Addresses
The backend automatically reads from ../blockchain/deployments.json. Verify the file exists with your deployed contract addresses.
Step 2.15: Start Backend Server
bashcd blockchain-marketplace/backend

# Start development server
npm run dev

# You should see:
# MongoDB Connected: localhost
# Blockchain service initialized successfully
# Server running on port 5000

⚛️ Part 3: Frontend Setup
Step 3.1: Create React App
Open a NEW TERMINAL:
bashcd blockchain-marketplace/frontend

# Initialize React app with create-react-app
npx create-react-app .

# This will take a few minutes
Step 3.2: Install Dependencies
bash# Install required packages
npm install ethers react-router-dom

# Install Tailwind CSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
Step 3.3: Configure Tailwind CSS
Replace tailwind.config.js with the provided configuration.
Update src/App.css with the provided styles (including Tailwind directives).
Step 3.4: Create Directory Structure
bashcd src

# Create directories
mkdir components contexts hooks utils
Step 3.5: Create Context Files
Create in src/contexts/:

src/contexts/Web3Context.jsx - Copy the Web3Context code

Step 3.6: Create Component Files
Create the following files in src/components/:

src/components/Navbar.jsx - Copy the Navbar code
src/components/RegisterUser.jsx - Copy the RegisterUser code
src/components/BuyTokens.jsx - Copy the BuyTokens code
src/components/CreateAsset.jsx - Copy the CreateAsset code
src/components/AssetList.jsx - Copy the AssetList code
src/components/AssetDetail.jsx - Copy the AssetDetail code
src/components/PurchaseAsset.jsx - Copy the PurchaseAsset code
src/components/ResellAsset.jsx - Copy the ResellAsset code
src/components/MyAssets.jsx - Copy the MyAssets code

Step 3.7: Create Utility Files
Create in src/utils/:

src/utils/constants.js - Copy the constants code
src/utils/web3.js - Copy the web3 utilities code

Step 3.8: Create Hook Files
Create in src/hooks/:

src/hooks/useContract.js - Copy the useContract hook code

Step 3.9: Update Main Files

Replace src/App.jsx with the provided App code
Replace src/index.js with the provided index code
Update public/index.html with the provided HTML

Step 3.10: Configure Environment
bash# Create .env file in frontend directory
cd blockchain-marketplace/frontend
Create .env file:
envREACT_APP_API_URL=http://localhost:5000
REACT_APP_MONEY_TOKEN_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
REACT_APP_ASSET_TOKEN_ADDRESS=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
REACT_APP_MARKETPLACE_ADDRESS=0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
Important: Replace the contract addresses with the actual addresses from your blockchain/deployments.json file.
Step 3.11: Update Package.json
Replace package.json with the provided frontend package.json.
Step 3.12: Start Frontend
bashcd blockchain-marketplace/frontend

# Start development server
npm start

# Browser will automatically open at http://localhost:3000

🦊 Part 4: MetaMask Configuration
Step 4.1: Add Local Network to MetaMask

Open MetaMask extension
Click network dropdown (top center)
Click "Add Network"
Click "Add a network manually"
Enter the following details:

Network Name: Localhost 8545
RPC URL: http://127.0.0.1:8545
Chain ID: 31337
Currency Symbol: ETH

Click "Save"

Step 4.2: Import Test Account

Click MetaMask icon → Account menu → "Import Account"
Select "Private Key"
Paste the private key from Account #0 (from Hardhat node)
Click "Import"

Note: This account now has 10,000 test ETH and is the contract owner.
Step 4.3: Import Additional Test Accounts (Optional)
Repeat Step 4.2 with Account #1 and Account #2 private keys to test buying/selling between users.

🎯 Part 5: Testing the Application
Step 5.1: Verify All Services are Running
You should have 4 terminals running:

Terminal 1: Hardhat Node (npx hardhat node)
Terminal 2: Backend Server (npm run dev)
Terminal 3: MongoDB (mongod)
Terminal 4: Frontend (npm start)

Step 5.2: Connect Wallet

Open browser at http://localhost:3000
Click "Connect Wallet" button
Approve MetaMask connection
You should see your address and balance in the navbar

Step 5.3: Register User (Automatic)

Upon first connection, you're automatically registered
You should receive 1000 Money Tokens (MTK) as welcome bonus
Check your balance in the navbar

Step 5.4: Buy More Tokens (Optional)

Click "Buy Tokens" in the menu
Enter amount (e.g., 500)
Confirm transaction in MetaMask
Wait for confirmation
Your balance should update

Step 5.5: Create an Asset

Click "Create Asset" in the menu
Fill in the form:

Name: "Rare Book Collection"
Description: "First edition classic novels"
URI: "ipfs://QmExample123"
Category: "Books"


Click "Create Asset"
Confirm transaction in MetaMask
Wait for confirmation
Asset appears in "My Assets"

Step 5.6: List Asset for Sale

Go to "My Assets"
Click "List for Sale" on your asset
Enter price: 500 (MTK)
Confirm transaction
Asset now shows as "Listed" in marketplace

Step 5.7: Purchase Asset (Use Second Account)

Switch to Account #1 in MetaMask (or import it first)
Connect with new account
Receive welcome bonus (1000 MTK)
Browse marketplace
Click on the listed asset
Click "Purchase Asset"
Confirm transaction
Asset ownership transfers to Account #1

Step 5.8: View Ownership History

Click on any asset
Scroll down to "Ownership History"
See complete list of previous owners with timestamps


📊 Part 6: Monitoring and Debugging
Check Backend Logs
bash# Backend terminal shows:
- API requests
- Blockchain interactions
- Database operations
- Errors (if any)
Check Frontend Console
bash# Browser Developer Tools (F12) → Console
- Web3 connection status
- Transaction hashes
- Component errors
Check Blockchain Logs
bash# Hardhat node terminal shows:
- All transactions
- Contract calls
- Gas usage
- Block confirmations
Common Issues and Solutions
Issue 1: MetaMask Connection Failed
Solution:

Ensure correct network selected (Localhost 8545)
Try disconnecting and reconnecting wallet
Refresh page

Issue 2: Transaction Failed
Solution:

Check account has enough ETH for gas
Verify contract addresses in .env
Check Hardhat node is running

Issue 3: Backend Can't Connect to Blockchain
Solution:

Verify Hardhat node is running on port 8545
Check DEPLOYER_PRIVATE_KEY in backend .env
Verify deployments.json exists with correct addresses

Issue 4: MongoDB Connection Error
Solution:

Ensure MongoDB is running
Check MONGODB_URI in backend .env
Try: sudo systemctl restart mongod

Issue 5: Welcome Bonus Not Received
Solution:

Check backend logs for errors
Verify DEPLOYER_PRIVATE_KEY has ETH
Try restarting backend server


🔄 Part 7: Restarting the Application
If you need to restart everything:
Option A: Keep Blockchain State
bash# Keep Hardhat node running (Terminal 1)
# Keep MongoDB running (Terminal 3)

# Restart backend (Terminal 2):
cd blockchain-marketplace/backend
# Ctrl+C to stop
npm run dev

# Restart frontend (Terminal 4):
cd blockchain-marketplace/frontend
# Ctrl+C to stop
npm start
Option B: Fresh Start (Reset Everything)
bash# Stop all services (Ctrl+C in each terminal)

# Terminal 1 - Restart blockchain:
cd blockchain-marketplace/blockchain
npx hardhat clean
npx hardhat compile
npx hardhat node

# Terminal 2 - Redeploy contracts (in new terminal):
cd blockchain-marketplace/blockchain
npx hardhat run scripts/deploy.js --network localhost
# Update contract addresses in frontend .env

# Terminal 3 - Clear and restart MongoDB:
mongo blockchain-marketplace --eval "db.dropDatabase()"
mongod

# Terminal 4 - Restart backend:
cd blockchain-marketplace/backend
npm run dev

# Terminal 5 - Restart frontend:
cd blockchain-marketplace/frontend
npm start

# Reimport accounts in MetaMask using new private keys

📝 Part 8: Project Structure Overview
blockchain-marketplace/
│
├── blockchain/                    # Smart contracts
│   ├── contracts/
│   │   ├── MoneyToken.sol
│   │   ├── AssetToken.sol
│   │   └── Marketplace.sol
│   ├── scripts/
│   │   ├── deploy.js
│   │   └── interact.js
│   ├── test/
│   │   ├── MoneyToken.test.js
│   │   ├── AssetToken.test.js
│   │   └── Marketplace.test.js
│   ├── hardhat.config.js
│   ├── deployments.json          # Auto-generated
│   └── package.json
│
├── backend/                       # Node.js API
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── services/
│   │   ├── config/
│   │   └── server.js
│   ├── .env                       # Your configuration
│   └── package.json
│
└── frontend/                      # React app
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   ├── contexts/
    │   ├── hooks/
    │   ├── utils/
    │   ├── App.jsx
    │   └── index.js
    ├── .env                       # Your configuration
    └── package.json

🎉 Success Checklist

 Hardhat node running and showing account addresses
 Smart contracts compiled without errors
 Smart contracts deployed successfully
 MongoDB running (local or Atlas)
 Backend server running on port 5000
 Frontend running on port 3000
 MetaMask connected to Localhost network
 Test account imported with ETH balance
 Can connect wallet in frontend
 Welcome bonus received (1000 MTK)
 Can create assets
 Can list assets for sale
 Can purchase assets
 Ownership history displays correctly


🚀 Next Steps
For Development

Modify smart contracts and redeploy
Add new features to frontend
Enhance backend API
Write additional tests

For Deployment

Deploy to testnet (Mumbai, Sepolia)
Set up production MongoDB
Deploy backend to cloud (Heroku, AWS, etc.)
Deploy frontend to Vercel, Netlify, or IPFS
Verify contracts on block explorer


📚 Additional Resources

Hardhat Documentation: https://hardhat.org/docs
Ethers.js Documentation: https://docs.ethers.org/
React Documentation: https://react.dev/
MongoDB Documentation: https://www.mongodb.com/docs/
OpenZeppelin Contracts: https://docs.openzeppelin.com/contracts/
MetaMask Documentation: https://docs.metamask.io/


🆘 Support
If you encounter issues:

Check all terminals for error messages
Verify all services are running
Check environment variables
Review contract addresses in .env files
Clear browser cache and reconnect MetaMask
Try restarting services one by one
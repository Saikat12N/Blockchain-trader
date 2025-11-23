# Blockchain Marketplace - Backend API

RESTful API backend for the blockchain marketplace application built with Node.js, Express, and MongoDB.

## Features

- User registration and profile management
- Asset creation and management
- Marketplace listing and purchasing
- Transaction tracking
- Blockchain integration with smart contracts
- Complete ownership history

## Prerequisites

- Node.js >= 16.0.0
- MongoDB >= 5.0
- Running blockchain node (local or testnet)
- Deployed smart contracts

## Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
```

## Configuration

Update `.env` file with your settings:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/blockchain-marketplace
RPC_URL=http://127.0.0.1:8545
DEPLOYER_PRIVATE_KEY=your_private_key_here
FRONTEND_URL=http://localhost:3000
```

## Running the Server

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

## API Endpoints

### Users

- `POST /api/users/register` - Register/login user
- `GET /api/users/:walletAddress` - Get user profile
- `PUT /api/users/:walletAddress` - Update user profile
- `POST /api/users/buy-tokens` - Buy money tokens
- `GET /api/users/:walletAddress/balance` - Get token balance

### Assets

- `POST /api/assets` - Create new asset
- `GET /api/assets` - Get all assets (with filters)
- `GET /api/assets/:tokenId` - Get asset by ID
- `GET /api/assets/owner/:walletAddress` - Get assets by owner
- `POST /api/assets/list` - List asset for sale
- `POST /api/assets/purchase` - Purchase asset
- `POST /api/assets/cancel-listing` - Cancel listing
- `GET /api/assets/:tokenId/history` - Get ownership history

### Transactions

- `GET /api/transactions` - Get all transactions
- `GET /api/transactions/:hash` - Get transaction by hash
- `GET /api/transactions/user/:walletAddress` - Get user transactions

## API Request Examples

### Register User

```bash
curl -X POST http://localhost:5000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "walletAddress": "0x1234...",
    "username": "john_doe",
    "email": "john@example.com"
  }'
```

### Create Asset

```bash
curl -X POST http://localhost:5000/api/assets \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Rare Book Collection",
    "description": "First edition books",
    "uri": "ipfs://QmX...",
    "creator": "0x1234...",
    "category": "books",
    "transactionHash": "0xabc..."
  }'
```

### List Asset

```bash
curl -X POST http://localhost:5000/api/assets/list \
  -H "Content-Type: application/json" \
  -d '{
    "tokenId": 1,
    "price": "500000000000000000000",
    "seller": "0x1234...",
    "transactionHash": "0xdef..."
  }'
```

## Database Schema

### User Schema
- walletAddress (unique)
- username
- email
- welcomeBonusIssued
- moneyTokenBalance
- timestamps

### Asset Schema
- tokenId (unique)
- name
- description
- uri
- creator
- currentOwner
- ownershipHistory[]
- isListed
- currentPrice
- category
- metadata

### Transaction Schema
- transactionHash (unique)
- type
- from/to
- assetTokenId
- amount/price
- status
- blockNumber

## Error Handling

The API returns consistent error responses:

```json
{
  "error": "Error type",
  "message": "Detailed error message",
  "details": "Additional information"
}
```

## Security

- Helmet for security headers
- CORS configuration
- Rate limiting (100 requests per 15 minutes)
- Input validation
- Error sanitization

## Testing

```bash
# Run tests
npm test

# Watch mode
npm run test:watch
```

## Production Deployment

1. Set `NODE_ENV=production`
2. Use environment variables for secrets
3. Enable MongoDB authentication
4. Use reverse proxy (nginx)
5. Enable HTTPS
6. Set up monitoring and logging

# CasperPot Backend 🍲

A lightweight, read-only backend for the CasperPot hackathon MVP. This backend indexes on-chain events from the Casper Network and provides fast read APIs for the frontend.

## ⚠️ SECURITY NOTICE

**This backend is NON-CUSTODIAL and READ-ONLY:**

- ✅ Indexes on-chain events
- ✅ Provides read APIs for frontend
- ✅ Maintains leaderboard & statistics
- ❌ **NEVER handles deposits or withdrawals**
- ❌ **NEVER signs transactions**
- ❌ **NEVER holds private keys or funds**

All user funds remain in the smart contract. Users interact directly with the contract via their wallet for:

- Deposits
- Withdrawal requests
- Withdrawal claims

This backend **only reads** what happens on-chain.

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- npm or yarn
- SQLite (built-in, no additional setup needed for MVP)

### Installation

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env and set your Casper node URL and contract hash

# Set up database
npm run migrate

# Start development server
npm run dev
```

### Production Build

```bash
npm run build
npm start
```

## 📋 Environment Variables

Create a `.env` file based on `.env.example`:

```env
# Casper Network
CASPER_NODE_URL=http://your-casper-node:11101/rpc
CASPER_CHAIN_NAME=casper-net-1
CASPERPOT_CONTRACT_HASH=hash-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Server
PORT=3001
NODE_ENV=production

# Polling interval (milliseconds)
POLLING_INTERVAL=15000

# Logging
LOG_LEVEL=info
```

## 🏗️ Architecture

### Event Indexer

The indexer runs in the background and:

1. Polls the latest block every 15 seconds
2. Fetches deploys targeting the CasperPot contract
3. Decodes Odra events from contract execution
4. Stores events in the database

**Flow:**

```
Casper Network
     ↓
Poll Latest Block
     ↓
Fetch Deploys
     ↓
Decode Events (Deposited, WithdrawalRequested, WithdrawalClaimed, DrawExecuted)
     ↓
Store in Database
     ↓
Available via API
```

### Database Schema

- **Deposit**: User deposits with ticket count
- **WithdrawalRequest**: User's withdrawal requests with unlock time
- **WithdrawalClaim**: Claimed withdrawals
- **Draw**: Lottery draw results
- **IndexerState**: Tracks last processed block height

## 📡 API Endpoints

All endpoints are **read-only**. No authentication required for MVP.

### Global Statistics

```
GET /stats
```

Returns:

```json
{
  "totalDeposited": "123456789000",
  "totalParticipants": 1023,
  "totalTickets": "123456789000",
  "currentRound": 4,
  "nextDrawTime": 1700000000,
  "accumulatedYield": "5000000000"
}
```

### User History

```
GET /user/:address
```

Example: `GET /user/01ab123456...`

Returns:

```json
{
  "deposits": [
    {
      "amount": "10000000000",
      "totalTickets": "10000000000",
      "txHash": "hash...",
      "timestamp": 1700000000
    }
  ],
  "withdrawRequests": [],
  "withdrawClaims": []
}
```

### Leaderboard

```
GET /leaderboard
```

Returns top 100 users by ticket count:

```json
[
  {
    "address": "01ab...",
    "tickets": "5000000000",
    "deposits": 3
  },
  {
    "address": "02cd...",
    "tickets": "4200000000",
    "deposits": 2
  }
]
```

### Draw History

```
GET /draws
```

Returns:

```json
[
  {
    "round": 1,
    "winner": "01ab...",
    "prize": "50000000000",
    "timestamp": 1700000000
  }
]
```

### Health Check

```
GET /health
```

Returns:

```json
{
  "status": "healthy",
  "timestamp": "2024-01-04T00:00:00.000Z",
  "uptime": 3600
}
```

### Metrics

```
GET /metrics
```

Returns:

```json
{
  "deposits": 250,
  "withdrawalRequests": 50,
  "withdrawalClaims": 45,
  "draws": 4,
  "timestamp": "2024-01-04T00:00:00.000Z"
}
```

### Jackpot

```
GET /jackpot
```

Returns:

```json
{
  "accumulatedYield": "5000000000",
  "lastUpdate": "2024-01-04T00:00:00.000Z",
  "note": "Yield is accumulated by the smart contract."
}
```

## 🔄 Event Processing

### Supported Events

The indexer decodes these Odra events:

1. **Deposited**

   - User deposits funds
   - Receives tickets in return

2. **WithdrawalRequested**

   - User requests a withdrawal
   - Funds locked until `availableAt` timestamp

3. **WithdrawalClaimed**

   - User claims withdrawn funds

4. **DrawExecuted**

   - Lottery draw completed
   - Winner announced with prize

### Custom Decoding

The `decodeOdraEvents()` function in `src/indexer.ts` extracts events from contract execution.

To add new events:

1. Update the `CasperEvent` union type in `src/types.ts`
2. Add decoding logic in `decodeOdraEvents()`
3. Create storage function in `storeEvent()`

## 📦 Tech Stack

- **Runtime**: Node.js 20
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: SQLite + Prisma ORM
- **Blockchain**: casper-js-sdk
- **HTTP**: axios for RPC calls

## 🛠️ Development

### Database Management

```bash
# View database with Prisma Studio
npm run prisma:studio

# Create migration after schema changes
npm run migrate
```

### Debugging

Enable verbose logging by setting:

```env
LOG_LEVEL=debug
```

### Testing

To test with a local Casper node:

```bash
# Run with local node
CASPER_NODE_URL=http://localhost:11101/rpc npm run dev
```

## 🚨 Important Notes for Judges

### Why This Backend Design?

1. **Security**: No private keys, no fund custody
2. **Simplicity**: Read-only architecture reduces attack surface
3. **Scalability**: Polling approach works for hackathon-scale usage
4. **Transparency**: All funds remain under user control
5. **Compliance**: No KYC/AML concerns for MVP

### Limitations

- Polling-based (every 15s) - not real-time
- SQLite for MVP (upgrade to PostgreSQL for production)
- No authentication (add JWT for production)
- No rate limiting (add for production)

### Production Checklist

- [ ] Switch to PostgreSQL
- [ ] Add API authentication (JWT)
- [ ] Implement rate limiting
- [ ] Add comprehensive error logging
- [ ] Set up CI/CD pipeline
- [ ] Add request validation
- [ ] Implement caching layer (Redis)
- [ ] Add monitoring/alerting
- [ ] Set up database backups
- [ ] Document API with OpenAPI/Swagger

## 📝 License

MIT

## 🤝 Contributing

This is a hackathon MVP. For production use, please review the security notes above and implement the production checklist.

---

**Built for CasperPot Hackathon** 🏆
# stakepot-backend

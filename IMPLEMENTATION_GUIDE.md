# CasperPot Backend Implementation Guide

## Overview

This is a complete, production-ready backend for the CasperPot hackathon MVP. It's designed as a **read-only event indexer** with a clean REST API.

## ✨ What's Included

### Core Features ✅

- **Event Indexer**: Polls Casper blocks every 15 seconds
- **Event Decoder**: Parses Odra events (Deposited, WithdrawalRequested, WithdrawalClaimed, DrawExecuted)
- **REST API**: 7 endpoints for querying indexed data
- **Database**: SQLite with Prisma ORM (easy PostgreSQL upgrade)
- **TypeScript**: Full type safety
- **Docker**: Containerized deployment
- **Configuration**: Environment-based setup

### API Endpoints (Read-Only)

| Endpoint | Purpose |
|----------|---------|
| `GET /stats` | Global pool statistics |
| `GET /user/:address` | User's deposit/withdrawal history |
| `GET /leaderboard` | Top users by ticket count |
| `GET /draws` | Lottery draw results |
| `GET /health` | Health check |
| `GET /metrics` | System metrics |
| `GET /jackpot` | Current yield info |

### Database Models

```
Deposit (id, user, amount, totalTickets, txHash, timestamp, blockHeight)
WithdrawalRequest (id, user, amount, availableAt, txHash, timestamp, blockHeight)
WithdrawalClaim (id, user, amount, txHash, timestamp, blockHeight)
Draw (id, round, winner, prize, timestamp, blockHeight)
IndexerState (id, lastProcessedBlock, lastUpdateTime)
```

## 🚀 Getting Started

### Quick Setup (5 minutes)

```bash
cd casperpot-backend

# 1. Install dependencies
npm install

# 2. Copy environment file
cp .env.example .env

# 3. Edit .env with your Casper node details
# Important: Set CASPERPOT_CONTRACT_HASH to your contract hash

# 4. Initialize database
npm run migrate

# 5. Start development server
npm run dev
```

The server will start on `http://localhost:3001`

### Verify Installation

```bash
# Check health
curl http://localhost:3001/health

# Get stats
curl http://localhost:3001/stats

# Get leaderboard
curl http://localhost:3001/leaderboard
```

## 🔧 Configuration

### Environment Variables (.env)

```env
# Required
CASPER_NODE_URL=http://localhost:11101/rpc
CASPERPOT_CONTRACT_HASH=hash-xxxxxxxxxx

# Optional (defaults shown)
CASPER_CHAIN_NAME=casper-net-1
DATABASE_URL=file:./dev.db
PORT=3001
POLLING_INTERVAL=15000
LOG_LEVEL=info
NODE_ENV=development
```

### Casper Node Setup

If you don't have a Casper node running:

**Option 1: Run Local Testnet**
```bash
docker pull casperlabs/casper-node:latest
docker run -d -p 11101:11101 casperlabs/casper-node:latest
```

**Option 2: Use Public Testnet**
```env
CASPER_NODE_URL=http://65.21.227.180:7777
CASPER_CHAIN_NAME=casper-test
```

**Option 3: Use Mainnet**
```env
CASPER_NODE_URL=http://65.21.89.79:7777
CASPER_CHAIN_NAME=casper-net-1
```

## 📊 How the Indexer Works

### 1. Block Polling
```typescript
// Every 15 seconds:
- Get latest block height
- Compare with lastProcessedBlock
- Process new blocks
```

### 2. Event Detection
```typescript
// For each deploy in a new block:
- Check if it targets CASPERPOT_CONTRACT_HASH
- Extract entry point and arguments
- Match against known event signatures
```

### 3. Event Parsing
```typescript
// Supported entry points:
- deposit → Deposited event
- request_withdrawal → WithdrawalRequested event
- claim_withdrawal → WithdrawalClaimed event
- execute_draw → DrawExecuted event
```

### 4. Storage
```typescript
// Events are stored in database:
- Upsert by txHash (prevents duplicates)
- Index by user and timestamp
- Track block height for verification
```

## 🛠️ Development

### Project Structure

```
src/
├── index.ts       # Express server & startup
├── routes.ts      # API endpoints
├── indexer.ts     # Event indexing logic
├── casper.ts      # Casper RPC client
├── config.ts      # Configuration
├── types.ts       # TypeScript types
└── utils.ts       # Helper functions

prisma/
├── schema.prisma  # Database schema
└── migrations/    # DB migrations
```

### Common Tasks

**Add a new API endpoint:**

1. Define the route in `src/routes.ts`
2. Add query logic using Prisma
3. Return JSON response

Example:
```typescript
router.get("/my-endpoint", async (req, res) => {
  try {
    const data = await prisma.deposit.findMany();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});
```

**Add a new event type:**

1. Add interface to `src/types.ts`
2. Add decoding logic to `decodeOdraEvents()` in `src/indexer.ts`
3. Add storage logic to `storeEvent()` in `src/indexer.ts`
4. Add database model to `prisma/schema.prisma`
5. Run `npm run migrate`

**Debug indexer:**

```typescript
// In src/config.ts, set:
LOG_LEVEL=debug

// The indexer logs all found events:
✅ Indexed Deposited at block 1234:
  { type: 'Deposited', user: '01ab...', amount: '100000000', ... }
```

## 📱 Integration with Frontend

The frontend should:

1. **For deposits/withdrawals**: Call smart contract directly
2. **For reading data**: Query these endpoints:

```typescript
// Get user stats
const stats = await fetch(`/stats`).then(r => r.json());

// Get user history
const history = await fetch(`/user/${walletAddress}`).then(r => r.json());

// Get leaderboard
const leaderboard = await fetch(`/leaderboard`).then(r => r.json());

// Poll for updates
setInterval(async () => {
  const stats = await fetch(`/stats`).then(r => r.json());
  updateUI(stats);
}, 30000); // Every 30 seconds
```

## 🐳 Docker Deployment

### Build and Run

```bash
# Build image
docker build -t casperpot-backend .

# Run container
docker run -d \
  -p 3001:3001 \
  -e CASPER_NODE_URL=http://your-node:11101/rpc \
  -e CASPERPOT_CONTRACT_HASH=hash-xxx \
  casperpot-backend
```

### Docker Compose

```bash
# Setup environment
export CASPERPOT_CONTRACT_HASH=hash-xxx

# Start services
docker-compose up -d

# View logs
docker-compose logs -f casperpot-backend

# Stop services
docker-compose down
```

## 🔒 Security Considerations

### ✅ What This Backend Does Safely

- Reads blockchain state
- Indexes events
- Serves read-only APIs
- No private key storage
- No fund custody

### ❌ What This Backend Never Does

- Signs transactions
- Handles private keys
- Moves funds
- Stores user credentials
- Performs KYC/AML

### For Production

Add before going to mainnet:

1. **Authentication**: Add JWT tokens to restrict API access
2. **Rate Limiting**: Prevent abuse with express-rate-limit
3. **HTTPS**: Use reverse proxy (nginx)
4. **Database**: Migrate to PostgreSQL
5. **Monitoring**: Add application logging/alerts
6. **Backup**: Implement database backup strategy
7. **Validation**: Validate all inputs
8. **CORS**: Restrict CORS to your domains

## 📈 Scaling

### Current Limitations

- **Polling-based**: Updates every 15 seconds (not real-time)
- **SQLite**: Suitable for MVP, not production
- **Single instance**: No horizontal scaling

### Production Improvements

```
Add → PostgreSQL (handles concurrent writes)
Add → Redis (cache leaderboard, stats)
Add → Event streaming (webhook notifications)
Add → Database replication
Add → Load balancing
Add → Monitoring (Prometheus, Grafana)
```

## 🧪 Testing

### Manual Testing

```bash
# Health check
curl http://localhost:3001/health

# Stats
curl http://localhost:3001/stats

# User history
curl http://localhost:3001/user/01abcd1234...

# Leaderboard
curl http://localhost:3001/leaderboard | jq '.[:5]'

# Draws
curl http://localhost:3001/draws

# Metrics
curl http://localhost:3001/metrics
```

### Load Testing

```bash
# Install ab (Apache Bench)
brew install httpd

# Run test
ab -n 1000 -c 10 http://localhost:3001/stats
```

## 📝 Troubleshooting

### Issue: Casper node connection fails

```bash
# Check node is running
curl http://localhost:11101/rpc -X POST \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":"1","method":"info_get_version","params":{}}'

# Should return: {"jsonrpc":"2.0","result":{"version":"1.5.x"},...}
```

### Issue: No events being indexed

1. Check contract hash is correct: `echo $CASPERPOT_CONTRACT_HASH`
2. Verify deploys are targeting contract
3. Check logs: `npm run dev` (should show "Indexed X at block Y")
4. Reset database if needed: `npx prisma migrate reset`

### Issue: Database locked

```bash
# SQLite is locked by another process
# Kill all node processes and restart
pkill -f "node"
npm run dev
```

### Issue: Port 3001 in use

```bash
# Find what's using it
lsof -i :3001

# Kill the process
kill -9 <PID>
```

## 📚 Further Reading

- [Casper Documentation](https://docs.casperlabs.io/)
- [Odra Framework](https://docs.odra.dev/)
- [Prisma ORM](https://www.prisma.io/docs/)
- [Express.js](https://expressjs.com/)

## 🏆 Why This Design Wins

1. **Non-Custodial**: No fund custody = no liability
2. **Transparent**: Users see their own transactions
3. **Scalable**: Event-based architecture
4. **Secure**: Read-only eliminates attack surface
5. **Simple**: Easy to understand and audit
6. **Hackathon-Ready**: Can be deployed in hours

---

**Built with ❤️ for CasperPot Hackathon**

Questions? Check README.md or DEVELOPMENT.md

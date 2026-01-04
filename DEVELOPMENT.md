# casperpot-backend

## Project Structure

```
casperpot-backend/
├── src/
│   ├── index.ts           # Express server entry point
│   ├── routes.ts          # API endpoints
│   ├── indexer.ts         # Event indexer logic
│   ├── casper.ts          # Casper RPC utilities
│   ├── config.ts          # Configuration management
│   ├── types.ts           # TypeScript interfaces
│   └── utils.ts           # Helper functions
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── migrations/        # Database migrations
├── package.json           # Dependencies
├── tsconfig.json          # TypeScript config
└── README.md              # Documentation
```

## Development

```bash
# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run database migrations
npm run migrate

# Open Prisma Studio (database GUI)
npm run prisma:studio
```

## API Endpoints

| Endpoint         | Method | Purpose                  |
| --------------- | ------ | ----------------------- |
| /stats          | GET    | Global pool statistics   |
| /user/:address  | GET    | User history             |
| /leaderboard    | GET    | Top users by tickets     |
| /draws          | GET    | Draw results history     |
| /health         | GET    | Health check             |
| /metrics        | GET    | System metrics           |
| /jackpot        | GET    | Accumulated yield info   |

## Event Types

The indexer processes these Odra events:

- `Deposited` - User deposits funds
- `WithdrawalRequested` - User requests withdrawal
- `WithdrawalClaimed` - User claims withdrawal
- `DrawExecuted` - Lottery draw completion

## Configuration

See `.env.example` for all configurable options:

- `CASPER_NODE_URL` - RPC endpoint
- `CASPERPOT_CONTRACT_HASH` - Contract hash to monitor
- `PORT` - HTTP server port
- `POLLING_INTERVAL` - Block polling interval (ms)

## Security Notes

✅ **Safe:**
- Read-only API
- No private keys
- No fund custody
- Event monitoring only

❌ **Not Implemented:**
- Authentication (add JWT for production)
- Rate limiting (add for production)
- Encryption (use HTTPS in production)

## Database

Uses SQLite for MVP (suitable for hackathon).

For production, migrate to PostgreSQL:

```bash
# Update DATABASE_URL in .env
DATABASE_URL="postgresql://user:password@localhost:5432/casperpot"

# Regenerate Prisma client
npx prisma generate
```

## Troubleshooting

### Port already in use

```bash
# Find and kill process on port 3001
lsof -i :3001
kill -9 <PID>
```

### Database issues

```bash
# Reset database (⚠️ deletes all data)
npx prisma migrate reset

# View schema
npx prisma studio
```

### Casper node connection fails

1. Verify `CASPER_NODE_URL` in `.env`
2. Check if node is running: `curl $CASPER_NODE_URL`
3. Verify contract hash is correct

## Production Deployment

1. Set environment variables
2. Run migrations: `npm run migrate`
3. Build: `npm run build`
4. Start: `npm start`

Monitor with:

```bash
# Check logs
tail -f server.log

# Health check
curl http://localhost:3001/health
```

## License

MIT

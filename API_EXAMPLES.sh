#!/bin/bash
# Example API calls for CasperPot Backend
# These commands demonstrate all available endpoints

echo "🚀 CasperPot Backend - Example API Calls"
echo "========================================"
echo ""
echo "Make sure the backend is running: npm run dev"
echo ""

# Color codes
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Helper function
call_api() {
    local method=$1
    local endpoint=$2
    local description=$3
    
    echo -e "${BLUE}📍 $description${NC}"
    echo "   Command: curl -X $method http://localhost:3001$endpoint"
    echo ""
    curl -s -X $method "http://localhost:3001$endpoint" | jq '.' 2>/dev/null || \
        echo "   (Could not connect - is the backend running?)"
    echo ""
}

# 1. Health Check
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo "1. HEALTH CHECK"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo ""
call_api "GET" "/health" "Check if backend is running"

# 2. Global Stats
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo "2. GLOBAL STATISTICS"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo ""
call_api "GET" "/stats" "Get pool statistics (total deposited, participants, etc)"

# 3. Leaderboard
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo "3. LEADERBOARD"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo ""
echo -e "${BLUE}📍 Top 100 users by ticket count${NC}"
echo "   Command: curl http://localhost:3001/leaderboard"
echo ""
curl -s http://localhost:3001/leaderboard | jq '.[:5]' 2>/dev/null || \
    echo "   (Could not connect - is the backend running?)"
echo ""
echo "   (Showing first 5 entries, there are up to 100 total)"
echo ""

# 4. User History
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo "4. USER HISTORY"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo ""
echo -e "${BLUE}📍 Get user's deposit and withdrawal history${NC}"
echo "   Replace '01abc123...' with actual wallet address"
echo "   Command: curl http://localhost:3001/user/01abc123..."
echo ""
echo "   Example response structure:"
echo "   {"
echo "     \"deposits\": ["
echo "       {"
echo "         \"amount\": \"10000000000\","
echo "         \"totalTickets\": \"10000000000\","
echo "         \"txHash\": \"hash-...\","
echo "         \"timestamp\": 1700000000"
echo "       }"
echo "     ],"
echo "     \"withdrawRequests\": [],"
echo "     \"withdrawClaims\": []"
echo "   }"
echo ""

# 5. Draw History
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo "5. DRAW HISTORY"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo ""
call_api "GET" "/draws" "Get all lottery draw results"

# 6. Metrics
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo "6. SYSTEM METRICS"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo ""
call_api "GET" "/metrics" "Get system metrics (number of events)"

# 7. Jackpot
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo "7. JACKPOT / YIELD"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo ""
call_api "GET" "/jackpot" "Get accumulated yield information"

# Summary
echo ""
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo "📚 API SUMMARY"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo ""
echo "Endpoint              | Method | Purpose"
echo "─────────────────────────────────────────────────────────────"
echo "/health               | GET    | Health check"
echo "/stats                | GET    | Global pool statistics"
echo "/user/:address        | GET    | User history"
echo "/leaderboard          | GET    | Top users by tickets"
echo "/draws                | GET    | Draw results"
echo "/metrics              | GET    | System metrics"
echo "/jackpot              | GET    | Yield information"
echo ""

# Integration examples
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo "💻 FRONTEND INTEGRATION EXAMPLE"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo ""
echo "// Get pool stats"
echo "const stats = await fetch('http://localhost:3001/stats')"
echo "  .then(r => r.json())"
echo ""
echo "// Get user history"
echo "const history = await fetch(\`http://localhost:3001/user/\${walletAddress}\`)"
echo "  .then(r => r.json())"
echo ""
echo "// Get top users"
echo "const leaderboard = await fetch('http://localhost:3001/leaderboard')"
echo "  .then(r => r.json())"
echo ""
echo "// Poll for updates (every 30 seconds)"
echo "setInterval(async () => {"
echo "  const stats = await fetch('http://localhost:3001/stats').then(r => r.json())"
echo "  updateUI(stats)"
echo "}, 30000)"
echo ""

# Error handling example
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo "🛡️  ERROR HANDLING EXAMPLE"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo ""
echo "try {"
echo "  const response = await fetch('http://localhost:3001/stats')"
echo "  if (!response.ok) {"
echo "    throw new Error(\`HTTP error! status: \${response.status}\`)"
echo "  }"
echo "  const data = await response.json()"
echo "  console.log('Stats:', data)"
echo "} catch (error) {"
echo "  console.error('Failed to fetch stats:', error)"
echo "}"
echo ""

echo "✅ That's all the endpoints!"
echo ""

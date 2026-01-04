#!/bin/bash
# Quick start checklist for CasperPot Backend

echo "╔════════════════════════════════════════════════════════════╗"
echo "║       CasperPot Backend - Quick Start Checklist            ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Step 1: Check prerequisites
echo "📋 STEP 1: Checking prerequisites..."
if ! command -v node &> /dev/null; then
    echo "  ❌ Node.js not found. Install Node.js 20+"
    exit 1
fi
echo "  ✅ Node.js $(node --version) found"

if ! command -v npm &> /dev/null; then
    echo "  ❌ npm not found"
    exit 1
fi
echo "  ✅ npm $(npm --version) found"

# Step 2: Install dependencies
echo ""
echo "📦 STEP 2: Installing dependencies..."
if [ -d "node_modules" ]; then
    echo "  ℹ️  node_modules already exists, skipping..."
else
    npm install > /dev/null 2>&1
    if [ $? -eq 0 ]; then
        echo "  ✅ Dependencies installed"
    else
        echo "  ❌ Failed to install dependencies"
        exit 1
    fi
fi

# Step 3: Setup environment
echo ""
echo "🔧 STEP 3: Setting up environment..."
if [ -f ".env" ]; then
    echo "  ✅ .env file exists"
else
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo "  ✅ Created .env from .env.example"
    else
        echo "  ❌ .env.example not found"
        exit 1
    fi
fi

# Step 4: Database setup
echo ""
echo "🗄️  STEP 4: Setting up database..."
if [ -f "prisma/dev.db" ]; then
    echo "  ℹ️  Database already exists, skipping migration..."
else
    npm run migrate > /dev/null 2>&1
    if [ $? -eq 0 ]; then
        echo "  ✅ Database initialized"
    else
        echo "  ⚠️  Database migration skipped (might need manual setup)"
    fi
fi

# Step 5: Configuration check
echo ""
echo "⚙️  STEP 5: Checking configuration..."
if grep -q "CASPERPOT_CONTRACT_HASH=hash-" .env; then
    echo "  ⚠️  Warning: Contract hash not set in .env"
    echo "  📝 Please update: CASPERPOT_CONTRACT_HASH=hash-<your-contract-hash>"
else
    echo "  ✅ Configuration appears valid"
fi

# Summary
echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║ ✅ Setup Complete!                                          ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""
echo "📝 Next steps:"
echo "  1. Edit .env with your Casper node URL"
echo "  2. Edit .env with your contract hash"
echo "  3. Run: npm run dev"
echo ""
echo "🧪 Test the backend:"
echo "  curl http://localhost:3001/health"
echo "  curl http://localhost:3001/stats"
echo ""
echo "📚 Documentation:"
echo "  - README.md - Overview and API reference"
echo "  - IMPLEMENTATION_GUIDE.md - Step-by-step guide"
echo "  - DEVELOPMENT.md - Developer reference"
echo ""

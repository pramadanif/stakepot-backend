#!/bin/bash
# setup.sh - Initial backend setup script

set -e

echo "🚀 Setting up CasperPot Backend..."

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 20+."
    exit 1
fi

echo "✓ Node.js version: $(node --version)"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Setup environment
if [ ! -f .env ]; then
    echo "📝 Creating .env from .env.example..."
    cp .env.example .env
    echo "⚠️  Please update .env with your configuration"
else
    echo "✓ .env already exists"
fi

# Setup database
echo "🗄️  Setting up database..."
npx prisma migrate dev --name init

echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Update .env with your Casper node URL and contract hash"
echo "  2. Run: npm run dev"
echo ""
echo "Available commands:"
echo "  npm run dev           - Start development server"
echo "  npm run build         - Build for production"
echo "  npm start             - Start production server"
echo "  npm run migrate       - Run database migrations"
echo "  npm run prisma:studio - Open database GUI"

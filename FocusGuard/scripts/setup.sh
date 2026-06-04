#!/bin/bash

echo "🛡️ FocusGuard Setup Script"
echo "==========================="

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js 18+ required. Current: $(node -v)"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Setup Backend
echo ""
echo "📦 Setting up Backend..."
cd backend
npm install
cd ..

# Setup Dashboard
echo ""
echo "📦 Setting up Dashboard..."
cd dashboard
npm install
cd ..

# Setup Desktop Agent
echo ""
echo "📦 Setting up Desktop Agent..."
cd desktop-agent
npm install
cd ..

# Setup Mobile Agent
echo ""
echo "📦 Setting up Mobile Agent..."
cd mobile-agent
npm install
cd ..

echo ""
echo "✅ All dependencies installed!"
echo ""
echo "Next steps:"
echo "1. Copy .env.example to .env and configure"
echo "2. Start PostgreSQL and Redis"
echo "3. Run: cd backend && npm run seed"
echo "4. Start all services with: ./scripts/start-dev.sh"

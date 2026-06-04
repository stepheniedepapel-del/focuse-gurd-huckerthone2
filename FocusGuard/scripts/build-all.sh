#!/bin/bash

echo "🔨 Building FocusGuard for Production"
echo "======================================"

# Build Backend
echo ""
echo "📦 Building Backend..."
cd backend
npm install --production
cd ..

# Build Dashboard
echo ""
echo "🎨 Building Dashboard..."
cd dashboard
npm run build
cd ..

# Build Desktop Agent
echo ""
echo "💻 Building Desktop Agent..."
cd desktop-agent
npm run build
cd ..

echo ""
echo "✅ Build complete!"
echo ""
echo "Output:"
echo "  - Dashboard: dashboard/build/"
echo "  - Desktop:   desktop-agent/dist/"
echo ""
echo "Deploy with Docker:"
echo "  docker-compose up -d"

#!/bin/bash

echo "🚀 Starting FocusGuard Development Environment"
echo "==============================================="

# Start Backend
echo ""
echo "🔧 Starting Backend..."
osascript -e 'tell app "Terminal" to do script "cd '$(pwd)'/backend && npm run dev"' 2>/dev/null ||     gnome-terminal -- bash -c "cd $(pwd)/backend && npm run dev; exec bash" 2>/dev/null ||     xterm -e "cd $(pwd)/backend && npm run dev" 2>/dev/null ||     (cd backend && npm run dev &)

sleep 3

# Start Dashboard
echo ""
echo "🎨 Starting Dashboard..."
osascript -e 'tell app "Terminal" to do script "cd '$(pwd)'/dashboard && npm start"' 2>/dev/null ||     gnome-terminal -- bash -c "cd $(pwd)/dashboard && npm start; exec bash" 2>/dev/null ||     xterm -e "cd $(pwd)/dashboard && npm start" 2>/dev/null ||     (cd dashboard && npm start &)

sleep 3

# Start Desktop Agent
echo ""
echo "💻 Starting Desktop Agent..."
osascript -e 'tell app "Terminal" to do script "cd '$(pwd)'/desktop-agent && npm run dev"' 2>/dev/null ||     gnome-terminal -- bash -c "cd $(pwd)/desktop-agent && npm run dev; exec bash" 2>/dev/null ||     xterm -e "cd $(pwd)/desktop-agent && npm run dev" 2>/dev/null ||     (cd desktop-agent && npm run dev &)

echo ""
echo "✅ All services started!"
echo ""
echo "📍 Access points:"
echo "   Dashboard: http://localhost:3000"
echo "   API:       http://localhost:5000"
echo "   WebSocket: ws://localhost:5001"
echo ""
echo "🔑 Demo credentials:"
echo "   Email: admin@focusguard.demo"
echo "   Password: admin123"

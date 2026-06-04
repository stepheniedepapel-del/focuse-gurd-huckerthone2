import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

const WS_URL = process.env.REACT_APP_WS_URL || 'ws://localhost:5001';

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [connected, setConnected] = useState(false);
  const [liveUsers, setLiveUsers] = useState([]);
  const [violations, setViolations] = useState([]);
  const wsRef = useRef(null);

  useEffect(() => {
    if (!user?.token) return;

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('🔌 Dashboard WebSocket connected');
      setConnected(true);

      // Authenticate
      ws.send(JSON.stringify({
        type: 'auth',
        token: user.token
      }));

      // Subscribe to supervisor updates
      ws.send(JSON.stringify({
        type: 'supervisor_subscribe',
        orgId: user.orgId
      }));
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      handleMessage(data);
    };

    ws.onclose = () => {
      console.log('⚠️ WebSocket disconnected');
      setConnected(false);
      // Auto-reconnect after 5s
      setTimeout(() => {
        if (user?.token) {
          // Reconnect logic would go here
        }
      }, 5000);
    };

    ws.onerror = (err) => {
      console.error('WebSocket error:', err);
    };

    return () => {
      ws.close();
    };
  }, [user?.token]);

  const handleMessage = (data) => {
    switch (data.type) {
      case 'violation':
        setViolations(prev => [data, ...prev].slice(0, 100));
        break;
      case 'user_online':
        updateUserStatus(data.userId, 'green');
        break;
      case 'user_offline':
        updateUserStatus(data.userId, 'offline');
        break;
      case 'status_update':
        updateUserStatus(data.userId, data.status);
        break;
      default:
        break;
    }
  };

  const updateUserStatus = (userId, status) => {
    setLiveUsers(prev => {
      const exists = prev.find(u => u.id === userId);
      if (exists) {
        return prev.map(u => u.id === userId ? { ...u, currentStatus: status } : u);
      }
      return prev;
    });
  };

  return (
    <SocketContext.Provider value={{ connected, liveUsers, violations, ws: wsRef.current }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);

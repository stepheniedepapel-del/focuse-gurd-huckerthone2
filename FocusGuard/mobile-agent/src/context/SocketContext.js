import React, { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';
import WebSocketService from '../services/backgroundTask';

const SocketContext = createContext();

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [connected, setConnected] = useState(false);
  const [status, setStatus] = useState('offline');
  const [warning, setWarning] = useState(null);

  useEffect(() => {
    if (user?.token) {
      const ws = new WebSocketService();

      ws.connect(user.token, {
        onConnect: () => setConnected(true),
        onDisconnect: () => setConnected(false),
        onStatusUpdate: (data) => setStatus(data.status),
        onWarning: (data) => {
          setWarning(data);
          setTimeout(() => setWarning(null), 10000);
        }
      });

      return () => ws.disconnect();
    }
  }, [user]);

  return (
    <SocketContext.Provider value={{ connected, status, warning }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);

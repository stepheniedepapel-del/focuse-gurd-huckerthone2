import React from 'react';
import { Bell, Wifi, WifiOff } from 'lucide-react';
import { useSocket } from '../../context/SocketContext';

export default function Header() {
  const { connected, violations } = useSocket();
  const unreadCount = violations.filter(v => !v.acknowledged).length;

  return (
    <header className="h-16 bg-fg-card border-b border-fg-accent flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-white">Live Monitoring</h2>
        <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${
          connected ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
        }`}>
          {connected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
          {connected ? 'Real-time' : 'Disconnected'}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2 text-gray-400 hover:text-white transition-colors">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-fg-primary text-white text-xs rounded-full flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}

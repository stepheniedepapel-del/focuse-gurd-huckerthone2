import React from 'react';
import { Monitor, Smartphone } from 'lucide-react';

export default function UserCard({ user }) {
  const statusColors = {
    green: 'bg-green-500',
    red: 'bg-red-500',
    gray: 'bg-gray-500',
    offline: 'bg-gray-700'
  };

  const DeviceIcon = user.deviceType === 'desktop' ? Monitor : Smartphone;

  return (
    <div className="bg-fg-dark rounded-lg p-4 border border-fg-accent">
      <div className="flex items-center gap-3">
        <div className={`w-3 h-3 rounded-full ${statusColors[user.currentStatus]}`} />
        <DeviceIcon className="w-4 h-4 text-gray-400" />
        <span className="text-white font-medium">{user.name}</span>
      </div>
      <p className="text-sm text-gray-400 mt-2">{user.currentApp || 'Idle'}</p>
    </div>
  );
}

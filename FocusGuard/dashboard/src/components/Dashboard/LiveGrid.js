import React from 'react';
import { Monitor, Smartphone, Clock } from 'lucide-react';

export default function LiveGrid({ users }) {
  const getStatusConfig = (status) => {
    const configs = {
      green: {
        bg: 'bg-green-500/10',
        border: 'border-green-500/50',
        text: 'text-green-400',
        dot: 'bg-green-500',
        label: 'On Task',
        pulse: 'animate-pulse-green'
      },
      red: {
        bg: 'bg-red-500/10',
        border: 'border-red-500/50',
        text: 'text-red-400',
        dot: 'bg-red-500',
        label: 'Off Task!',
        pulse: 'animate-pulse-red'
      },
      gray: {
        bg: 'bg-gray-500/10',
        border: 'border-gray-500/50',
        text: 'text-gray-400',
        dot: 'bg-gray-500',
        label: 'Break',
        pulse: ''
      },
      offline: {
        bg: 'bg-gray-700/10',
        border: 'border-gray-600/50',
        text: 'text-gray-500',
        dot: 'bg-gray-600',
        label: 'Offline',
        pulse: ''
      }
    };
    return configs[status] || configs.offline;
  };

  return (
    <div className="bg-fg-card border border-fg-accent rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-white">Live Monitor</h3>
          <p className="text-sm text-gray-400">
            {users.filter(u => u.currentStatus !== 'offline').length} active users
          </p>
        </div>
        <div className="flex gap-2">
          <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">
            {users.filter(u => u.currentStatus === 'green').length} On Task
          </span>
          <span className="px-3 py-1 bg-red-500/20 text-red-400 text-xs rounded-full">
            {users.filter(u => u.currentStatus === 'red').length} Off Task
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {users.map(user => {
          const config = getStatusConfig(user.currentStatus);
          const DeviceIcon = user.deviceType === 'desktop' ? Monitor : Smartphone;

          return (
            <div
              key={user.id}
              className={`relative p-4 rounded-xl border-2 transition-all hover:scale-[1.02] ${config.bg} ${config.border} ${config.pulse}`}
            >
              {/* Status Dot */}
              <div className={`absolute top-3 right-3 w-3 h-3 rounded-full ${config.dot}`} />

              {/* User Info */}
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-fg-dark flex items-center justify-center text-lg font-bold text-white">
                  {user.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium truncate">{user.name}</p>
                  <p className="text-xs text-gray-400">{user.groupName}</p>
                </div>
              </div>

              {/* Device & Status */}
              <div className="flex items-center gap-2 mb-2">
                <DeviceIcon className="w-4 h-4 text-gray-400" />
                <span className={`text-xs font-medium ${config.text}`}>
                  {config.label}
                </span>
              </div>

              {/* Current Activity */}
              <div className="space-y-1">
                <p className="text-sm text-gray-300 truncate">
                  {user.currentApp || 'No activity'}
                </p>
                {user.currentUrl && (
                  <p className="text-xs text-gray-500 truncate">
                    {user.currentUrl}
                  </p>
                )}
              </div>

              {/* Last Seen */}
              <div className="flex items-center gap-1 mt-3 text-xs text-gray-500">
                <Clock className="w-3 h-3" />
                {user.lastSeen 
                  ? new Date(user.lastSeen).toLocaleTimeString() 
                  : 'Never'}
              </div>
            </div>
          );
        })}
      </div>

      {users.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No users connected</p>
          <p className="text-sm text-gray-600 mt-1">
            Install the FocusGuard agent on devices to see them here
          </p>
        </div>
      )}
    </div>
  );
}

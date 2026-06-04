import React from 'react';

export default function StatusLegend() {
  const statuses = [
    { color: 'bg-green-500', label: 'On Task', desc: 'User is on allowed app/site' },
    { color: 'bg-red-500', label: 'Off Task', desc: 'User is on blocked app/site' },
    { color: 'bg-gray-500', label: 'Break/Lunch', desc: 'Scheduled break time' },
    { color: 'bg-gray-700', label: 'Offline', desc: 'No recent activity' }
  ];

  return (
    <div className="bg-fg-card border border-fg-accent rounded-xl p-6">
      <h3 className="text-lg font-semibold text-white mb-4">Status Legend</h3>
      <div className="space-y-4">
        {statuses.map((status, idx) => (
          <div key={idx} className="flex items-start gap-3">
            <div className={`w-4 h-4 rounded-full ${status.color} mt-0.5 flex-shrink-0`} />
            <div>
              <p className="text-white font-medium text-sm">{status.label}</p>
              <p className="text-xs text-gray-400">{status.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-6 border-t border-fg-accent">
        <h4 className="text-sm font-medium text-white mb-2">Quick Actions</h4>
        <div className="space-y-2">
          <button className="w-full text-left px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-fg-accent/50 rounded-lg transition-all">
            📢 Send Broadcast Message
          </button>
          <button className="w-full text-left px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-fg-accent/50 rounded-lg transition-all">
            📊 Export Current View
          </button>
          <button className="w-full text-left px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-fg-accent/50 rounded-lg transition-all">
            ⚠️ View All Violations
          </button>
        </div>
      </div>
    </div>
  );
}

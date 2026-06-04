import React from 'react';

export default function GroupManager({ groups }) {
  return (
    <div className="bg-fg-card border border-fg-accent rounded-xl p-6">
      <h3 className="text-lg font-semibold text-white mb-4">Groups</h3>
      <div className="space-y-2">
        {groups.map(group => (
          <div key={group} className="flex items-center justify-between p-3 bg-fg-dark rounded-lg">
            <span className="text-white">{group}</span>
            <span className="text-sm text-gray-400">
              {groups.filter(g => g === group).length} users
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

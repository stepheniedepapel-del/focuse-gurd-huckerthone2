import React from 'react';
import { Monitor, Smartphone } from 'lucide-react';

export default function UserList({ users, onEdit, onDelete }) {
  const getStatusColor = (status) => {
    const colors = {
      green: 'bg-green-500',
      red: 'bg-red-500',
      gray: 'bg-gray-500',
      offline: 'bg-gray-700'
    };
    return colors[status] || colors.offline;
  };

  return (
    <div className="bg-fg-card border border-fg-accent rounded-xl overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-fg-accent">
            <th className="text-left px-6 py-4 text-sm font-medium text-gray-400">User</th>
            <th className="text-left px-6 py-4 text-sm font-medium text-gray-400">Status</th>
            <th className="text-left px-6 py-4 text-sm font-medium text-gray-400">Current App</th>
            <th className="text-right px-6 py-4 text-sm font-medium text-gray-400">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user.id} className="border-b border-fg-accent/50 hover:bg-fg-accent/20">
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-fg-primary/20 flex items-center justify-center text-fg-primary font-bold">
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-white font-medium">{user.name}</p>
                    <p className="text-xs text-gray-400">{user.groupName}</p>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${getStatusColor(user.currentStatus)}`} />
                  <span className="text-sm text-gray-300 capitalize">{user.currentStatus}</span>
                </div>
              </td>
              <td className="px-6 py-4">
                <p className="text-sm text-gray-300">{user.currentApp || '-'}</p>
              </td>
              <td className="px-6 py-4 text-right">
                <button onClick={() => onEdit(user)} className="text-gray-400 hover:text-blue-400 mr-3">Edit</button>
                <button onClick={() => onDelete(user.id)} className="text-gray-400 hover:text-red-400">Remove</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

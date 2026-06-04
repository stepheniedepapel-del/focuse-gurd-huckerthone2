import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Plus, Search, Filter, MoreVertical, Monitor, Smartphone } from 'lucide-react';
import axios from 'axios';
import UserForm from '../components/Users/UserForm';
import toast from 'react-hot-toast';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const fetchUsers = async (token) => {
  const response = await axios.get(`${API_URL}/api/users`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export default function UsersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterGroup, setFilterGroup] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const token = localStorage.getItem('focusguard_token');
  const queryClient = useQueryClient();

  const { data: users, isLoading } = useQuery('users', () => fetchUsers(token));

  const deleteMutation = useMutation(
    async (id) => {
      await axios.delete(`${API_URL}/api/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users');
        toast.success('User removed');
      }
    }
  );

  const filteredUsers = users?.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGroup = filterGroup === 'all' || user.groupName === filterGroup;
    return matchesSearch && matchesGroup;
  });

  const groups = [...new Set(users?.map(u => u.groupName) || [])];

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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Users</h2>
          <p className="text-gray-400">Manage students and workers</p>
        </div>
        <button
          onClick={() => {
            setEditingUser(null);
            setShowForm(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-fg-primary hover:bg-fg-primary/90 text-white rounded-lg transition-all"
        >
          <Plus className="w-4 h-4" />
          Add User
        </button>
      </div>

      {showForm && (
        <UserForm
          user={editingUser}
          onClose={() => setShowForm(false)}
          onSave={() => {
            setShowForm(false);
            queryClient.invalidateQueries('users');
          }}
        />
      )}

      {/* Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search users..."
            className="w-full pl-10 pr-4 py-2 bg-fg-card border border-fg-accent rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-fg-primary"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <select
            value={filterGroup}
            onChange={(e) => setFilterGroup(e.target.value)}
            className="pl-10 pr-8 py-2 bg-fg-card border border-fg-accent rounded-lg text-white focus:outline-none focus:border-fg-primary appearance-none"
          >
            <option value="all">All Groups</option>
            {groups.map(g => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-fg-card border border-fg-accent rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-fg-accent">
              <th className="text-left px-6 py-4 text-sm font-medium text-gray-400">User</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-gray-400">Group</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-gray-400">Device</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-gray-400">Status</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-gray-400">Current Activity</th>
              <th className="text-right px-6 py-4 text-sm font-medium text-gray-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers?.map(user => (
              <tr key={user.id} className="border-b border-fg-accent/50 hover:bg-fg-accent/20 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-fg-primary/20 flex items-center justify-center text-fg-primary font-bold text-sm">
                      {user.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-white font-medium">{user.name}</p>
                      <p className="text-sm text-gray-400">{user.email || 'No email'}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 bg-fg-accent/50 text-sm rounded text-gray-300">
                    {user.groupName}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-gray-400">
                    {user.deviceType === 'desktop' ? <Monitor className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
                    <span className="text-sm">{user.osType || 'Unknown'}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${getStatusColor(user.currentStatus)}`} />
                    <span className="text-sm text-gray-300 capitalize">{user.currentStatus}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <p className="text-sm text-gray-300 truncate max-w-xs">{user.currentApp || '-'}</p>
                  <p className="text-xs text-gray-500 truncate max-w-xs">{user.currentUrl || ''}</p>
                </td>
                <td className="px-6 py-4 text-right">
                  <button
                    onClick={() => {
                      setEditingUser(user);
                      setShowForm(true);
                    }}
                    className="text-gray-400 hover:text-blue-400 mr-3"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm('Remove this user?')) {
                        deleteMutation.mutate(user.id);
                      }
                    }}
                    className="text-gray-400 hover:text-red-400"
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

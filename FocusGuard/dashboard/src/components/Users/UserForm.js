import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export default function UserForm({ user, onClose, onSave }) {
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [groupName, setGroupName] = useState(user?.groupName || 'Default');
  const [deviceType, setDeviceType] = useState(user?.deviceType || 'desktop');
  const [osType, setOsType] = useState(user?.osType || 'windows');
  const token = localStorage.getItem('focusguard_token');
  const queryClient = useQueryClient();

  const saveMutation = useMutation(
    async (data) => {
      if (user?.id) {
        await axios.put(`${API_URL}/api/users/${user.id}`, data, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post(`${API_URL}/api/users`, data, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
    },
    {
      onSuccess: () => {
        toast.success(user ? 'User updated' : 'User created');
        onSave();
      },
      onError: (err) => {
        toast.error(err.response?.data?.error || 'Failed to save');
      }
    }
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Name is required');
      return;
    }
    saveMutation.mutate({ name, email, groupName, deviceType, osType });
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-fg-card border border-fg-accent rounded-2xl w-full max-w-md">
        <div className="p-6 border-b border-fg-accent flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">
            {user ? 'Edit User' : 'Add User'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 bg-fg-dark border border-fg-accent rounded-lg text-white focus:outline-none focus:border-fg-primary"
              placeholder="John Doe"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Email (optional)</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 bg-fg-dark border border-fg-accent rounded-lg text-white focus:outline-none focus:border-fg-primary"
              placeholder="john@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Group</label>
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="w-full px-4 py-2 bg-fg-dark border border-fg-accent rounded-lg text-white focus:outline-none focus:border-fg-primary"
              placeholder="Class A, Team 1, etc."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Device Type</label>
              <select
                value={deviceType}
                onChange={(e) => setDeviceType(e.target.value)}
                className="w-full px-4 py-2 bg-fg-dark border border-fg-accent rounded-lg text-white focus:outline-none focus:border-fg-primary"
              >
                <option value="desktop">Desktop</option>
                <option value="mobile">Mobile</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">OS</label>
              <select
                value={osType}
                onChange={(e) => setOsType(e.target.value)}
                className="w-full px-4 py-2 bg-fg-dark border border-fg-accent rounded-lg text-white focus:outline-none focus:border-fg-primary"
              >
                <option value="windows">Windows</option>
                <option value="macos">macOS</option>
                <option value="linux">Linux</option>
                <option value="android">Android</option>
                <option value="ios">iOS</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 text-gray-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saveMutation.isLoading}
              className="px-6 py-2 bg-fg-primary hover:bg-fg-primary/90 text-white rounded-lg transition-all disabled:opacity-50"
            >
              {saveMutation.isLoading ? 'Saving...' : 'Save User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

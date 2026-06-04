import React, { useState } from 'react';
import { AlertTriangle, Check, Clock, User } from 'lucide-react';
import { useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export default function ViolationLog({ violations }) {
  const [filter, setFilter] = useState('all');
  const token = localStorage.getItem('focusguard_token');
  const queryClient = useQueryClient();

  const ackMutation = useMutation(
    async (id) => {
      await axios.post(`${API_URL}/api/monitor/violations/${id}/ack`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('violations');
        toast.success('Violation acknowledged');
      }
    }
  );

  const filtered = violations?.filter(v => {
    if (filter === 'unacknowledged') return !v.acknowledged;
    if (filter === 'acknowledged') return v.acknowledged;
    return true;
  });

  return (
    <div className="bg-fg-card border border-fg-accent rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-fg-primary" />
          <h3 className="text-lg font-semibold text-white">Violation Log</h3>
        </div>
        <div className="flex gap-2">
          {['all', 'unacknowledged', 'acknowledged'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-lg text-sm transition-all ${
                filter === f 
                  ? 'bg-fg-primary text-white' 
                  : 'bg-fg-dark text-gray-400 border border-fg-accent'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {filtered?.map(violation => (
          <div 
            key={violation.id} 
            className={`p-4 rounded-lg border transition-all ${
              violation.acknowledged 
                ? 'bg-fg-dark/50 border-fg-accent/30 opacity-60' 
                : 'bg-fg-dark border-red-500/30'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="text-white font-medium">{violation.User?.name}</span>
                  <span className="text-xs text-gray-500">({violation.User?.groupName})</span>
                </div>

                <div className="flex items-center gap-4 text-sm">
                  <div>
                    <span className="text-gray-400">Detected: </span>
                    <span className="text-red-400 font-medium">{violation.detectedApp}</span>
                  </div>
                  {violation.blockName && (
                    <div>
                      <span className="text-gray-400">During: </span>
                      <span className="text-gray-300">{violation.blockName}</span>
                    </div>
                  )}
                </div>

                {violation.expectedApps?.length > 0 && (
                  <div className="mt-2 text-xs text-gray-500">
                    Expected: {violation.expectedApps.join(', ')}
                  </div>
                )}

                <div className="flex items-center gap-1 mt-3 text-xs text-gray-500">
                  <Clock className="w-3 h-3" />
                  {new Date(violation.timestamp).toLocaleString()}
                </div>
              </div>

              {!violation.acknowledged && (
                <button
                  onClick={() => ackMutation.mutate(violation.id)}
                  className="flex items-center gap-1 px-3 py-1.5 bg-green-500/20 text-green-400 rounded-lg text-sm hover:bg-green-500/30 transition-all"
                >
                  <Check className="w-3 h-3" />
                  Ack
                </button>
              )}

              {violation.acknowledged && (
                <span className="flex items-center gap-1 text-xs text-green-400">
                  <Check className="w-3 h-3" />
                  Acknowledged
                </span>
              )}
            </div>
          </div>
        ))}

        {(!filtered || filtered.length === 0) && (
          <div className="text-center py-8">
            <p className="text-gray-500">No violations found</p>
          </div>
        )}
      </div>
    </div>
  );
}

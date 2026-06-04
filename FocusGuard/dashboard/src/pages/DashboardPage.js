import React from 'react';
import { Users, AlertTriangle, Clock, Activity } from 'lucide-react';
import { useQuery } from 'react-query';
import axios from 'axios';
import LiveGrid from '../components/Dashboard/LiveGrid';
import StatusLegend from '../components/Dashboard/StatusLegend';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const fetchStats = async (token) => {
  const response = await axios.get(`${API_URL}/api/users/stats/online`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

const fetchLiveUsers = async (token) => {
  const response = await axios.get(`${API_URL}/api/monitor/live`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export default function DashboardPage() {
  const token = localStorage.getItem('focusguard_token');

  const { data: stats } = useQuery('stats', () => fetchStats(token), {
    refetchInterval: 10000
  });

  const { data: liveUsers } = useQuery('liveUsers', () => fetchLiveUsers(token), {
    refetchInterval: 5000
  });

  const statCards = [
    { 
      label: 'Total Users', 
      value: stats?.total || 0, 
      icon: Users, 
      color: 'text-blue-400',
      bg: 'bg-blue-400/10'
    },
    { 
      label: 'Online Now', 
      value: stats?.online || 0, 
      icon: Activity, 
      color: 'text-green-400',
      bg: 'bg-green-400/10'
    },
    { 
      label: 'Off-Task', 
      value: liveUsers?.filter(u => u.currentStatus === 'red').length || 0, 
      icon: AlertTriangle, 
      color: 'text-red-400',
      bg: 'bg-red-400/10'
    },
    { 
      label: 'On Break', 
      value: liveUsers?.filter(u => u.currentStatus === 'gray').length || 0, 
      icon: Clock, 
      color: 'text-yellow-400',
      bg: 'bg-yellow-400/10'
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="bg-fg-card border border-fg-accent rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">{card.label}</p>
                  <p className="text-2xl font-bold text-white mt-1">{card.value}</p>
                </div>
                <div className={`w-12 h-12 ${card.bg} rounded-lg flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 ${card.color}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Grid & Legend */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <LiveGrid users={liveUsers || []} />
        </div>
        <div className="lg:col-span-1">
          <StatusLegend />
        </div>
      </div>
    </div>
  );
}

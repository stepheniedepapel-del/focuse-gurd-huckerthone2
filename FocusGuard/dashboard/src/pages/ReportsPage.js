import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { Download, Calendar, Filter } from 'lucide-react';
import axios from 'axios';
import ViolationLog from '../components/Reports/ViolationLog';
import AnalyticsChart from '../components/Reports/AnalyticsChart';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const fetchViolations = async (token, params) => {
  const response = await axios.get(`${API_URL}/api/reports/violations`, {
    headers: { Authorization: `Bearer ${token}` },
    params
  });
  return response.data;
};

const fetchAnalytics = async (token, days) => {
  const response = await axios.get(`${API_URL}/api/reports/analytics`, {
    headers: { Authorization: `Bearer ${token}` },
    params: { days }
  });
  return response.data;
};

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState('7');
  const [groupFilter, setGroupFilter] = useState('all');
  const token = localStorage.getItem('focusguard_token');

  const { data: violations } = useQuery(
    ['violations', dateRange], 
    () => fetchViolations(token, { days: dateRange }),
    { refetchInterval: 30000 }
  );

  const { data: analytics } = useQuery(
    ['analytics', dateRange],
    () => fetchAnalytics(token, dateRange),
    { refetchInterval: 60000 }
  );

  const exportCSV = () => {
    window.open(`${API_URL}/api/reports/violations?format=csv&days=${dateRange}`, '_blank');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Reports</h2>
          <p className="text-gray-400">Violation logs and productivity analytics</p>
        </div>
        <button
          onClick={exportCSV}
          className="flex items-center gap-2 px-4 py-2 bg-fg-accent hover:bg-fg-accent/80 text-white rounded-lg transition-all"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="flex items-center gap-2 px-4 py-2 bg-fg-card border border-fg-accent rounded-lg">
          <Calendar className="w-4 h-4 text-gray-400" />
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="bg-transparent text-white focus:outline-none"
          >
            <option value="1">Last 24 hours</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 3 months</option>
          </select>
        </div>
      </div>

      {/* Analytics Chart */}
      <AnalyticsChart data={analytics} />

      {/* Violation Log */}
      <ViolationLog violations={violations} />
    </div>
  );
}

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Users } from 'lucide-react';

const COLORS = ['#e94560', '#4CAF50', '#2196F3', '#FF9800', '#9C27B0'];

export default function AnalyticsChart({ data }) {
  const userStats = data?.userStats || [];
  const hourlyActivity = data?.hourlyActivity || [];

  // Transform hourly data for chart
  const chartData = hourlyActivity.map(item => ({
    hour: new Date(item.hour).getHours() + ':00',
    activity: parseInt(item.count)
  }));

  // Top offenders data
  const topOffenders = [...userStats]
    .sort((a, b) => b.violationCount - a.violationCount)
    .slice(0, 5);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Violations by User */}
      <div className="bg-fg-card border border-fg-accent rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <Users className="w-5 h-5 text-fg-primary" />
          <h3 className="text-lg font-semibold text-white">Violations by User</h3>
        </div>

        {topOffenders.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={topOffenders}>
              <CartesianGrid strokeDasharray="3 3" stroke="#0f3460" />
              <XAxis 
                dataKey="name" 
                stroke="#666" 
                fontSize={12}
                tickFormatter={(value) => value.split(' ')[0]}
              />
              <YAxis stroke="#666" fontSize={12} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#16213e', 
                  border: '1px solid #0f3460',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Bar dataKey="violationCount" fill="#e94560" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-center py-8 text-gray-500">
            No violation data available
          </div>
        )}
      </div>

      {/* Hourly Activity */}
      <div className="bg-fg-card border border-fg-accent rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <TrendingUp className="w-5 h-5 text-fg-primary" />
          <h3 className="text-lg font-semibold text-white">Hourly Activity</h3>
        </div>

        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#0f3460" />
              <XAxis dataKey="hour" stroke="#666" fontSize={12} />
              <YAxis stroke="#666" fontSize={12} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#16213e', 
                  border: '1px solid #0f3460',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Bar dataKey="activity" fill="#4CAF50" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-center py-8 text-gray-500">
            No activity data available
          </div>
        )}
      </div>
    </div>
  );
}

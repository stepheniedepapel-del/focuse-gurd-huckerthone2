import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Plus, Edit2, Trash2, Clock } from 'lucide-react';
import axios from 'axios';
import ScheduleEditor from '../components/Schedule/ScheduleEditor';
import toast from 'react-hot-toast';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const fetchSchedules = async (token) => {
  const response = await axios.get(`${API_URL}/api/schedules`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export default function SchedulePage() {
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [showEditor, setShowEditor] = useState(false);
  const token = localStorage.getItem('focusguard_token');
  const queryClient = useQueryClient();

  const { data: schedules, isLoading } = useQuery('schedules', () => fetchSchedules(token));

  const deleteMutation = useMutation(
    async (id) => {
      await axios.delete(`${API_URL}/api/schedules/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('schedules');
        toast.success('Schedule deleted');
      }
    }
  );

  const daysMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Schedules</h2>
          <p className="text-gray-400">Manage time blocks and allowed applications</p>
        </div>
        <button
          onClick={() => {
            setEditingSchedule(null);
            setShowEditor(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-fg-primary hover:bg-fg-primary/90 text-white rounded-lg transition-all"
        >
          <Plus className="w-4 h-4" />
          New Schedule
        </button>
      </div>

      {showEditor && (
        <ScheduleEditor
          schedule={editingSchedule}
          onClose={() => setShowEditor(false)}
          onSave={() => {
            setShowEditor(false);
            queryClient.invalidateQueries('schedules');
          }}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {schedules?.map(schedule => (
          <div key={schedule.id} className="bg-fg-card border border-fg-accent rounded-xl overflow-hidden">
            <div className="p-6 border-b border-fg-accent">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-white">{schedule.name}</h3>
                  <p className="text-sm text-gray-400 mt-1">{schedule.description}</p>
                  <div className="flex gap-2 mt-3">
                    {schedule.daysOfWeek?.map(day => (
                      <span key={day} className="px-2 py-1 bg-fg-accent/50 text-xs rounded text-gray-300">
                        {daysMap[day]}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setEditingSchedule(schedule);
                      setShowEditor(true);
                    }}
                    className="p-2 text-gray-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-all"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteMutation.mutate(schedule.id)}
                    className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="p-4 space-y-2">
              {schedule.Blocks?.map((block, idx) => (
                <div 
                  key={block.id} 
                  className="flex items-center gap-4 p-3 bg-fg-dark rounded-lg border-l-4"
                  style={{ borderLeftColor: block.color }}
                >
                  <Clock className="w-4 h-4 text-gray-400" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-white">{block.blockName}</span>
                      {block.isBreak && (
                        <span className="px-2 py-0.5 bg-yellow-500/20 text-yellow-400 text-xs rounded">Break</span>
                      )}
                      {block.isLunch && (
                        <span className="px-2 py-0.5 bg-orange-500/20 text-orange-400 text-xs rounded">Lunch</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-400">
                      {block.startTime} - {block.endTime}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">
                      {block.allowedApps?.length || 0} apps allowed
                    </p>
                    <p className="text-xs text-gray-500">
                      {block.blockedApps?.length || 0} blocked
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

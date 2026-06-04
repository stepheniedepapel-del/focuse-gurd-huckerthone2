import React, { useState } from 'react';
import { X, Plus, Clock, Trash2 } from 'lucide-react';
import { useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const DAYS = [
  { id: 1, label: 'Mon' },
  { id: 2, label: 'Tue' },
  { id: 3, label: 'Wed' },
  { id: 4, label: 'Thu' },
  { id: 5, label: 'Fri' },
  { id: 6, label: 'Sat' },
  { id: 7, label: 'Sun' }
];

const DEFAULT_BLOCK = {
  blockName: '',
  startTime: '09:00',
  endTime: '10:00',
  allowedApps: [],
  allowedUrls: [],
  blockedApps: [],
  blockedUrls: [],
  isBreak: false,
  isLunch: false,
  color: '#4CAF50'
};

export default function ScheduleEditor({ schedule, onClose, onSave }) {
  const [name, setName] = useState(schedule?.name || '');
  const [description, setDescription] = useState(schedule?.description || '');
  const [selectedDays, setSelectedDays] = useState(schedule?.daysOfWeek || [1, 2, 3, 4, 5]);
  const [blocks, setBlocks] = useState(schedule?.Blocks || []);
  const token = localStorage.getItem('focusguard_token');
  const queryClient = useQueryClient();

  const saveMutation = useMutation(
    async (data) => {
      if (schedule?.id) {
        await axios.put(`${API_URL}/api/schedules/${schedule.id}`, data, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post(`${API_URL}/api/schedules`, data, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
    },
    {
      onSuccess: () => {
        toast.success(schedule ? 'Schedule updated' : 'Schedule created');
        onSave();
      },
      onError: (err) => {
        toast.error(err.response?.data?.error || 'Failed to save');
      }
    }
  );

  const toggleDay = (dayId) => {
    setSelectedDays(prev => 
      prev.includes(dayId) 
        ? prev.filter(d => d !== dayId)
        : [...prev, dayId].sort()
    );
  };

  const addBlock = () => {
    setBlocks([...blocks, { ...DEFAULT_BLOCK, id: `temp-${Date.now()}` }]);
  };

  const updateBlock = (index, field, value) => {
    const updated = [...blocks];
    updated[index] = { ...updated[index], [field]: value };
    setBlocks(updated);
  };

  const removeBlock = (index) => {
    setBlocks(blocks.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    if (!name.trim()) {
      toast.error('Schedule name is required');
      return;
    }
    if (blocks.length === 0) {
      toast.error('Add at least one time block');
      return;
    }

    saveMutation.mutate({
      name,
      description,
      daysOfWeek: selectedDays,
      blocks: blocks.map(b => ({
        blockName: b.blockName,
        startTime: b.startTime,
        endTime: b.endTime,
        allowedApps: b.allowedApps,
        allowedUrls: b.allowedUrls,
        blockedApps: b.blockedApps,
        blockedUrls: b.blockedUrls,
        isBreak: b.isBreak,
        isLunch: b.isLunch,
        color: b.color
      }))
    });
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-fg-card border border-fg-accent rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-fg-card border-b border-fg-accent p-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">
            {schedule ? 'Edit Schedule' : 'New Schedule'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Schedule Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 bg-fg-dark border border-fg-accent rounded-lg text-white focus:outline-none focus:border-fg-primary"
                placeholder="e.g., Standard School Day"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2 bg-fg-dark border border-fg-accent rounded-lg text-white focus:outline-none focus:border-fg-primary"
                rows="2"
                placeholder="Optional description..."
              />
            </div>
          </div>

          {/* Days Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">Active Days</label>
            <div className="flex gap-2">
              {DAYS.map(day => (
                <button
                  key={day.id}
                  onClick={() => toggleDay(day.id)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    selectedDays.includes(day.id)
                      ? 'bg-fg-primary text-white'
                      : 'bg-fg-dark text-gray-400 border border-fg-accent hover:border-fg-primary'
                  }`}
                >
                  {day.label}
                </button>
              ))}
            </div>
          </div>

          {/* Time Blocks */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <label className="block text-sm font-medium text-gray-300">Time Blocks</label>
              <button
                onClick={addBlock}
                className="flex items-center gap-2 px-3 py-1.5 bg-fg-primary/20 text-fg-primary rounded-lg text-sm hover:bg-fg-primary/30 transition-all"
              >
                <Plus className="w-4 h-4" />
                Add Block
              </button>
            </div>

            <div className="space-y-4">
              {blocks.map((block, index) => (
                <div key={block.id || index} className="bg-fg-dark border border-fg-accent rounded-xl p-4">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4">
                      <input
                        type="text"
                        value={block.blockName}
                        onChange={(e) => updateBlock(index, 'blockName', e.target.value)}
                        placeholder="Block name"
                        className="px-3 py-2 bg-fg-card border border-fg-accent rounded-lg text-white text-sm focus:outline-none focus:border-fg-primary"
                      />
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <input
                          type="time"
                          value={block.startTime}
                          onChange={(e) => updateBlock(index, 'startTime', e.target.value)}
                          className="px-3 py-2 bg-fg-card border border-fg-accent rounded-lg text-white text-sm"
                        />
                        <span className="text-gray-400">-</span>
                        <input
                          type="time"
                          value={block.endTime}
                          onChange={(e) => updateBlock(index, 'endTime', e.target.value)}
                          className="px-3 py-2 bg-fg-card border border-fg-accent rounded-lg text-white text-sm"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => updateBlock(index, 'isBreak', !block.isBreak)}
                          className={`px-3 py-2 rounded-lg text-sm transition-all ${
                            block.isBreak ? 'bg-yellow-500/20 text-yellow-400' : 'bg-fg-card text-gray-400 border border-fg-accent'
                          }`}
                        >
                          ☕ Break
                        </button>
                        <button
                          onClick={() => updateBlock(index, 'isLunch', !block.isLunch)}
                          className={`px-3 py-2 rounded-lg text-sm transition-all ${
                            block.isLunch ? 'bg-orange-500/20 text-orange-400' : 'bg-fg-card text-gray-400 border border-fg-accent'
                          }`}
                        >
                          🍽️ Lunch
                        </button>
                      </div>
                      <input
                        type="color"
                        value={block.color}
                        onChange={(e) => updateBlock(index, 'color', e.target.value)}
                        className="w-full h-10 rounded-lg cursor-pointer"
                      />
                    </div>
                    <button
                      onClick={() => removeBlock(index)}
                      className="ml-4 p-2 text-gray-400 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Apps & URLs */}
                  {!block.isBreak && !block.isLunch && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs text-gray-400 mb-1 block">Allowed Apps (comma separated)</label>
                        <input
                          type="text"
                          value={block.allowedApps?.join(', ') || ''}
                          onChange={(e) => updateBlock(index, 'allowedApps', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                          placeholder="VS Code, Chrome, Terminal..."
                          className="w-full px-3 py-2 bg-fg-card border border-fg-accent rounded-lg text-white text-sm focus:outline-none focus:border-fg-primary"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-400 mb-1 block">Blocked Apps (comma separated)</label>
                        <input
                          type="text"
                          value={block.blockedApps?.join(', ') || ''}
                          onChange={(e) => updateBlock(index, 'blockedApps', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                          placeholder="TikTok, YouTube, Games..."
                          className="w-full px-3 py-2 bg-fg-card border border-fg-accent rounded-lg text-white text-sm focus:outline-none focus:border-fg-primary"
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-fg-card border-t border-fg-accent p-6 flex justify-end gap-4">
          <button
            onClick={onClose}
            className="px-6 py-2 text-gray-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saveMutation.isLoading}
            className="px-6 py-2 bg-fg-primary hover:bg-fg-primary/90 text-white rounded-lg transition-all disabled:opacity-50"
          >
            {saveMutation.isLoading ? 'Saving...' : 'Save Schedule'}
          </button>
        </div>
      </div>
    </div>
  );
}

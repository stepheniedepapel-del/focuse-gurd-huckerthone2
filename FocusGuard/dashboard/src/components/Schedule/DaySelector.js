import React from 'react';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function DaySelector({ selected, onChange }) {
  return (
    <div className="flex gap-2">
      {DAYS.map((day, index) => (
        <button
          key={day}
          onClick={() => {
            const dayId = index + 1;
            onChange(
              selected.includes(dayId)
                ? selected.filter(d => d !== dayId)
                : [...selected, dayId].sort()
            );
          }}
          className={`px-4 py-2 rounded-lg font-medium transition-all ${
            selected.includes(index + 1)
              ? 'bg-fg-primary text-white'
              : 'bg-fg-dark text-gray-400 border border-fg-accent'
          }`}
        >
          {day}
        </button>
      ))}
    </div>
  );
}

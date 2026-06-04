import React from 'react';
import { Clock } from 'lucide-react';

export default function TimeBlock({ block }) {
  return (
    <div 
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
    </div>
  );
}

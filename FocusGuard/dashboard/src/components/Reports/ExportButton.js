import React from 'react';
import { Download } from 'lucide-react';

export default function ExportButton({ onExport, format = 'csv' }) {
  return (
    <button
      onClick={onExport}
      className="flex items-center gap-2 px-4 py-2 bg-fg-accent hover:bg-fg-accent/80 text-white rounded-lg transition-all"
    >
      <Download className="w-4 h-4" />
      Export {format.toUpperCase()}
    </button>
  );
}

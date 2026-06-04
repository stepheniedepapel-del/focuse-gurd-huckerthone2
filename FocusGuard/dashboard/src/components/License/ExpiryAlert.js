import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ExpiryAlert() {
  const { user } = useAuth();

  const daysRemaining = user?.licenseExpiresAt 
    ? Math.ceil((new Date(user.licenseExpiresAt) - new Date()) / (1000 * 60 * 60 * 24))
    : 0;

  if (daysRemaining > 14) return null;

  return (
    <div className={`p-4 rounded-xl border flex items-center gap-3 ${
      daysRemaining <= 7 
        ? 'bg-red-500/10 border-red-500/50' 
        : 'bg-yellow-500/10 border-yellow-500/50'
    }`}>
      <AlertTriangle className={`w-5 h-5 ${daysRemaining <= 7 ? 'text-red-400' : 'text-yellow-400'}`} />
      <div>
        <p className={`font-medium ${daysRemaining <= 7 ? 'text-red-400' : 'text-yellow-400'}`}>
          License Expiring Soon
        </p>
        <p className="text-sm text-gray-400">
          Your license expires in {daysRemaining} days. Please renew to avoid service interruption.
        </p>
      </div>
    </div>
  );
}

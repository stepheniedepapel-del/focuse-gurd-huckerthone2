import React from 'react';
import { Key, Calendar, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function LicenseManager() {
  const { user } = useAuth();

  const daysRemaining = user?.licenseExpiresAt 
    ? Math.ceil((new Date(user.licenseExpiresAt) - new Date()) / (1000 * 60 * 60 * 24))
    : 0;

  const isExpiringSoon = daysRemaining < 30;

  return (
    <div className="bg-fg-card border border-fg-accent rounded-xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <Key className="w-5 h-5 text-fg-primary" />
        <h3 className="text-lg font-semibold text-white">License Information</h3>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 bg-fg-dark rounded-lg">
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-white font-medium">Expiration Date</p>
              <p className="text-sm text-gray-400">
                {user?.licenseExpiresAt 
                  ? new Date(user.licenseExpiresAt).toLocaleDateString() 
                  : 'N/A'}
              </p>
            </div>
          </div>
          {isExpiringSoon && (
            <div className="flex items-center gap-2 text-yellow-400">
              <AlertTriangle className="w-5 h-5" />
              <span className="text-sm font-medium">{daysRemaining} days left</span>
            </div>
          )}
        </div>

        <div className="p-4 bg-fg-dark rounded-lg">
          <p className="text-sm text-gray-400 mb-2">License Status</p>
          <div className="w-full bg-fg-accent rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all ${
                isExpiringSoon ? 'bg-yellow-500' : 'bg-green-500'
              }`}
              style={{ width: `${Math.min(100, (daysRemaining / 365) * 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

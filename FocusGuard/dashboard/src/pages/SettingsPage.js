import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, Key, Clock, Bell, Save } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { user } = useAuth();
  const [settings, setSettings] = useState({
    alertSound: true,
    autoRefresh: true,
    refreshInterval: 30,
    emailNotifications: true,
    violationThreshold: 3
  });

  const handleSave = () => {
    // Save settings to backend
    toast.success('Settings saved');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Settings</h2>
        <p className="text-gray-400">Configure your dashboard preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General Settings */}
        <div className="bg-fg-card border border-fg-accent rounded-xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="w-5 h-5 text-fg-primary" />
            <h3 className="text-lg font-semibold text-white">General</h3>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Alert Sounds</p>
                <p className="text-sm text-gray-400">Play sound on new violations</p>
              </div>
              <button
                onClick={() => setSettings(s => ({ ...s, alertSound: !s.alertSound }))}
                className={`w-12 h-6 rounded-full transition-all ${settings.alertSound ? 'bg-fg-primary' : 'bg-gray-600'}`}
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-all ${settings.alertSound ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Auto Refresh</p>
                <p className="text-sm text-gray-400">Automatically update dashboard</p>
              </div>
              <button
                onClick={() => setSettings(s => ({ ...s, autoRefresh: !s.autoRefresh }))}
                className={`w-12 h-6 rounded-full transition-all ${settings.autoRefresh ? 'bg-fg-primary' : 'bg-gray-600'}`}
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-all ${settings.autoRefresh ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </button>
            </div>

            <div>
              <p className="text-white font-medium mb-2">Refresh Interval (seconds)</p>
              <input
                type="range"
                min="5"
                max="300"
                value={settings.refreshInterval}
                onChange={(e) => setSettings(s => ({ ...s, refreshInterval: parseInt(e.target.value) }))}
                className="w-full"
              />
              <p className="text-sm text-gray-400 mt-1">{settings.refreshInterval}s</p>
            </div>
          </div>
        </div>

        {/* License Info */}
        <div className="bg-fg-card border border-fg-accent rounded-xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <Key className="w-5 h-5 text-fg-primary" />
            <h3 className="text-lg font-semibold text-white">License</h3>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-400">Organization</p>
              <p className="text-white font-medium">{user?.orgName}</p>
            </div>
            <div>
              <p className="text-sm text-gray-400">License Expires</p>
              <p className="text-white font-medium">
                {user?.licenseExpiresAt ? new Date(user.licenseExpiresAt).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-400">Days Remaining</p>
              <p className="text-white font-medium">
                {user?.licenseExpiresAt 
                  ? Math.ceil((new Date(user.licenseExpiresAt) - new Date()) / (1000 * 60 * 60 * 24))
                  : 0} days
              </p>
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="bg-fg-card border border-fg-accent rounded-xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <Bell className="w-5 h-5 text-fg-primary" />
            <h3 className="text-lg font-semibold text-white">Notifications</h3>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Email Alerts</p>
                <p className="text-sm text-gray-400">Send email on critical violations</p>
              </div>
              <button
                onClick={() => setSettings(s => ({ ...s, emailNotifications: !s.emailNotifications }))}
                className={`w-12 h-6 rounded-full transition-all ${settings.emailNotifications ? 'bg-fg-primary' : 'bg-gray-600'}`}
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-all ${settings.emailNotifications ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </button>
            </div>

            <div>
              <p className="text-white font-medium mb-2">Violation Threshold</p>
              <p className="text-sm text-gray-400 mb-2">Alert after N violations per session</p>
              <input
                type="number"
                min="1"
                max="10"
                value={settings.violationThreshold}
                onChange={(e) => setSettings(s => ({ ...s, violationThreshold: parseInt(e.target.value) }))}
                className="w-20 px-3 py-2 bg-fg-dark border border-fg-accent rounded-lg text-white"
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="lg:col-span-2">
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-3 bg-fg-primary hover:bg-fg-primary/90 text-white font-semibold rounded-lg transition-all"
          >
            <Save className="w-4 h-4" />
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}

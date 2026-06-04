import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

export async function requestAllPermissions() {
  const permissions = {};

  // Notification permissions
  const { status: notifStatus } = await Notifications.requestPermissionsAsync();
  permissions.notifications = notifStatus === 'granted';

  // Android specific
  if (Platform.OS === 'android') {
    // Usage stats permission (for app monitoring)
    // This requires user to manually enable in settings
    permissions.usageStats = false; // Will be checked separately
  }

  // iOS specific
  if (Platform.OS === 'ios') {
    // Screen Time permission
    permissions.screenTime = false; // Requires special entitlement
  }

  return permissions;
}

export function openUsageStatsSettings() {
  // Open Android settings for usage stats
  if (Platform.OS === 'android') {
    // Intent to open usage access settings
    // This requires a native module
  }
}

import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const HEARTBEAT_TASK = 'focusguard-heartbeat';

class WebSocketService {
  constructor() {
    this.ws = null;
    this.listeners = {};
    this.reconnectInterval = 5000;
  }

  connect(token, callbacks = {}) {
    // For mobile, we might use REST polling instead of WebSocket
    // or use a lightweight WebSocket connection

    this.callbacks = callbacks;

    // Start heartbeat background task
    this.registerBackgroundTask(token);

    // Also set up foreground polling
    this.startForegroundPolling(token);
  }

  async registerBackgroundTask(token) {
    try {
      await BackgroundFetch.registerTaskAsync(HEARTBEAT_TASK, {
        minimumInterval: 60, // 1 minute
        stopOnTerminate: false,
        startOnBoot: true,
      });
    } catch (err) {
      console.error('Background task registration failed:', err);
    }
  }

  startForegroundPolling(token) {
    // Poll every 30 seconds when app is open
    this.pollInterval = setInterval(async () => {
      try {
        // Send heartbeat via REST
        // This is a simplified version
        const response = await fetch('http://localhost:5000/api/monitor/heartbeat', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            timestamp: new Date().toISOString(),
            deviceType: 'mobile',
            osType: Platform.OS
          })
        });

        const data = await response.json();

        if (this.callbacks.onStatusUpdate) {
          this.callbacks.onStatusUpdate(data);
        }

        if (data.warning && this.callbacks.onWarning) {
          this.showLocalNotification(data.warning);
          this.callbacks.onWarning(data.warning);
        }
      } catch (err) {
        if (this.callbacks.onDisconnect) {
          this.callbacks.onDisconnect();
        }
      }
    }, 30000);
  }

  async showLocalNotification(message) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '⚠️ FocusGuard Warning',
        body: message,
        sound: true,
        priority: Notifications.AndroidImportance.HIGH,
      },
      trigger: null, // Immediate
    });
  }

  disconnect() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
    }
    if (this.ws) {
      this.ws.close();
    }
  }

  on(event, callback) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(callback);
  }

  emit(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(cb => cb(data));
    }
  }
}

// Define background task
TaskManager.defineTask(HEARTBEAT_TASK, async ({ data, error }) => {
  if (error) {
    console.error('Background task error:', error);
    return BackgroundFetch.BackgroundFetchResult.FAILED;
  }

  try {
    // Send heartbeat in background
    // This requires stored token
    return BackgroundFetch.BackgroundFetchResult.SUCCESS;
  } catch (err) {
    return BackgroundFetch.BackgroundFetchResult.FAILED;
  }
});

export default WebSocketService;

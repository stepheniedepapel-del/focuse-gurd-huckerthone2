const { Notification, dialog } = require('electron');

class WarningService {
  constructor() {
    this.lastWarning = null;
    this.warningCooldown = 60000; // 1 minute between warnings
  }

  showWarning(message) {
    const now = Date.now();

    // Prevent spam
    if (this.lastWarning && (now - this.lastWarning) < this.warningCooldown) {
      return;
    }

    this.lastWarning = now;

    // System notification
    const notification = new Notification({
      title: '⚠️ FocusGuard Warning',
      body: message,
      urgency: 'critical',
      timeoutType: 'never'
    });

    notification.show();

    // Also show dialog for stronger alert
    setTimeout(() => {
      dialog.showMessageBox({
        type: 'warning',
        title: 'FocusGuard Alert',
        message: 'You are off-task!',
        detail: message,
        buttons: ['I Understand', 'Dismiss'],
        defaultId: 0
      });
    }, 500);
  }

  showBreakNotification(message) {
    const notification = new Notification({
      title: '☕ Break Time',
      body: message,
      timeoutType: 'default'
    });

    notification.show();
  }
}

module.exports = WarningService;

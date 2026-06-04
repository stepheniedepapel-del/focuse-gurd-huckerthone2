const { exec } = require('child_process');
const util = require('util');
const os = require('os');
const si = require('systeminformation');

const execAsync = util.promisify(exec);

class MonitorService {
  constructor() {
    this.platform = os.platform();
  }

  async getActiveWindow() {
    try {
      switch (this.platform) {
        case 'win32':
          return await this.getActiveWindowWindows();
        case 'darwin':
          return await this.getActiveWindowMacOS();
        case 'linux':
          return await this.getActiveWindowLinux();
        default:
          return 'Unknown Platform';
      }
    } catch (err) {
      console.error('Error getting active window:', err);
      return 'Error';
    }
  }

  async getActiveWindowWindows() {
    // Using PowerShell to get foreground window title
    const psScript = `
      Add-Type @"
      using System;
      using System.Runtime.InteropServices;
      public class WinAPI {
        [DllImport("user32.dll")]
        public static extern IntPtr GetForegroundWindow();
        [DllImport("user32.dll")]
        public static extern int GetWindowText(IntPtr hWnd, System.Text.StringBuilder text, int count);
      }
"@
      $hwnd = [WinAPI]::GetForegroundWindow()
      $title = New-Object System.Text.StringBuilder 256
      [WinAPI]::GetWindowText($hwnd, $title, 256)
      $title.ToString()
    `;

    const { stdout } = await execAsync(`powershell -command "${psScript}"`, { timeout: 5000 });
    return stdout.trim() || 'Unknown';
  }

  async getActiveWindowMacOS() {
    const script = `osascript -e 'tell application "System Events" to get name of first application process whose frontmost is true'`;
    const { stdout } = await execAsync(script, { timeout: 5000 });
    return stdout.trim() || 'Unknown';
  }

  async getActiveWindowLinux() {
    // Try xdotool first, then fallback to wmctrl
    try {
      const { stdout } = await execAsync('xdotool getactivewindow getwindowname', { timeout: 5000 });
      return stdout.trim() || 'Unknown';
    } catch {
      try {
        const { stdout } = await execAsync('wmctrl -l | grep "$(xprop -root | grep _NET_ACTIVE_WINDOW | head -1 | awk '{print $5}' | sed 's/,//g' | sed 's/0x/0x0/)"', { timeout: 5000 });
        return stdout.trim() || 'Unknown';
      } catch {
        return 'Unknown';
      }
    }
  }

  async getActiveBrowserUrl() {
    try {
      switch (this.platform) {
        case 'win32':
          return await this.getBrowserUrlWindows();
        case 'darwin':
          return await this.getBrowserUrlMacOS();
        case 'linux':
          return await this.getBrowserUrlLinux();
        default:
          return null;
      }
    } catch (err) {
      return null;
    }
  }

  async getBrowserUrlWindows() {
    // This requires browser extensions or accessibility APIs
    // For MVP, we'll detect browser by window title
    const windowTitle = await this.getActiveWindowWindows();

    if (windowTitle.includes('Chrome') || windowTitle.includes('Edge') || windowTitle.includes('Firefox')) {
      // Try to get URL from browser extension or accessibility
      // For now, return the window title as hint
      return windowTitle;
    }
    return null;
  }

  async getBrowserUrlMacOS() {
    const windowTitle = await this.getActiveWindowMacOS();
    if (['Google Chrome', 'Safari', 'Firefox'].includes(windowTitle)) {
      try {
        const script = `osascript -e 'tell application "${windowTitle}" to get URL of active tab of front window'`;
        const { stdout } = await execAsync(script, { timeout: 5000 });
        return stdout.trim();
      } catch {
        return null;
      }
    }
    return null;
  }

  async getBrowserUrlLinux() {
    // Similar to Windows - requires extension or DBus
    const windowTitle = await this.getActiveWindowLinux();
    if (windowTitle.toLowerCase().includes('chrome') || 
        windowTitle.toLowerCase().includes('firefox')) {
      return windowTitle;
    }
    return null;
  }

  async getSystemInfo() {
    return {
      platform: this.platform,
      hostname: os.hostname(),
      uptime: os.uptime(),
      memory: await si.mem(),
      cpu: await si.currentLoad()
    };
  }
}

module.exports = MonitorService;

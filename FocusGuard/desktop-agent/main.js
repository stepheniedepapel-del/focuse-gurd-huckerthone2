const { app, BrowserWindow, Tray, Menu, ipcMain, dialog, Notification } = require('electron');
const path = require('path');
const os = require('os');
const MonitorService = require('./src/monitor');
const ApiService = require('./src/api');
const SchedulerService = require('./src/scheduler');
const WarningService = require('./src/warning');

let mainWindow = null;
let tray = null;
let monitorService = null;
let apiService = null;
let schedulerService = null;
let warningService = null;

// Prevent multiple instances
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  console.log('Another instance is already running');
  app.quit();
  return;
}

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    show: false, // Start hidden (tray only)
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, 'assets', 'icon.png'),
    title: 'FocusGuard Agent'
  });

  // Load simple status UI
  mainWindow.loadURL(`data:text/html,${encodeURIComponent(getStatusHTML())}`);

  mainWindow.on('close', (event) => {
    if (!app.isQuiting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createTray() {
  tray = new Tray(path.join(__dirname, 'assets', 'icon.png'));

  const contextMenu = Menu.buildFromTemplate([
    { label: 'Show Status', click: () => {
      if (mainWindow) {
        mainWindow.show();
        mainWindow.focus();
      }
    }},
    { label: 'Settings', click: openSettings },
    { type: 'separator' },
    { label: 'Current Status', enabled: false },
    { label: '🟢 On Task', id: 'status', enabled: false },
    { type: 'separator' },
    { label: 'Quit', click: () => {
      app.isQuiting = true;
      app.quit();
    }}
  ]);

  tray.setToolTip('FocusGuard Agent - Monitoring Active');
  tray.setContextMenu(contextMenu);

  tray.on('click', () => {
    if (mainWindow) {
      mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show();
    }
  });

  return contextMenu;
}

async function initializeServices() {
  // Get or create machine ID
  const machineId = await getMachineId();

  // Initialize API service
  apiService = new ApiService({
    baseURL: 'http://localhost:5000',
    machineId
  });

  // Initialize monitor
  monitorService = new MonitorService();

  // Initialize scheduler
  schedulerService = new SchedulerService();

  // Initialize warning service
  warningService = new WarningService();

  // Connect to WebSocket
  await apiService.connect();

  // Start monitoring loop
  startMonitoring();
}

async function startMonitoring() {
  const HEARTBEAT_INTERVAL = 30000; // 30 seconds

  setInterval(async () => {
    try {
      const activeWindow = await monitorService.getActiveWindow();
      const activeUrl = await monitorService.getActiveBrowserUrl();
      const deviceType = 'desktop';
      const osType = os.platform();

      // Send heartbeat
      const response = await apiService.sendHeartbeat({
        activeWindow,
        activeUrl,
        deviceType,
        osType,
        timestamp: new Date().toISOString()
      });

      // Update tray status
      updateTrayStatus(response.status);

      // Handle warnings from server
      if (response.warning) {
        warningService.showWarning(response.warning);
      }

      // Update window if visible
      if (mainWindow && mainWindow.isVisible()) {
        mainWindow.webContents.send('status-update', {
          status: response.status,
          activeWindow,
          activeUrl,
          blockName: response.blockName,
          isBreak: response.isBreak
        });
      }

    } catch (err) {
      console.error('Monitoring error:', err);
      updateTrayStatus('offline');
    }
  }, HEARTBEAT_INTERVAL);
}

function updateTrayStatus(status) {
  if (!tray) return;

  const statusMap = {
    'green': { icon: '🟢', text: 'On Task' },
    'red': { icon: '🔴', text: 'Off Task!' },
    'gray': { icon: '⚪', text: 'Break/Lunch' },
    'offline': { icon: '⚫', text: 'Offline' }
  };

  const s = statusMap[status] || statusMap['offline'];
  tray.setToolTip(`FocusGuard - ${s.text}`);
}

async function getMachineId() {
  const { machineId } = require('node-machine-id');
  try {
    return await machineId();
  } catch {
    return os.hostname() + '-' + os.platform();
  }
}

function openSettings() {
  // Open settings dialog
  dialog.showMessageBox(mainWindow, {
    type: 'info',
    title: 'FocusGuard Settings',
    message: 'Settings panel will be implemented here',
    buttons: ['OK']
  });
}

function getStatusHTML() {
  return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: -apple-system, sans-serif; margin: 0; padding: 20px; background: #1a1a2e; color: #eee; }
    .header { text-align: center; margin-bottom: 30px; }
    .status-card { background: #16213e; border-radius: 12px; padding: 20px; margin-bottom: 15px; }
    .status-indicator { width: 20px; height: 20px; border-radius: 50%; display: inline-block; margin-right: 10px; }
    .green { background: #4CAF50; box-shadow: 0 0 10px #4CAF50; }
    .red { background: #f44336; box-shadow: 0 0 10px #f44336; }
    .gray { background: #9e9e9e; }
    .offline { background: #555; }
    .app-name { font-size: 18px; font-weight: bold; }
    .url { color: #aaa; font-size: 14px; word-break: break-all; }
    .block-info { margin-top: 10px; padding: 10px; background: #0f3460; border-radius: 8px; }
    .warning { background: #f44336; color: white; padding: 15px; border-radius: 8px; margin-top: 15px; display: none; }
    .warning.show { display: block; animation: pulse 1s infinite; }
    @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.7; } }
  </style>
</head>
<body>
  <div class="header">
    <h1>🛡️ FocusGuard Agent</h1>
    <p>Monitoring your productivity</p>
  </div>

  <div class="status-card">
    <div>
      <span class="status-indicator green" id="status-dot"></span>
      <span class="app-name" id="app-name">Waiting for data...</span>
    </div>
    <div class="url" id="url"></div>
    <div class="block-info" id="block-info">
      <strong>Current Block:</strong> <span id="block-name">-</span><br>
      <strong>Status:</strong> <span id="status-text">Connecting...</span>
    </div>
  </div>

  <div class="warning" id="warning">
    ⚠️ <strong>OFF-TASK DETECTED!</strong><br>
    <span id="warning-message"></span>
  </div>

  <script>
    const { ipcRenderer } = require('electron');

    ipcRenderer.on('status-update', (event, data) => {
      document.getElementById('app-name').textContent = data.activeWindow || 'Unknown';
      document.getElementById('url').textContent = data.activeUrl || '';
      document.getElementById('block-name').textContent = data.blockName || 'No active schedule';

      const dot = document.getElementById('status-dot');
      const statusText = document.getElementById('status-text');

      dot.className = 'status-indicator ' + data.status;

      const statusMap = {
        'green': '✅ On Task',
        'red': '❌ Off Task!',
        'gray': '☕ Break Time',
        'offline': '⚫ Offline'
      };
      statusText.textContent = statusMap[data.status] || 'Unknown';
    });

    ipcRenderer.on('warning', (event, message) => {
      const warning = document.getElementById('warning');
      document.getElementById('warning-message').textContent = message;
      warning.classList.add('show');
      setTimeout(() => warning.classList.remove('show'), 10000);
    });
  </script>
</body>
</html>
  `;
}

// App event handlers
app.whenReady().then(() => {
  createWindow();
  createTray();
  initializeServices();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  // Keep running in background (tray)
});

app.on('before-quit', () => {
  app.isQuiting = true;
});

// Handle certificate errors for self-signed certs in dev
app.on('certificate-error', (event, webContents, url, error, certificate, callback) => {
  if (process.env.NODE_ENV === 'development') {
    event.preventDefault();
    callback(true);
  } else {
    callback(false);
  }
});

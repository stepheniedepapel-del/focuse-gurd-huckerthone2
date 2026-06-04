// Tray management utilities
const { Tray, Menu } = require('electron');
const path = require('path');

function createTrayIcon(status) {
  // In production, you'd generate different colored icons
  // For MVP, we use text indicators in the tooltip
  return path.join(__dirname, '..', 'assets', 'icon.png');
}

module.exports = { createTrayIcon };

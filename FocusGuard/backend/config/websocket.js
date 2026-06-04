const WebSocket = require('ws');
const jwt = require('jsonwebtoken');
const { User, Heartbeat, Violation, Schedule, Block } = require('../models');
const { checkUserStatus } = require('../services/monitorService');

let wss = null;
const clients = new Map(); // userId -> ws connection
const supervisors = new Map(); // supervisorId -> ws connection

function initWebSocket(port) {
  wss = new WebSocket.Server({ port });

  wss.on('connection', async (ws, req) => {
    console.log('🔌 New WebSocket connection');

    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data);

        switch (message.type) {
          case 'auth':
            await handleAuth(ws, message);
            break;
          case 'heartbeat':
            await handleHeartbeat(ws, message);
            break;
          case 'supervisor_subscribe':
            handleSupervisorSubscribe(ws, message);
            break;
          case 'warning_acknowledged':
            handleWarningAck(ws, message);
            break;
          default:
            ws.send(JSON.stringify({ type: 'error', message: 'Unknown message type' }));
        }
      } catch (err) {
        console.error('WebSocket message error:', err);
      }
    });

    ws.on('close', () => {
      // Remove from clients/supervisors
      for (const [id, socket] of clients.entries()) {
        if (socket === ws) clients.delete(id);
      }
      for (const [id, socket] of supervisors.entries()) {
        if (socket === ws) supervisors.delete(id);
      }
    });

    ws.on('error', (err) => {
      console.error('WebSocket error:', err);
    });
  });
}

async function handleAuth(ws, message) {
  try {
    const decoded = jwt.verify(message.token, process.env.JWT_SECRET);
    ws.userId = decoded.id;
    ws.userType = decoded.type; // 'supervisor' or 'user'
    ws.orgId = decoded.orgId;

    if (decoded.type === 'user') {
      clients.set(decoded.id, ws);
    }

    ws.send(JSON.stringify({ 
      type: 'auth_success', 
      userId: decoded.id,
      orgId: decoded.orgId
    }));
  } catch (err) {
    ws.send(JSON.stringify({ type: 'auth_error', message: 'Invalid token' }));
  }
}

async function handleHeartbeat(ws, message) {
  const { userId, activeWindow, activeUrl, timestamp, deviceType } = message;

  try {
    // Get user's schedule and check status
    const status = await checkUserStatus(userId, activeWindow, activeUrl);

    // Save heartbeat
    await Heartbeat.create({
      userId,
      timestamp: new Date(timestamp),
      activeWindow,
      activeUrl,
      status: status.status,
      violationFlag: status.isViolation,
      deviceType: deviceType || 'desktop'
    });

    // If violation, create violation record and notify
    if (status.isViolation) {
      await Violation.create({
        userId,
        timestamp: new Date(),
        detectedApp: activeWindow,
        detectedUrl: activeUrl,
        expectedApps: status.expectedApps,
        blockName: status.blockName
      });

      // Send warning to user
      ws.send(JSON.stringify({
        type: 'warning',
        message: `⚠️ OFF-TASK DETECTED: You are on "${activeWindow}". Expected: ${status.expectedApps.join(', ')}`,
        blockName: status.blockName,
        timestamp: new Date().toISOString()
      }));

      // Notify supervisors
      notifySupervisors(userId, {
        type: 'violation',
        userId,
        userName: status.userName,
        detectedApp: activeWindow,
        detectedUrl: activeUrl,
        blockName: status.blockName,
        timestamp: new Date().toISOString()
      });
    }

    // Send status back to agent
    ws.send(JSON.stringify({
      type: 'status_update',
      status: status.status, // 'green', 'red', 'gray', 'offline'
      isBreak: status.isBreak,
      blockName: status.blockName,
      nextBreak: status.nextBreak
    }));

  } catch (err) {
    console.error('Heartbeat processing error:', err);
  }
}

function handleSupervisorSubscribe(ws, message) {
  if (ws.userType === 'supervisor') {
    supervisors.set(ws.userId, ws);
    ws.send(JSON.stringify({
      type: 'subscribed',
      message: 'Subscribed to real-time updates'
    }));
  }
}

function handleWarningAck(ws, message) {
  // User acknowledged warning
  notifySupervisors(message.userId, {
    type: 'warning_acknowledged',
    userId: message.userId,
    timestamp: new Date().toISOString()
  });
}

function notifySupervisors(orgId, data) {
  for (const [id, ws] of supervisors.entries()) {
    if (ws.orgId === orgId && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(data));
    }
  }
}

function broadcastToSupervisors(data) {
  for (const [id, ws] of supervisors.entries()) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(data));
    }
  }
}

module.exports = {
  initWebSocket,
  notifySupervisors,
  broadcastToSupervisors,
  clients,
  supervisors
};

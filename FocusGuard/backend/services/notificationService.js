const { broadcastToSupervisors } = require('../config/websocket');

function notifyViolation(userId, userName, violation) {
  broadcastToSupervisors({
    type: 'violation',
    userId,
    userName,
    ...violation,
    timestamp: new Date().toISOString()
  });
}

function notifyUserOnline(userId, userName) {
  broadcastToSupervisors({
    type: 'user_online',
    userId,
    userName,
    timestamp: new Date().toISOString()
  });
}

function notifyUserOffline(userId, userName) {
  broadcastToSupervisors({
    type: 'user_offline',
    userId,
    userName,
    timestamp: new Date().toISOString()
  });
}

module.exports = {
  notifyViolation,
  notifyUserOnline,
  notifyUserOffline
};

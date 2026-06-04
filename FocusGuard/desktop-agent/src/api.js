const WebSocket = require('ws');
const axios = require('axios');

class ApiService {
  constructor({ baseURL, machineId }) {
    this.baseURL = baseURL;
    this.machineId = machineId;
    this.ws = null;
    this.token = null;
    this.reconnectInterval = 5000;
    this.heartbeatInterval = null;
  }

  async connect() {
    try {
      // First, authenticate via REST API
      const response = await axios.post(`${this.baseURL}/api/auth/agent-login`, {
        machineId: this.machineId,
        orgKey: this.getOrgKey() // From config or prompt
      });

      this.token = response.data.token;
      this.user = response.data.user;

      // Then connect WebSocket
      this.connectWebSocket();

      return response.data;
    } catch (err) {
      console.error('Agent login failed:', err.message);
      // Retry after delay
      setTimeout(() => this.connect(), this.reconnectInterval);
    }
  }

  connectWebSocket() {
    const wsUrl = this.baseURL.replace('http', 'ws').replace('https', 'wss');
    this.ws = new WebSocket(`${wsUrl}/ws`); // Adjust based on your WS endpoint

    this.ws.on('open', () => {
      console.log('✅ WebSocket connected');

      // Authenticate with WebSocket
      this.ws.send(JSON.stringify({
        type: 'auth',
        token: this.token
      }));
    });

    this.ws.on('message', (data) => {
      const message = JSON.parse(data);
      this.handleMessage(message);
    });

    this.ws.on('close', () => {
      console.log('⚠️ WebSocket disconnected, reconnecting...');
      setTimeout(() => this.connectWebSocket(), this.reconnectInterval);
    });

    this.ws.on('error', (err) => {
      console.error('WebSocket error:', err);
    });
  }

  handleMessage(message) {
    switch (message.type) {
      case 'auth_success':
        console.log('Authenticated with server');
        break;
      case 'warning':
        this.emit('warning', message);
        break;
      case 'status_update':
        this.emit('status', message);
        break;
      default:
        console.log('Unknown message:', message);
    }
  }

  async sendHeartbeat(data) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'heartbeat',
        userId: this.user?.id,
        ...data
      }));
    }

    // Also send via REST as fallback
    try {
      const response = await axios.post(
        `${this.baseURL}/api/monitor/heartbeat`,
        data,
        { headers: { Authorization: `Bearer ${this.token}` } }
      );
      return response.data;
    } catch (err) {
      return { status: 'offline' };
    }
  }

  getOrgKey() {
    // In production, this comes from config file or setup wizard
    // For demo, could be passed as env var or stored in local config
    return process.env.FOCUSGUARD_LICENSE_KEY || '';
  }

  emit(event, data) {
    // Simple event emitter pattern
    if (this.listeners && this.listeners[event]) {
      this.listeners[event].forEach(cb => cb(data));
    }
  }

  on(event, callback) {
    if (!this.listeners) this.listeners = {};
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(callback);
  }
}

module.exports = ApiService;

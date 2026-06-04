import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000'; // Change to your server IP in production

class ApiService {
  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
    });
  }

  async agentLogin(machineId, orgKey) {
    const response = await this.client.post('/api/auth/agent-login', {
      machineId,
      orgKey
    });
    return response.data;
  }

  async sendHeartbeat(token, data) {
    const response = await this.client.post('/api/monitor/heartbeat', data, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  }

  async getSchedule(token, userId) {
    const response = await this.client.get(`/api/schedules/current/${userId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  }
}

export default ApiService;

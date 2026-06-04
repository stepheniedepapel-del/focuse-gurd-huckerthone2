const cron = require('node-cron');

class SchedulerService {
  constructor() {
    this.schedule = null;
    this.currentBlock = null;
    this.tasks = [];
  }

  loadSchedule(scheduleData) {
    this.schedule = scheduleData;
    this.setupScheduleChecks();
  }

  setupScheduleChecks() {
    // Check every minute for schedule changes
    const task = cron.schedule('* * * * *', () => {
      this.checkCurrentBlock();
    });

    this.tasks.push(task);
  }

  checkCurrentBlock() {
    if (!this.schedule) return null;

    const now = new Date();
    const dayOfWeek = now.getDay() || 7;
    const currentTime = now.toTimeString().slice(0, 5);

    // Find matching block
    const block = this.schedule.blocks?.find(b => {
      return b.daysOfWeek?.includes(dayOfWeek) &&
             b.startTime <= currentTime &&
             b.endTime >= currentTime;
    });

    if (block && block.id !== this.currentBlock?.id) {
      this.currentBlock = block;
      this.emit('blockChange', block);
    }

    return block;
  }

  getCurrentBlock() {
    return this.currentBlock;
  }

  isBreakTime() {
    return this.currentBlock?.isBreak || this.currentBlock?.isLunch;
  }

  emit(event, data) {
    if (this.listeners && this.listeners[event]) {
      this.listeners[event].forEach(cb => cb(data));
    }
  }

  on(event, callback) {
    if (!this.listeners) this.listeners = {};
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(callback);
  }

  destroy() {
    this.tasks.forEach(t => t.stop());
  }
}

module.exports = SchedulerService;

const express = require('express');
const { User, Heartbeat, Violation } = require('../models');
const { authenticate } = require('../middleware/auth');
const { Op } = require('sequelize');
const router = express.Router();

// Get live status of all users
router.get('/live', authenticate, async (req, res) => {
  try {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

    const users = await User.findAll({
      where: { orgId: req.user.orgId },
      attributes: ['id', 'name', 'groupName', 'currentStatus', 'currentApp', 'currentUrl', 'lastSeen', 'deviceType', 'osType']
    });

    // Mark offline if not seen in 5 minutes
    const result = users.map(u => {
      const isOffline = !u.lastSeen || new Date(u.lastSeen) < fiveMinutesAgo;
      return {
        ...u.toJSON(),
        currentStatus: isOffline ? 'offline' : u.currentStatus
      };
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get recent violations
router.get('/violations', authenticate, async (req, res) => {
  try {
    const { limit = 50, userId, startDate, endDate } = req.query;

    const where = { orgId: req.user.orgId };
    if (userId) where.userId = userId;

    const violations = await Violation.findAll({
      where,
      include: [{
        model: User,
        attributes: ['name', 'groupName']
      }],
      limit: parseInt(limit),
      order: [['timestamp', 'DESC']]
    });

    res.json(violations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Acknowledge violation
router.post('/violations/:id/ack', authenticate, async (req, res) => {
  try {
    const violation = await Violation.findByPk(req.params.id);
    if (!violation) return res.status(404).json({ error: 'Violation not found' });

    await violation.update({
      acknowledged: true,
      acknowledgedAt: new Date()
    });

    res.json(violation);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get activity timeline for a user
router.get('/timeline/:userId', authenticate, async (req, res) => {
  try {
    const { date } = req.query;
    const startOfDay = date ? new Date(date) : new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(startOfDay);
    endOfDay.setHours(23, 59, 59, 999);

    const heartbeats = await Heartbeat.findAll({
      where: {
        userId: req.params.userId,
        timestamp: { [Op.between]: [startOfDay, endOfDay] }
      },
      order: [['timestamp', 'ASC']]
    });

    res.json(heartbeats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

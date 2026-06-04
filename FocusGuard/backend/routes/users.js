const express = require('express');
const { User, Heartbeat, Violation } = require('../models');
const { authenticate, requireRole } = require('../middleware/auth');
const router = express.Router();

// Get all users (supervisor only)
router.get('/', authenticate, requireRole(['admin', 'supervisor']), async (req, res) => {
  try {
    const users = await User.findAll({
      where: { orgId: req.user.orgId },
      order: [['lastSeen', 'DESC']],
      attributes: { exclude: [] }
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user by ID with recent activity
router.get('/:id', authenticate, async (req, res) => {
  try {
    const user = await User.findOne({
      where: { id: req.params.id, orgId: req.user.orgId },
      include: [
        {
          model: Heartbeat,
          limit: 20,
          order: [['timestamp', 'DESC']]
        },
        {
          model: Violation,
          limit: 10,
          order: [['timestamp', 'DESC']]
        }
      ]
    });

    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create user
router.post('/', authenticate, requireRole(['admin', 'supervisor']), async (req, res) => {
  try {
    const { name, email, groupName, deviceType, osType } = req.body;

    const user = await User.create({
      orgId: req.user.orgId,
      name,
      email,
      groupName: groupName || 'Default',
      deviceType: deviceType || 'desktop',
      osType: osType || 'windows',
      isActive: true
    });

    res.status(201).json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update user
router.put('/:id', authenticate, requireRole(['admin', 'supervisor']), async (req, res) => {
  try {
    const user = await User.findOne({
      where: { id: req.params.id, orgId: req.user.orgId }
    });

    if (!user) return res.status(404).json({ error: 'User not found' });

    await user.update(req.body);
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete user
router.delete('/:id', authenticate, requireRole(['admin']), async (req, res) => {
  try {
    const user = await User.findOne({
      where: { id: req.params.id, orgId: req.user.orgId }
    });

    if (!user) return res.status(404).json({ error: 'User not found' });

    await user.destroy();
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get online users count
router.get('/stats/online', authenticate, async (req, res) => {
  try {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

    const online = await User.count({
      where: {
        orgId: req.user.orgId,
        lastSeen: { [require('sequelize').Op.gte]: fiveMinutesAgo }
      }
    });

    const total = await User.count({ where: { orgId: req.user.orgId } });

    res.json({ online, total, offline: total - online });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

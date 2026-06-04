const express = require('express');
const { User, Violation, Heartbeat } = require('../models');
const { authenticate } = require('../middleware/auth');
const { Op } = require('sequelize');
const router = express.Router();

// Get violation report
router.get('/violations', authenticate, async (req, res) => {
  try {
    const { startDate, endDate, groupName, format = 'json' } = req.query;

    const where = {};
    if (startDate && endDate) {
      where.timestamp = { [Op.between]: [new Date(startDate), new Date(endDate)] };
    }

    const userWhere = { orgId: req.user.orgId };
    if (groupName) userWhere.groupName = groupName;

    const violations = await Violation.findAll({
      where,
      include: [{
        model: User,
        where: userWhere,
        attributes: ['name', 'groupName', 'deviceType']
      }],
      order: [['timestamp', 'DESC']]
    });

    if (format === 'csv') {
      // Generate CSV
      const csv = generateViolationCSV(violations);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="violations.csv"');
      return res.send(csv);
    }

    res.json(violations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get productivity analytics
router.get('/analytics', authenticate, async (req, res) => {
  try {
    const { days = 7 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    // Get violation counts by user
    const userStats = await User.findAll({
      where: { orgId: req.user.orgId },
      attributes: ['id', 'name', 'groupName'],
      include: [{
        model: Violation,
        where: { timestamp: { [Op.gte]: startDate } },
        required: false
      }]
    });

    // Get hourly activity distribution
    const hourlyActivity = await Heartbeat.findAll({
      where: {
        timestamp: { [Op.gte]: startDate }
      },
      attributes: [
        [require('sequelize').fn('date_trunc', 'hour', require('sequelize').col('timestamp')), 'hour'],
        [require('sequelize').fn('count', '*'), 'count']
      ],
      group: [require('sequelize').fn('date_trunc', 'hour', require('sequelize').col('timestamp'))],
      order: [[require('sequelize').fn('date_trunc', 'hour', require('sequelize').col('timestamp')), 'ASC']]
    });

    res.json({
      userStats: userStats.map(u => ({
        name: u.name,
        group: u.groupName,
        violationCount: u.Violations.length
      })),
      hourlyActivity
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function generateViolationCSV(violations) {
  const headers = ['Timestamp', 'User', 'Group', 'Detected App', 'Detected URL', 'Expected Apps', 'Block', 'Acknowledged'];
  const rows = violations.map(v => [
    v.timestamp,
    v.User?.name,
    v.User?.groupName,
    v.detectedApp,
    v.detectedUrl,
    v.expectedApps?.join(';'),
    v.blockName,
    v.acknowledged
  ]);

  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}

module.exports = router;

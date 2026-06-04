const express = require('express');
const { Schedule, Block } = require('../models');
const { authenticate, requireRole } = require('../middleware/auth');
const router = express.Router();

// Get all schedules
router.get('/', authenticate, async (req, res) => {
  try {
    const schedules = await Schedule.findAll({
      where: { orgId: req.user.orgId },
      include: [{ model: Block, order: [['startTime', 'ASC']] }]
    });
    res.json(schedules);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get schedule by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const schedule = await Schedule.findOne({
      where: { id: req.params.id, orgId: req.user.orgId },
      include: [{ model: Block, order: [['startTime', 'ASC']] }]
    });

    if (!schedule) return res.status(404).json({ error: 'Schedule not found' });
    res.json(schedule);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create schedule with blocks
router.post('/', authenticate, requireRole(['admin', 'supervisor']), async (req, res) => {
  try {
    const { name, description, daysOfWeek, startDate, endDate, blocks } = req.body;

    const schedule = await Schedule.create({
      orgId: req.user.orgId,
      name,
      description,
      daysOfWeek,
      startDate,
      endDate
    });

    if (blocks && blocks.length > 0) {
      await Block.bulkCreate(
        blocks.map(b => ({ ...b, scheduleId: schedule.id }))
      );
    }

    const fullSchedule = await Schedule.findByPk(schedule.id, {
      include: [{ model: Block }]
    });

    res.status(201).json(fullSchedule);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update schedule
router.put('/:id', authenticate, requireRole(['admin', 'supervisor']), async (req, res) => {
  try {
    const schedule = await Schedule.findOne({
      where: { id: req.params.id, orgId: req.user.orgId }
    });

    if (!schedule) return res.status(404).json({ error: 'Schedule not found' });

    await schedule.update(req.body);
    res.json(schedule);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add block to schedule
router.post('/:id/blocks', authenticate, requireRole(['admin', 'supervisor']), async (req, res) => {
  try {
    const schedule = await Schedule.findOne({
      where: { id: req.params.id, orgId: req.user.orgId }
    });

    if (!schedule) return res.status(404).json({ error: 'Schedule not found' });

    const block = await Block.create({
      scheduleId: schedule.id,
      ...req.body
    });

    res.status(201).json(block);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update block
router.put('/blocks/:blockId', authenticate, requireRole(['admin', 'supervisor']), async (req, res) => {
  try {
    const block = await Block.findByPk(req.params.blockId, {
      include: [{ model: Schedule }]
    });

    if (!block || block.Schedule.orgId !== req.user.orgId) {
      return res.status(404).json({ error: 'Block not found' });
    }

    await block.update(req.body);
    res.json(block);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete block
router.delete('/blocks/:blockId', authenticate, requireRole(['admin', 'supervisor']), async (req, res) => {
  try {
    const block = await Block.findByPk(req.params.blockId, {
      include: [{ model: Schedule }]
    });

    if (!block || block.Schedule.orgId !== req.user.orgId) {
      return res.status(404).json({ error: 'Block not found' });
    }

    await block.destroy();
    res.json({ message: 'Block deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get current active schedule for a user
router.get('/current/:userId', authenticate, async (req, res) => {
  try {
    const now = new Date();
    const dayOfWeek = now.getDay() || 7; // 1-7 (Mon-Sun)
    const currentTime = now.toTimeString().slice(0, 5); // HH:MM

    const schedules = await Schedule.findAll({
      where: {
        orgId: req.user.orgId,
        isActive: true,
        daysOfWeek: { [require('sequelize').Op.contains]: [dayOfWeek] }
      },
      include: [{
        model: Block,
        where: {
          startTime: { [require('sequelize').Op.lte]: currentTime },
          endTime: { [require('sequelize').Op.gte]: currentTime }
        },
        required: false
      }]
    });

    res.json(schedules);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

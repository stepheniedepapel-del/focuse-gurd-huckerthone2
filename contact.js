const express = require('express');
const router = express.Router();
const { dbAsync } = require('../db');
const { authenticate, authorize } = require('../middleware/auth');

// Get all settings (Public)
router.get('/', async (req, res) => {
  try {
    const settings = await dbAsync.all('SELECT key, value, description FROM settings');
    const settingsObj = {};
    settings.forEach(s => { settingsObj[s.key] = s.value; });
    res.json(settingsObj);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single setting
router.get('/:key', async (req, res) => {
  try {
    const setting = await dbAsync.get('SELECT * FROM settings WHERE key = ?', [req.params.key]);
    if (!setting) return res.status(404).json({ error: 'Setting not found' });
    res.json(setting);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update settings (Admin only)
router.put('/:key', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { value } = req.body;

    await dbAsync.run(
      'UPDATE settings SET value = ?, updated_at = datetime("now") WHERE key = ?',
      [value, req.params.key]
    );

    res.json({ message: 'Setting updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Bulk update settings
router.put('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const updates = req.body;

    for (const [key, value] of Object.entries(updates)) {
      await dbAsync.run(
        'UPDATE settings SET value = ?, updated_at = datetime("now") WHERE key = ?',
        [value, key]
      );
    }

    res.json({ message: 'Settings updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

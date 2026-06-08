const express = require('express');
const router = express.Router();
const { dbAsync } = require('../db');
const { authenticate, authorize } = require('../middleware/auth');

// Get all active announcements (Public)
router.get('/', async (req, res) => {
  try {
    const announcements = await dbAsync.all(
      `SELECT a.*, u.full_name as author_name 
       FROM announcements a
       LEFT JOIN users u ON a.created_by = u.id
       WHERE a.is_active = 1 
       AND (a.expires_at IS NULL OR a.expires_at > datetime('now'))
       ORDER BY a.is_pinned DESC, a.created_at DESC`
    );
    res.json(announcements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single announcement
router.get('/:id', async (req, res) => {
  try {
    const announcement = await dbAsync.get(
      `SELECT a.*, u.full_name as author_name 
       FROM announcements a
       LEFT JOIN users u ON a.created_by = u.id
       WHERE a.id = ?`,
      [req.params.id]
    );

    if (!announcement) return res.status(404).json({ error: 'Announcement not found' });
    res.json(announcement);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create announcement (Admin only)
router.post('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { title, content, category, is_pinned, expires_at } = req.body;

    const result = await dbAsync.run(
      `INSERT INTO announcements (title, content, category, is_pinned, published_at, expires_at, created_by) 
       VALUES (?, ?, ?, ?, datetime('now'), ?, ?)`,
      [title, content, category, is_pinned ? 1 : 0, expires_at, req.user.id]
    );

    res.status(201).json({ id: result.id, message: 'Announcement published successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update announcement
router.put('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { title, content, category, is_pinned, is_active, expires_at } = req.body;

    await dbAsync.run(
      `UPDATE announcements SET title = ?, content = ?, category = ?, is_pinned = ?, 
       is_active = ?, expires_at = ? WHERE id = ?`,
      [title, content, category, is_pinned ? 1 : 0, is_active ? 1 : 0, expires_at, req.params.id]
    );

    res.json({ message: 'Announcement updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete announcement
router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    await dbAsync.run('UPDATE announcements SET is_active = 0 WHERE id = ?', [req.params.id]);
    res.json({ message: 'Announcement removed successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const { dbAsync } = require('../db');
const { authenticate, authorize } = require('../middleware/auth');

// Get all gallery items (Public)
router.get('/', async (req, res) => {
  try {
    const { category, featured } = req.query;
    let sql = 'SELECT * FROM gallery WHERE 1=1';
    const params = [];

    if (category) { sql += ' AND category = ?'; params.push(category); }
    if (featured === 'true') { sql += ' AND is_featured = 1'; }

    sql += ' ORDER BY display_order, created_at DESC';

    const items = await dbAsync.all(sql, params);
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create gallery item (Admin only)
router.post('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { title, description, image_url, category, is_featured, display_order } = req.body;

    const result = await dbAsync.run(
      `INSERT INTO gallery (title, description, image_url, category, is_featured, display_order) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, description, image_url, category, is_featured ? 1 : 0, display_order || 0]
    );

    res.status(201).json({ id: result.id, message: 'Gallery item added successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update gallery item
router.put('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { title, description, image_url, category, is_featured, display_order } = req.body;

    await dbAsync.run(
      `UPDATE gallery SET title = ?, description = ?, image_url = ?, category = ?, 
       is_featured = ?, display_order = ? WHERE id = ?`,
      [title, description, image_url, category, is_featured ? 1 : 0, display_order, req.params.id]
    );

    res.json({ message: 'Gallery item updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete gallery item
router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    await dbAsync.run('DELETE FROM gallery WHERE id = ?', [req.params.id]);
    res.json({ message: 'Gallery item removed successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

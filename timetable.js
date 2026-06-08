const express = require('express');
const router = express.Router();
const { dbAsync } = require('../db');
const { authenticate, authorize } = require('../middleware/auth');

// Get dashboard statistics (Admin only)
router.get('/stats', authenticate, authorize('admin', 'staff'), async (req, res) => {
  try {
    const stats = {};

    // Total students
    const students = await dbAsync.get('SELECT COUNT(*) as count FROM students WHERE status = "active"');
    stats.totalStudents = students.count;

    // Total staff
    const staff = await dbAsync.get('SELECT COUNT(*) as count FROM staff WHERE is_active = 1');
    stats.totalStaff = staff.count;

    // Total programs
    const programs = await dbAsync.get('SELECT COUNT(*) as count FROM programs WHERE is_active = 1');
    stats.totalPrograms = programs.count;

    // Pending admissions
    const admissions = await dbAsync.get('SELECT COUNT(*) as count FROM admissions WHERE status = "pending"');
    stats.pendingAdmissions = admissions.count;

    // Total classes
    const classes = await dbAsync.get('SELECT COUNT(*) as count FROM classes WHERE is_active = 1');
    stats.totalClasses = classes.count;

    // Unread messages
    const messages = await dbAsync.get('SELECT COUNT(*) as count FROM contacts WHERE is_read = 0');
    stats.unreadMessages = messages.count;

    // Recent admissions
    const recentAdmissions = await dbAsync.all(
      `SELECT a.*, p.name as program_name 
       FROM admissions a
       LEFT JOIN programs p ON a.program_id = p.id
       ORDER BY a.submitted_at DESC LIMIT 5`
    );

    // Recent contacts
    const recentContacts = await dbAsync.all(
      'SELECT * FROM contacts ORDER BY created_at DESC LIMIT 5'
    );

    // Admission status breakdown
    const admissionStatus = await dbAsync.all(
      'SELECT status, COUNT(*) as count FROM admissions GROUP BY status'
    );

    res.json({
      stats,
      recentAdmissions,
      recentContacts,
      admissionStatus
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get activity logs (Admin only)
router.get('/activities', authenticate, authorize('admin'), async (req, res) => {
  try {
    const logs = await dbAsync.all(
      `SELECT l.*, u.full_name as user_name 
       FROM activity_logs l
       LEFT JOIN users u ON l.user_id = u.id
       ORDER BY l.created_at DESC LIMIT 50`
    );
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

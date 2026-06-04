const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Supervisor, Organization } = require('../models');
const router = express.Router();

// Supervisor Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const supervisor = await Supervisor.findOne({
      where: { email },
      include: [{ model: Organization }]
    });

    if (!supervisor) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, supervisor.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check license
    if (new Date() > new Date(supervisor.Organization.licenseExpiresAt)) {
      return res.status(403).json({ error: 'License expired. Please renew.' });
    }

    // Update last login
    await supervisor.update({ lastLogin: new Date() });

    const token = jwt.sign(
      { 
        id: supervisor.id, 
        email: supervisor.email,
        type: 'supervisor',
        orgId: supervisor.orgId,
        role: supervisor.role
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      token,
      user: {
        id: supervisor.id,
        name: supervisor.name,
        email: supervisor.email,
        role: supervisor.role,
        orgId: supervisor.orgId,
        orgName: supervisor.Organization.name,
        licenseExpiresAt: supervisor.Organization.licenseExpiresAt
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Agent Login (Machine-based)
router.post('/agent-login', async (req, res) => {
  try {
    const { machineId, orgKey } = req.body;

    const { User, Organization } = require('../models');

    const org = await Organization.findOne({
      where: { licenseKey: orgKey, isActive: true }
    });

    if (!org) {
      return res.status(403).json({ error: 'Invalid organization key' });
    }

    if (new Date() > new Date(org.licenseExpiresAt)) {
      return res.status(403).json({ error: 'License expired' });
    }

    let user = await User.findOne({
      where: { machineId, orgId: org.id }
    });

    if (!user) {
      // Auto-register new machine
      user = await User.create({
        orgId: org.id,
        name: `Device-${machineId.slice(-6)}`,
        machineId,
        isActive: true
      });
    }

    const token = jwt.sign(
      { 
        id: user.id, 
        type: 'user',
        orgId: user.orgId,
        machineId: user.machineId
      },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        orgId: user.orgId,
        machineId: user.machineId
      }
    });
  } catch (err) {
    console.error('Agent login error:', err);
    res.status(500).json({ error: 'Agent login failed' });
  }
});

// Get current user
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.type === 'supervisor') {
      const supervisor = await Supervisor.findByPk(decoded.id, {
        include: [{ model: Organization }]
      });
      res.json({ user: supervisor, type: 'supervisor' });
    } else {
      const user = await User.findByPk(decoded.id);
      res.json({ user, type: 'user' });
    }
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

module.exports = router;

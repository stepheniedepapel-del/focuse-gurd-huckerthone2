const { Organization } = require('../models');

const checkLicense = async (req, res, next) => {
  // Skip for auth routes and health check
  if (req.path.includes('/auth/') || req.path === '/health') {
    return next();
  }

  try {
    const orgId = req.user?.orgId;
    if (!orgId) return next();

    const org = await Organization.findByPk(orgId);
    if (!org) {
      return res.status(403).json({ error: 'Organization not found' });
    }

    if (!org.isActive) {
      return res.status(403).json({ error: 'Organization account suspended' });
    }

    if (new Date() > new Date(org.licenseExpiresAt)) {
      return res.status(403).json({ 
        error: 'License expired',
        expiredAt: org.licenseExpiresAt,
        renewUrl: '/license/renew'
      });
    }

    next();
  } catch (err) {
    next();
  }
};

module.exports = { checkLicense };

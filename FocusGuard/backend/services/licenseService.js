const crypto = require('crypto');
const { Organization } = require('../models');

function generateLicenseKey() {
  return 'FG-' + crypto.randomBytes(16).toString('hex').toUpperCase();
}

function calculateExpiryDate(duration) {
  const now = new Date();

  const match = duration.match(/^(\d+)(year|month|day|week)s?$/i);
  if (!match) {
    // Default 1 year
    now.setFullYear(now.getFullYear() + 1);
    return now;
  }

  const amount = parseInt(match[1]);
  const unit = match[2].toLowerCase();

  switch (unit) {
    case 'year':
      now.setFullYear(now.getFullYear() + amount);
      break;
    case 'month':
      now.setMonth(now.getMonth() + amount);
      break;
    case 'week':
      now.setDate(now.getDate() + (amount * 7));
      break;
    case 'day':
      now.setDate(now.getDate() + amount);
      break;
  }

  return now;
}

async function validateLicense(licenseKey) {
  const org = await Organization.findOne({
    where: { licenseKey, isActive: true }
  });

  if (!org) return { valid: false, reason: 'License not found' };

  if (new Date() > new Date(org.licenseExpiresAt)) {
    return { valid: false, reason: 'License expired', expiredAt: org.licenseExpiresAt };
  }

  return { valid: true, orgId: org.id, expiresAt: org.licenseExpiresAt };
}

module.exports = {
  generateLicenseKey,
  calculateExpiryDate,
  validateLicense
};

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Organization = sequelize.define('Organization', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  licenseKey: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  licenseExpiresAt: {
    type: DataTypes.DATE,
    allowNull: false
  },
  licenseDuration: {
    type: DataTypes.STRING, // '3years', '1month', etc.
    allowNull: false,
    defaultValue: '1year'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  settings: {
    type: DataTypes.JSONB,
    defaultValue: {}
  }
}, {
  tableName: 'organizations',
  timestamps: true
});

module.exports = Organization;

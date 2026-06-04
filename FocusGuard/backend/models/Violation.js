const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Violation = sequelize.define('Violation', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  timestamp: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  detectedApp: {
    type: DataTypes.STRING
  },
  detectedUrl: {
    type: DataTypes.STRING
  },
  expectedApps: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  blockName: {
    type: DataTypes.STRING
  },
  acknowledged: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  acknowledgedAt: {
    type: DataTypes.DATE
  }
}, {
  tableName: 'violations',
  timestamps: true
});

module.exports = Violation;

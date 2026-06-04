const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Block = sequelize.define('Block', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  scheduleId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  blockName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  startTime: {
    type: DataTypes.TIME,
    allowNull: false
  },
  endTime: {
    type: DataTypes.TIME,
    allowNull: false
  },
  allowedApps: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  allowedUrls: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  blockedApps: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  blockedUrls: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  isBreak: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  isLunch: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  color: {
    type: DataTypes.STRING,
    defaultValue: '#4CAF50'
  }
}, {
  tableName: 'blocks',
  timestamps: true
});

module.exports = Block;

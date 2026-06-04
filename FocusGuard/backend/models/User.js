const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  orgId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING
  },
  machineId: {
    type: DataTypes.STRING,
    unique: true
  },
  groupName: {
    type: DataTypes.STRING,
    defaultValue: 'Default'
  },
  deviceType: {
    type: DataTypes.ENUM('desktop', 'mobile'),
    defaultValue: 'desktop'
  },
  osType: {
    type: DataTypes.STRING // 'windows', 'macos', 'linux', 'android', 'ios'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  lastSeen: {
    type: DataTypes.DATE
  },
  currentStatus: {
    type: DataTypes.ENUM('green', 'red', 'gray', 'offline'),
    defaultValue: 'offline'
  },
  currentApp: {
    type: DataTypes.STRING
  },
  currentUrl: {
    type: DataTypes.STRING
  }
}, {
  tableName: 'users',
  timestamps: true
});

module.exports = User;

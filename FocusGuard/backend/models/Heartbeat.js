const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Heartbeat = sequelize.define('Heartbeat', {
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
    allowNull: false
  },
  activeWindow: {
    type: DataTypes.STRING
  },
  activeUrl: {
    type: DataTypes.STRING
  },
  status: {
    type: DataTypes.ENUM('green', 'red', 'gray', 'offline'),
    defaultValue: 'offline'
  },
  violationFlag: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  deviceType: {
    type: DataTypes.ENUM('desktop', 'mobile'),
    defaultValue: 'desktop'
  }
}, {
  tableName: 'heartbeats',
  timestamps: true
});

module.exports = Heartbeat;

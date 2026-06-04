const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const Organization = require('./Organization');
const Supervisor = require('./Supervisor');
const User = require('./User');
const Schedule = require('./Schedule');
const Block = require('./Block');
const Heartbeat = require('./Heartbeat');
const Violation = require('./Violation');

// Define associations
Organization.hasMany(Supervisor, { foreignKey: 'orgId' });
Supervisor.belongsTo(Organization, { foreignKey: 'orgId' });

Organization.hasMany(User, { foreignKey: 'orgId' });
User.belongsTo(Organization, { foreignKey: 'orgId' });

Organization.hasMany(Schedule, { foreignKey: 'orgId' });
Schedule.belongsTo(Organization, { foreignKey: 'orgId' });

Schedule.hasMany(Block, { foreignKey: 'scheduleId' });
Block.belongsTo(Schedule, { foreignKey: 'scheduleId' });

User.hasMany(Heartbeat, { foreignKey: 'userId' });
Heartbeat.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Violation, { foreignKey: 'userId' });
Violation.belongsTo(User, { foreignKey: 'userId' });

module.exports = {
  sequelize,
  Organization,
  Supervisor,
  User,
  Schedule,
  Block,
  Heartbeat,
  Violation
};

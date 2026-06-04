// Shared TypeScript types (can be used with JSDoc)

/**
 * @typedef {Object} User
 * @property {string} id
 * @property {string} orgId
 * @property {string} name
 * @property {string} email
 * @property {string} machineId
 * @property {string} groupName
 * @property {'desktop'|'mobile'} deviceType
 * @property {string} osType
 * @property {boolean} isActive
 * @property {Date} lastSeen
 * @property {'green'|'red'|'gray'|'offline'} currentStatus
 * @property {string} currentApp
 * @property {string} currentUrl
 */

/**
 * @typedef {Object} Schedule
 * @property {string} id
 * @property {string} orgId
 * @property {string} name
 * @property {string} description
 * @property {number[]} daysOfWeek
 * @property {Date} startDate
 * @property {Date} endDate
 * @property {boolean} isDefault
 * @property {boolean} isActive
 * @property {Block[]} Blocks
 */

/**
 * @typedef {Object} Block
 * @property {string} id
 * @property {string} scheduleId
 * @property {string} blockName
 * @property {string} startTime
 * @property {string} endTime
 * @property {string[]} allowedApps
 * @property {string[]} allowedUrls
 * @property {string[]} blockedApps
 * @property {string[]} blockedUrls
 * @property {boolean} isBreak
 * @property {boolean} isLunch
 * @property {string} color
 */

/**
 * @typedef {Object} Heartbeat
 * @property {string} id
 * @property {string} userId
 * @property {Date} timestamp
 * @property {string} activeWindow
 * @property {string} activeUrl
 * @property {'green'|'red'|'gray'|'offline'} status
 * @property {boolean} violationFlag
 * @property {'desktop'|'mobile'} deviceType
 */

/**
 * @typedef {Object} Violation
 * @property {string} id
 * @property {string} userId
 * @property {Date} timestamp
 * @property {string} detectedApp
 * @property {string} detectedUrl
 * @property {string[]} expectedApps
 * @property {string} blockName
 * @property {boolean} acknowledged
 * @property {Date} acknowledgedAt
 */

module.exports = {};

const { User, Schedule, Block } = require('../models');
const { Op } = require('sequelize');

async function checkUserStatus(userId, activeWindow, activeUrl) {
  const now = new Date();
  const dayOfWeek = now.getDay() || 7; // 1-7
  const currentTime = now.toTimeString().slice(0, 5); // HH:MM

  const user = await User.findByPk(userId, {
    include: [{ model: Organization }]
  });

  if (!user) {
    return { status: 'offline', isViolation: false };
  }

  // Find active schedule for today
  const schedules = await Schedule.findAll({
    where: {
      orgId: user.orgId,
      isActive: true,
      daysOfWeek: { [Op.contains]: [dayOfWeek] }
    },
    include: [{
      model: Block,
      where: {
        startTime: { [Op.lte]: currentTime },
        endTime: { [Op.gte]: currentTime }
      },
      required: false
    }]
  });

  // Update user's current activity
  await user.update({
    lastSeen: now,
    currentApp: activeWindow,
    currentUrl: activeUrl
  });

  // No active schedule = gray (free time)
  if (!schedules.length || !schedules[0].Blocks.length) {
    await user.update({ currentStatus: 'gray' });
    return { 
      status: 'gray', 
      isViolation: false, 
      isBreak: true,
      userName: user.name 
    };
  }

  const currentBlock = schedules[0].Blocks[0];

  // Break or lunch = gray
  if (currentBlock.isBreak || currentBlock.isLunch) {
    await user.update({ currentStatus: 'gray' });
    return { 
      status: 'gray', 
      isViolation: false, 
      isBreak: true,
      blockName: currentBlock.blockName,
      userName: user.name
    };
  }

  // Check if on allowed app/URL
  const isOnTask = checkIfOnTask(activeWindow, activeUrl, currentBlock);

  if (isOnTask) {
    await user.update({ currentStatus: 'green' });
    return {
      status: 'green',
      isViolation: false,
      isBreak: false,
      blockName: currentBlock.blockName,
      expectedApps: currentBlock.allowedApps,
      userName: user.name
    };
  } else {
    await user.update({ currentStatus: 'red' });
    return {
      status: 'red',
      isViolation: true,
      isBreak: false,
      blockName: currentBlock.blockName,
      expectedApps: currentBlock.allowedApps,
      detectedApp: activeWindow,
      detectedUrl: activeUrl,
      userName: user.name
    };
  }
}

function checkIfOnTask(activeWindow, activeUrl, block) {
  if (!activeWindow) return false;

  const windowLower = activeWindow.toLowerCase();
  const urlLower = (activeUrl || '').toLowerCase();

  // Check blocked list first
  const isBlocked = block.blockedApps?.some(app => 
    windowLower.includes(app.toLowerCase())
  ) || block.blockedUrls?.some(url => 
    urlLower.includes(url.toLowerCase())
  );

  if (isBlocked) return false;

  // Check allowed list
  const isAllowed = block.allowedApps?.some(app => 
    windowLower.includes(app.toLowerCase())
  ) || block.allowedUrls?.some(url => 
    urlLower.includes(url.toLowerCase())
  );

  // If no allowed list defined, assume everything is allowed except blocked
  if (!block.allowedApps?.length && !block.allowedUrls?.length) {
    return !isBlocked;
  }

  return isAllowed;
}

module.exports = { checkUserStatus, checkIfOnTask };

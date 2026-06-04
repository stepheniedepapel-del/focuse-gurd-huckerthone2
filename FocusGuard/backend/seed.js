const bcrypt = require('bcryptjs');
const { sequelize, Organization, Supervisor, User, Schedule, Block } = require('./models');
const { generateLicenseKey, calculateExpiryDate } = require('./services/licenseService');

async function seed() {
  try {
    await sequelize.sync({ force: true });
    console.log('✅ Database tables created');

    // Create demo organization
    const licenseKey = generateLicenseKey();
    const org = await Organization.create({
      name: 'Demo School',
      licenseKey,
      licenseExpiresAt: calculateExpiryDate('3years'),
      licenseDuration: '3years',
      isActive: true,
      settings: {
        timezone: 'UTC',
        language: 'en',
        alertSound: true
      }
    });

    console.log('🏫 Organization created:', org.name);
    console.log('🔑 License Key:', licenseKey);

    // Create supervisor
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const supervisor = await Supervisor.create({
      orgId: org.id,
      email: 'admin@focusguard.demo',
      password: hashedPassword,
      name: 'Demo Admin',
      role: 'admin',
      isActive: true
    });

    console.log('👤 Supervisor created:', supervisor.email, '(password: admin123)');

    // Create demo users
    const users = await User.bulkCreate([
      { orgId: org.id, name: 'Alice Student', groupName: 'Class A', deviceType: 'desktop', osType: 'windows' },
      { orgId: org.id, name: 'Bob Student', groupName: 'Class A', deviceType: 'desktop', osType: 'macos' },
      { orgId: org.id, name: 'Carol Worker', groupName: 'Team 1', deviceType: 'mobile', osType: 'android' },
      { orgId: org.id, name: 'David Worker', groupName: 'Team 1', deviceType: 'desktop', osType: 'linux' }
    ]);

    console.log('👥 Users created:', users.length);

    // Create demo schedule
    const schedule = await Schedule.create({
      orgId: org.id,
      name: 'Standard School Day',
      description: 'Monday to Friday school schedule',
      daysOfWeek: [1, 2, 3, 4, 5],
      isDefault: true,
      isActive: true
    });

    // Create time blocks
    await Block.bulkCreate([
      {
        scheduleId: schedule.id,
        blockName: 'Morning Coding',
        startTime: '09:00',
        endTime: '10:30',
        allowedApps: ['Visual Studio Code', 'VS Code', 'GitHub Desktop', 'Terminal', 'Command Prompt'],
        allowedUrls: ['github.com', 'gitlab.com', 'stackoverflow.com', 'docs.microsoft.com'],
        blockedApps: ['TikTok', 'YouTube', 'Instagram', 'Facebook', 'Twitter', 'Discord', 'WhatsApp'],
        blockedUrls: ['tiktok.com', 'youtube.com', 'instagram.com', 'facebook.com', 'twitter.com'],
        color: '#4CAF50'
      },
      {
        scheduleId: schedule.id,
        blockName: 'Morning Break',
        startTime: '10:30',
        endTime: '10:45',
        isBreak: true,
        color: '#FF9800'
      },
      {
        scheduleId: schedule.id,
        blockName: 'Math Class',
        startTime: '10:45',
        endTime: '12:00',
        allowedApps: ['Calculator', 'GeoGebra', 'Wolfram Alpha', 'Browser'],
        allowedUrls: ['wolframalpha.com', 'geogebra.org', 'khanacademy.org'],
        blockedApps: ['TikTok', 'YouTube', 'Instagram', 'Facebook', 'Games'],
        color: '#2196F3'
      },
      {
        scheduleId: schedule.id,
        blockName: 'Lunch Break',
        startTime: '12:00',
        endTime: '13:00',
        isLunch: true,
        color: '#FF9800'
      },
      {
        scheduleId: schedule.id,
        blockName: 'Afternoon Project',
        startTime: '13:00',
        endTime: '15:00',
        allowedApps: ['Visual Studio Code', 'VS Code', 'Figma', 'Slack', 'Microsoft Teams'],
        allowedUrls: ['github.com', 'gitlab.com', 'figma.com', 'slack.com'],
        blockedApps: ['TikTok', 'YouTube', 'Instagram', 'Netflix', 'Spotify'],
        blockedUrls: ['tiktok.com', 'youtube.com', 'netflix.com', 'spotify.com'],
        color: '#4CAF50'
      },
      {
        scheduleId: schedule.id,
        blockName: 'Study Hall',
        startTime: '15:00',
        endTime: '16:30',
        allowedApps: ['Browser', 'Notes', 'Word', 'PDF Reader', 'Books'],
        allowedUrls: ['wikipedia.org', 'scholar.google.com', 'jstor.org'],
        blockedApps: ['TikTok', 'YouTube', 'Instagram', 'Games', 'Snapchat'],
        color: '#9C27B0'
      }
    ]);

    console.log('📅 Schedule created with 6 time blocks');
    console.log('\n🎉 Demo data seeded successfully!');
    console.log('\n🔐 Login credentials:');
    console.log('   Email: admin@focusguard.demo');
    console.log('   Password: admin123');
    console.log('   License Key:', licenseKey);
    console.log('\n📱 Use the license key to register agents');

  } catch (err) {
    console.error('❌ Seed error:', err);
  } finally {
    await sequelize.close();
  }
}

seed();

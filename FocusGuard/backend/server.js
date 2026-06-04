const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
require('dotenv').config();

const { sequelize } = require('./models');
const { initWebSocket } = require('./config/websocket');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const scheduleRoutes = require('./routes/schedules');
const monitorRoutes = require('./routes/monitor');
const reportRoutes = require('./routes/reports');
const { checkLicense } = require('./middleware/license');

const app = express();
const PORT = process.env.PORT || 5000;
const WS_PORT = process.env.WS_PORT || 5001;

// Security middleware
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, please try again later.' }
});
app.use('/api/', limiter);

app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/monitor', monitorRoutes);
app.use('/api/reports', reportRoutes);

// License check middleware for all /api routes
app.use(checkLicense);

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Database sync and server start
sequelize.sync({ alter: true }).then(() => {
  console.log('✅ Database synced');

  const server = app.listen(PORT, () => {
    console.log(`🚀 API Server running on port ${PORT}`);
  });

  // Initialize WebSocket server
  initWebSocket(WS_PORT);
  console.log(`📡 WebSocket Server running on port ${WS_PORT}`);
}).catch(err => {
  console.error('❌ Database connection failed:', err);
});

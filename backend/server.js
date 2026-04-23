'use strict';
require('dotenv').config();
require('express-async-errors');

const express    = require('express');
const http       = require('http');
const cors       = require('cors');
const helmet     = require('helmet');
const morgan     = require('morgan');
const rateLimit  = require('express-rate-limit');
const { Server } = require('socket.io');
const mongoose   = require('mongoose');

const authRoutes        = require('./routes/auth');
const userRoutes        = require('./routes/users');
const propertyRoutes    = require('./routes/properties');
const tenantRoutes      = require('./routes/tenants');
const leaseRoutes       = require('./routes/leases');
const paymentRoutes     = require('./routes/payments');
const maintenanceRoutes = require('./routes/maintenance');
const dashboardRoutes   = require('./routes/dashboard');
const documentRoutes    = require('./routes/documents');
const notificationRoutes= require('./routes/notifications');

const errorHandler = require('./middleware/errorHandler');
const { setupCronJobs } = require('./services/cronService');

const app    = express();
const server = http.createServer(app);

// ── Socket.IO ────────────────────────────────────────────
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173', methods: ['GET', 'POST'] }
});
app.set('io', io);

io.on('connection', socket => {
  console.log(`Socket connected: ${socket.id}`);

  socket.on('join_room', (userId) => {
    socket.join(`user_${userId}`);
    console.log(`User ${userId} joined room`);
  });

  socket.on('disconnect', () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

// ── Middleware ────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200, message: 'Too many requests' });
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: 'Too many auth attempts' });
app.use('/api/', limiter);
app.use('/api/auth/', authLimiter);

// ── Routes ────────────────────────────────────────────────
app.use('/api/auth',         authRoutes);
app.use('/api/users',        userRoutes);
app.use('/api/properties',   propertyRoutes);
app.use('/api/tenants',      tenantRoutes);
app.use('/api/leases',       leaseRoutes);
app.use('/api/payments',     paymentRoutes);
app.use('/api/maintenance',  maintenanceRoutes);
app.use('/api/dashboard',    dashboardRoutes);
app.use('/api/documents',    documentRoutes);
app.use('/api/notifications', notificationRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

// ── Error handler ─────────────────────────────────────────
app.use(errorHandler);

// ── Database + Start ──────────────────────────────────────
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/propflow')
  .then(() => {
    console.log('✅ MongoDB connected');
    setupCronJobs();
    server.listen(PORT, () => console.log(`🚀 PropFlow API running on port ${PORT}`));
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

module.exports = { app, io };

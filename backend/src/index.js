require('dotenv').config();
const http = require('http');
const path = require('path');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');
const { connectDB } = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

/** Comma-separated origins or * (default). Override via SOCKET_CORS_ORIGIN in production. */
const socketCorsOrigin = process.env.SOCKET_CORS_ORIGIN || '*';
const io = new Server(server, {
  cors: {
    origin:
      socketCorsOrigin === '*'
        ? '*'
        : socketCorsOrigin.split(',').map((s) => s.trim()),
    methods: ['GET', 'POST'],
  },
});

app.set('io', io);

io.on('connection', (socket) => {
  console.log('Socket connected:', socket.id);

  socket.on('join', (userId) => {
    if (userId == null || userId === '') return;
    const room = String(userId);
    socket.join(room);
  });

  socket.on('joinAdmin', () => {
    socket.join('admin');
  });

  socket.on('disconnect', (reason) => {
    console.log('Socket disconnected:', socket.id, reason);
  });
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files (e.g. http://localhost:5000/uploads/services/filename.jpg)
const uploadsPath = path.join(__dirname, '..', 'uploads');
app.use('/uploads', express.static(uploadsPath));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Services Marketplace API' });
});

const adminRoutes = require('./routes/admin');
const providerRoutes = require('./routes/provider');
const customerRoutes = require('./routes/customer');

app.use('/api/admin', adminRoutes);
app.use('/api/provider', providerRoutes);
app.use('/api/customer', customerRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Start server after DB connection
const start = async () => {
  await connectDB();
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
    console.log('Socket.IO Connected to HTTP server');
  });
};

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const { Server } = require('socket.io');
const { MongoMemoryServer } = require('mongodb-memory-server');
require('dotenv').config();

const expertRoutes = require('./routes/expertRoutes');
const bookingRoutes = require('./routes/bookingRoutes');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Attach io to app so it can be used in controllers
app.set('io', io);

// Socket.io connection
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Routes
app.use('/api/experts', expertRoutes);
app.use('/api/bookings', bookingRoutes);

const PORT = process.env.PORT || 5000;

// Database connection & Server start
const startServer = async () => {
  try {
    let mongoUri = process.env.MONGODB_URI;

    // Use MongoDB Memory Server if no URI is provided in .env
    if (!mongoUri) {
      console.log('No MONGODB_URI found, using memory server...');
      const mongoServer = await MongoMemoryServer.create();
      mongoUri = mongoServer.getUri();
      console.log('Memory Server URI:', mongoUri);
    }

    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    // Run seed script automatically if using memory server
    if (!process.env.MONGODB_URI) {
      const seedDatabase = require('./seed');
      await seedDatabase();
    }

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err);
    process.exit(1);
  }
};

startServer();

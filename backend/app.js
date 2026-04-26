require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const cloudinary = require('./config/cloudinary');
const connectDB = require('./config/database');

const petitionRoutes = require('./routes/petitions');
const volunteerRoutes = require('./routes/volunteers');
const complaintRoutes = require('./routes/complaintRoutes');
const pollsRoutes = require('./routes/polls');
const userSyncRoutes = require('./routes/userSync');
const reportsRoutes = require('./routes/reports');
const requireDbUser = require('./middleware/requireDbUser');

const firebaseAuth = require('./middleware/firebaseAuth');

const app = express();

// Connect to database
connectDB();

// Test Cloudinary connection (runs once on startup)
(async () => {
  try {
    const res = await cloudinary.api.ping();
    console.log('Cloudinary Connected:', res.status);
  } catch (err) {
    console.error('Cloudinary connection failed:', err.message);
  }
})();

// CORS configuration
const corsOptions = {
  origin: [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://127.0.0.1:3000'
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
};

app.use(cors(corsOptions));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/user', userSyncRoutes);

// 🔐 Protected API routes (Firebase Auth)
app.use('/api/petitions', firebaseAuth, requireDbUser, petitionRoutes);
app.use('/api/volunteers', firebaseAuth, requireDbUser, volunteerRoutes);
app.use('/api/complaints', firebaseAuth, requireDbUser, complaintRoutes);
app.use('/api/polls', firebaseAuth, requireDbUser, pollsRoutes);
app.use('/api/reports', firebaseAuth, requireDbUser, reportsRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    authentication: 'Firebase Authentication (Admin SDK)'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Server error' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  await mongoose.connection.asPromise();
  console.log(
    `Database: ${
      mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
    }`
  );
});

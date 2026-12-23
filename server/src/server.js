import incidentRoutes from './routes/incidentRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import authRoutes from './routes/authRoutes.js';
import mongoose from 'mongoose';
import express from 'express';
import cors from 'cors';
import { startHealthChecker } from './services/healthChecker.js';
import { connectDB } from './config/db.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

// Test route to check the server is running
app.get('/api/health', (req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res.status(dbUp ? 200 : 503).json({
    status: dbUp ? 'ok' : 'degraded',
    database: dbUp ? 'connected' : 'disconnected',
  });
});
app.use('/api/auth', authRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/incidents', incidentRoutes);
// Runs when no route matches
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Catches errors from all routes
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((e) => e.message).join(', ');
    return res.status(400).json({ message });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: 'This record already exists' });
  }

  console.error(err);
  res.status(err.status || 500).json({
    message: err.status ? err.message : 'Something went wrong',
  });
});

// Connect to the database first, then start the server
try {
  await connectDB();
  const port = process.env.PORT || 5000;
    app.listen(port, (error) => {
    if (error) {
      console.error('Server failed to start:', error.message);
      process.exit(1);
    }
    console.log(`API running on port ${port}`);
    startHealthChecker();
  });
} catch (error) {
  console.error('Database connection failed:', error.message);
  process.exit(1);
}
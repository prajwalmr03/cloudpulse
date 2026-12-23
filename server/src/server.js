import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

// Test route to check the server is running
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Runs when no route matches
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Catches errors from all routes
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.status ? err.message : 'Something went wrong',
  });
});

// Connect to the database first, then start the server
try {
  await connectDB();
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`API running on port ${port}`));
} catch (error) {
  console.error('Database connection failed:', error.message);
  process.exit(1);
}
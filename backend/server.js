const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const bodyParser = require('body-parser');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Import routes
const recordsRouter = require('./routes/records');
const predictionsRouter = require('./routes/predictions');
const biasRouter = require('./routes/bias');
const tutorRouter = require('./routes/tutor');

// Use routes
app.use('/api/records', recordsRouter);
app.use('/api/predictions', predictionsRouter);
app.use('/api/bias', biasRouter);
app.use('/api/tutor', tutorRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'TrustEdu API is running',
    timestamp: new Date().toISOString()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: 'Welcome to TrustEdu API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      records: '/api/records',
      predictions: '/api/predictions',
      bias: '/api/bias',
      tutor: '/api/tutor'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`📚 API docs: http://localhost:${PORT}/`);
});

module.exports = app;

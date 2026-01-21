const express = require('express');
const router = express.Router();
const axios = require('axios');
const storage = require('../utils/storage');

// Detect bias in predictions
router.post('/detect', async (req, res) => {
  try {
    const { predictions, demographics } = req.body;

    if (!predictions || !demographics) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: predictions, demographics'
      });
    }

    // Call ML service for bias detection
    const mlResponse = await axios.post(
      `${process.env.ML_SERVICE_URL}/detect-bias`,
      { predictions, demographics }
    );

    const biasResult = mlResponse.data;

    // If bias detected, log it
    if (biasResult.biasDetected) {
      storage.addBiasAlert(
        'v1.0',
        biasResult.biasType,
        biasResult.severity,
        biasResult.details
      );
    }

    res.json({
      success: true,
      biasDetected: biasResult.biasDetected,
      biasType: biasResult.biasType,
      severity: biasResult.severity,
      details: biasResult.details
    });
  } catch (error) {
    console.error('Bias detection error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to detect bias',
      error: error.message
    });
  }
});

// Get all bias alerts
router.get('/alerts', (req, res) => {
  try {
    const alerts = storage.getAllBiasAlerts();
    
    res.json({
      success: true,
      count: alerts.length,
      alerts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get bias alert by ID
router.get('/alerts/:id', (req, res) => {
  try {
    const alert = storage.getBiasAlert(req.params.id);
    
    if (alert) {
      res.json({
        success: true,
        alert
      });
    } else {
      res.status(404).json({
        success: false,
        message: 'Bias alert not found'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;

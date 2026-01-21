const express = require('express');
const router = express.Router();
const axios = require('axios');
const storage = require('../utils/storage');

// Get performance prediction
router.post('/predict', async (req, res) => {
  try {
    const { studentId, features } = req.body;

    if (!studentId || !features) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: studentId, features'
      });
    }

    // Call ML service
    const mlResponse = await axios.post(
      `${process.env.ML_SERVICE_URL}/predict`,
      { features }
    );

    const prediction = mlResponse.data;

    // Store prediction
    const storedPrediction = storage.addPrediction(
      studentId,
      features,
      prediction.prediction,
      prediction.confidence,
      prediction.explanation
    );

    res.json({
      success: true,
      prediction: prediction.prediction,
      confidence: prediction.confidence,
      probability_pass: prediction.probability_pass,
      probability_fail: prediction.probability_fail,
      explanation: prediction.explanation,
      predictionId: storedPrediction.id,
      timestamp: storedPrediction.timestamp
    });
  } catch (error) {
    console.error('Prediction error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to get prediction',
      error: error.message
    });
  }
});

// Get prediction by ID
router.get('/:id', (req, res) => {
  try {
    const prediction = storage.getPrediction(req.params.id);
    
    if (prediction) {
      res.json({
        success: true,
        prediction
      });
    } else {
      res.status(404).json({
        success: false,
        message: 'Prediction not found'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get all predictions for a student
router.get('/student/:studentId', (req, res) => {
  try {
    const predictions = storage.getPredictionsByStudent(req.params.studentId);
    
    res.json({
      success: true,
      count: predictions.length,
      predictions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const storage = require('../utils/storage');

// Simple rule-based responses (can be replaced with OpenAI API later)
const getTutorResponse = (question) => {
  const q = question.toLowerCase();
  
  if (q.includes('math') || q.includes('calculus') || q.includes('algebra')) {
    return 'I can help you with math! What specific topic are you struggling with? Remember to break down complex problems into smaller steps.';
  } else if (q.includes('physics')) {
    return 'Physics can be challenging! Let\'s start with the fundamentals. What concept would you like to understand better?';
  } else if (q.includes('chemistry')) {
    return 'Chemistry is all about understanding reactions and elements. What specific topic do you need help with?';
  } else if (q.includes('study') || q.includes('tips')) {
    return 'Here are some study tips: 1) Create a schedule, 2) Take regular breaks, 3) Practice active recall, 4) Teach concepts to others. What subject are you studying?';
  } else if (q.includes('exam') || q.includes('test')) {
    return 'Exam preparation tips: Start early, review past papers, focus on weak areas, get enough sleep before the exam. Would you like subject-specific advice?';
  } else {
    return 'I\'m here to help you learn! Could you please be more specific about what you need help with? You can ask about math, science, study tips, or exam preparation.';
  }
};

// Log AI tutor interaction
router.post('/interact', (req, res) => {
  try {
    const { studentId, question } = req.body;

    if (!studentId || !question) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: studentId, question'
      });
    }

    // Generate response
    const response = getTutorResponse(question);

    // Store interaction
    const interaction = storage.addTutorInteraction(studentId, question, response);

    res.json({
      success: true,
      message: 'Interaction logged successfully',
      response,
      interactionId: interaction.id,
      timestamp: interaction.timestamp
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get tutor interaction by ID
router.get('/:id', (req, res) => {
  try {
    const interaction = storage.getTutorInteraction(req.params.id);
    
    if (interaction) {
      res.json({
        success: true,
        interaction
      });
    } else {
      res.status(404).json({
        success: false,
        message: 'Interaction not found'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get all interactions for a student
router.get('/student/:studentId', (req, res) => {
  try {
    const interactions = storage.getTutorInteractionsByStudent(req.params.studentId);
    
    res.json({
      success: true,
      count: interactions.length,
      interactions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;

const crypto = require('crypto-js');
const { v4: uuidv4 } = require('uuid');

// In-memory storage (replace with database later)
let records = [];
let predictions = [];
let biasAlerts = [];
let tutorInteractions = [];

// Hash function
function hashData(data) {
  return crypto.SHA256(JSON.stringify(data)).toString();
}

// Storage functions
const storage = {
  // Records
  addRecord: (studentId, recordType, data) => {
    const record = {
      id: uuidv4(),
      studentId,
      recordType,
      data,
      dataHash: hashData(data),
      timestamp: new Date().toISOString(),
      verified: true
    };
    records.push(record);
    return record;
  },

  getRecord: (id) => {
    return records.find(r => r.id === id);
  },

  getRecordsByStudent: (studentId) => {
    return records.filter(r => r.studentId === studentId);
  },

  getAllRecords: () => {
    return records;
  },

  verifyRecord: (id, data) => {
    const record = records.find(r => r.id === id);
    if (!record) return { valid: false, message: 'Record not found' };
    
    const computedHash = hashData(data);
    const isValid = computedHash === record.dataHash;
    
    return { 
      valid: isValid, 
      message: isValid ? 'Record is valid' : 'Record has been tampered with',
      originalHash: record.dataHash,
      computedHash
    };
  },

  // Predictions
  addPrediction: (studentId, features, prediction, confidence, explanation) => {
    const pred = {
      id: uuidv4(),
      studentId,
      features,
      prediction,
      confidence,
      explanation,
      timestamp: new Date().toISOString()
    };
    predictions.push(pred);
    return pred;
  },

  getPrediction: (id) => {
    return predictions.find(p => p.id === id);
  },

  getPredictionsByStudent: (studentId) => {
    return predictions.filter(p => p.studentId === studentId);
  },

  getAllPredictions: () => {
    return predictions;
  },

  // Bias Alerts
  addBiasAlert: (modelVersion, biasType, severity, details) => {
    const alert = {
      id: uuidv4(),
      modelVersion,
      biasType,
      severity,
      details,
      timestamp: new Date().toISOString()
    };
    biasAlerts.push(alert);
    return alert;
  },

  getBiasAlert: (id) => {
    return biasAlerts.find(a => a.id === id);
  },

  getAllBiasAlerts: () => {
    return biasAlerts;
  },

  // Tutor Interactions
  addTutorInteraction: (studentId, question, response) => {
    const interaction = {
      id: uuidv4(),
      studentId,
      question,
      response,
      timestamp: new Date().toISOString()
    };
    tutorInteractions.push(interaction);
    return interaction;
  },

  getTutorInteraction: (id) => {
    return tutorInteractions.find(i => i.id === id);
  },

  getTutorInteractionsByStudent: (studentId) => {
    return tutorInteractions.filter(i => i.studentId === studentId);
  },

  getAllTutorInteractions: () => {
    return tutorInteractions;
  },

  // Stats
  getStats: () => {
    return {
      totalRecords: records.length,
      totalPredictions: predictions.length,
      totalBiasAlerts: biasAlerts.length,
      totalTutorInteractions: tutorInteractions.length
    };
  }
};

module.exports = storage;

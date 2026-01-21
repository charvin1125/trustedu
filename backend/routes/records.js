const express = require('express');
const router = express.Router();
const storage = require('../utils/storage');

// Add a new learning record
router.post('/add', (req, res) => {
  try {
    const { studentId, recordType, data } = req.body;

    if (!studentId || !recordType || !data) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: studentId, recordType, data'
      });
    }

    const record = storage.addRecord(studentId, recordType, data);

    res.json({
      success: true,
      message: 'Record added successfully',
      record: {
        id: record.id,
        studentId: record.studentId,
        recordType: record.recordType,
        dataHash: record.dataHash,
        timestamp: record.timestamp
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get a record by ID
router.get('/:id', (req, res) => {
  try {
    const record = storage.getRecord(req.params.id);
    
    if (record) {
      res.json({
        success: true,
        record
      });
    } else {
      res.status(404).json({
        success: false,
        message: 'Record not found'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get all records for a student
router.get('/student/:studentId', (req, res) => {
  try {
    const records = storage.getRecordsByStudent(req.params.studentId);
    
    res.json({
      success: true,
      count: records.length,
      records
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get all records
router.get('/', (req, res) => {
  try {
    const records = storage.getAllRecords();
    
    res.json({
      success: true,
      count: records.length,
      records
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Verify record integrity
router.post('/verify', (req, res) => {
  try {
    const { recordId, data } = req.body;
    
    if (!recordId || !data) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: recordId, data'
      });
    }

    const result = storage.verifyRecord(recordId, data);
    
    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;

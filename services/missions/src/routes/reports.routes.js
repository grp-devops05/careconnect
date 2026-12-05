const express = require('express');
const { authMiddleware, authorize } = require('../middleware/auth');
const { createReport, getReports } = require('../controllers/reports-controller');

const router = express.Router();

router.post('/', authMiddleware, authorize('secretary', 'admin'), createReport);
router.get('/', authMiddleware, authorize('treasurer', 'secretary', 'admin'), getReports);

module.exports = router;

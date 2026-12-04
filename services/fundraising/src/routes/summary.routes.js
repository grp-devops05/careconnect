const express = require('express');
const { authMiddleware, authorize } = require('../middleware/auth');
const { getSummary } = require('../controllers/summary-controller');

const router = express.Router();

router.get('/', authMiddleware, authorize('treasurer', 'secretary', 'admin'), getSummary);

module.exports = router;

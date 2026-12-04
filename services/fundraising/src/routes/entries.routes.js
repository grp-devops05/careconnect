const express = require('express');
const { authMiddleware, authorize } = require('../middleware/auth');
const { createEntry, getEntries } = require('../controllers/entries-controller');

const router = express.Router();

router.post('/', authMiddleware, authorize('treasurer', 'admin'), createEntry);
router.get('/', authMiddleware, authorize('treasurer', 'secretary', 'admin'), getEntries);

module.exports = router;

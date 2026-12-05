const express = require('express');
const { authMiddleware, authorize } = require('../middleware/auth');
const { getSite, updateSite } = require('../controllers/site-controller');

const router = express.Router();

router.get('/', getSite);
router.patch('/', authMiddleware, authorize('admin'), updateSite);

module.exports = router;

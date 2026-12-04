const express = require('express');
const { register, login, me } = require('../controllers/auth-controller');
const { authMiddleware, authorize } = require('../middleware/auth');
const router = express.Router();

router.post('/register', authMiddleware, authorize('admin'), register);
router.post('/login', login);
router.get('/', me);

module.exports = router

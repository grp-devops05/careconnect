const express = require('express');
const { authMiddleware, authorize } = require('../middleware/auth');
const {
  createMission, getMissions, getMissionById, updateMission,
} = require('../controllers/missions-controller');

const router = express.Router();

router.post('/', authMiddleware, authorize('secretary', 'admin'), createMission);
router.get('/', authMiddleware, authorize('treasurer', 'secretary', 'admin'), getMissions);
router.get('/:id', authMiddleware, authorize('treasurer', 'secretary', 'admin'), getMissionById);
router.patch('/:id', authMiddleware, authorize('secretary', 'admin'), updateMission);

module.exports = router;

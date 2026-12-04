const express = require('express');
const { authMiddleware, authorize } = require('../middleware/auth');
const {
  createCampaign, getCampaigns, getCampaignById, updateCampaign,
} = require('../controllers/campaigns-controller');

const router = express.Router();

router.post('/', authMiddleware, authorize('treasurer', 'admin'), createCampaign);
router.get('/', authMiddleware, authorize('treasurer', 'secretary', 'admin'), getCampaigns);
router.get('/:id', authMiddleware, authorize('treasurer', 'secretary', 'admin'), getCampaignById);
router.patch('/:id', authMiddleware, authorize('treasurer', 'admin'), updateCampaign);

module.exports = router;

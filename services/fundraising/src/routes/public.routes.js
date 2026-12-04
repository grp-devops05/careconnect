const express = require('express');
const { getPublicCampaigns } = require('../controllers/campaigns-controller');

const router = express.Router();

router.get('/campaigns', getPublicCampaigns);

module.exports = router;

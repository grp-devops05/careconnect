const express = require('express');
const { getPublicMissions } = require('../controllers/missions-controller');

const router = express.Router();

router.get('/missions', getPublicMissions);

module.exports = router;

const express = require('express');
const router = express.Router();
const premiumController = require('../controllers/premiumController');
const requireAuth = require('../middleware/requireAuth');

router.get('/leaderboard', requireAuth, premiumController.getUserLeaderboard);

module.exports = router;

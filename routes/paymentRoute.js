const express = require('express');
const paymentController = require('../controllers/paymentController');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();

router.post('/premiummembership', requireAuth, paymentController.processPayment);
router.post('/updatetransactionstatus', requireAuth, paymentController.getPaymentStatus);

module.exports = router;

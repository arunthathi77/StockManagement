const express = require('express');
const router = express.Router();
const { getAllPayments, updatePaymentStatus, getPaymentStats } = require('../controllers/paymentController');
const { authenticateToken, requireOwner } = require('../middleware/auth');

router.use(authenticateToken, requireOwner);

router.get('/stats', getPaymentStats);
router.get('/', getAllPayments);
router.put('/:id', updatePaymentStatus);

module.exports = router;

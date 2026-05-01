const express = require('express');
const router = express.Router();
const { getAllOrders, getOrderById, acceptOrder, cancelOrder, getOrderStats } = require('../controllers/orderController');
const { authenticateToken, requireOwner } = require('../middleware/auth');

router.use(authenticateToken, requireOwner);

router.get('/stats', getOrderStats);
router.get('/', getAllOrders);
router.get('/:id', getOrderById);
router.put('/:id/accept', acceptOrder);
router.put('/:id/cancel', cancelOrder);

module.exports = router;

const express = require('express');
const router = express.Router();
const { getAllPrices, updatePrice } = require('../controllers/priceController');
const { authenticateToken, requireOwner } = require('../middleware/auth');

router.use(authenticateToken, requireOwner);

router.get('/', getAllPrices);
router.put('/:id', updatePrice);

module.exports = router;

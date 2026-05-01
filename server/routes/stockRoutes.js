const express = require('express');
const router = express.Router();
const { getAllProducts, getProductById, addProduct, updateProduct, deleteProduct, getStockStats } = require('../controllers/stockController');
const { authenticateToken, requireOwner } = require('../middleware/auth');

router.use(authenticateToken, requireOwner);

router.get('/stats', getStockStats);
router.get('/', getAllProducts);
router.get('/:id', getProductById);
router.post('/', addProduct);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);

module.exports = router;

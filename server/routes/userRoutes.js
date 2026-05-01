const express = require('express');
const router = express.Router();
const { getAllUsers, toggleBlockUser, getReports, getUserStats } = require('../controllers/userController');
const { authenticateToken, requireOwner } = require('../middleware/auth');

router.use(authenticateToken, requireOwner);

router.get('/stats', getUserStats);
router.get('/', getAllUsers);
router.put('/:id/block', toggleBlockUser);
router.get('/reports', getReports);

module.exports = router;

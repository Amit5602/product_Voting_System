const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const protect = require('../middleware/auth');
router.post('/register', adminController.registerAdmin);
router.post('/login', adminController.loginAdmin);
router.get('/profile', protect, adminController.getProfile);
router.get('/analytics', protect, adminController.getAnalytics);

module.exports = router;

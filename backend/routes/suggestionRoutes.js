const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const userAuth = require('../middleware/userAuth');
const adminProtect = require('../middleware/auth');
const suggestionController = require('../controllers/suggestionController');

// User endpoints
router.post('/', userAuth, upload.array('images', 5), suggestionController.createSuggestion);
router.get('/my', userAuth, suggestionController.getMySuggestions);

// Admin endpoints
router.get('/', adminProtect, suggestionController.listSuggestions);
router.put('/:id', adminProtect, suggestionController.updateSuggestion);

module.exports = router;



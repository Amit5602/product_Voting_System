const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const userAuth = require('../middleware/userAuth');

// Add a new comment (requires authentication)
router.post('/', userAuth, commentController.addComment);

// Get all comments for a specific product
router.get('/:productId', commentController.getComments);

module.exports = router;

const Comment = require('../models/comment');
const Product = require('../models/product');

const addComment = async (req, res) => {
    try {
        const { productId, comment } = req.body;
        const userId = req.user.userId;

        if (!comment || comment.trim() === '') {
            return res.status(400).json({ message: 'Comment cannot be empty' });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        const newComment = new Comment({
            user: userId,
            product: productId,
            comment: comment.trim()
        });

        await newComment.save();

        // Populate user info before returning
        const populatedComment = await Comment.findById(newComment._id).populate('user', 'name');

        res.status(201).json({
            message: 'Comment added successfully',
            comment: populatedComment
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getComments = async (req, res) => {
    try {
        const { productId } = req.params;

        const comments = await Comment.find({ product: productId })
            .populate('user', 'name')
            .sort({ createdAt: -1 });

        res.json(comments);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    addComment,
    getComments
};

const Vote = require('../models/vote');
const Product = require('../models/product');
const AnalyticsEvent = require('../models/analytics');
const { isAnalyticsEnabled } = require('../config/flags');
const voteProduct = async (req, res) => {
  try {
    const { productId, voteType, comment, rating } = req.body;
    const userId = req.user.userId;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    if (product.status !== 'voting') {
      return res.status(400).json({ message: 'Product is not in voting phase' });
    }
    const existingVote = await Vote.findOne({ user: userId, product: productId });
    if (existingVote) {
      const oldVoteType = existingVote.voteType;
      existingVote.voteType = voteType;
      existingVote.comment = comment || existingVote.comment;
      existingVote.rating = rating || existingVote.rating;
      await existingVote.save();
      if (oldVoteType !== voteType) {
        if (oldVoteType === 'upvote') {
          product.upvotes -= 1;
          product.downvotes += 1;
        } else {
          product.upvotes += 1;
          product.downvotes -= 1;
        }
      }
    } else {
      const vote = new Vote({
        user: userId,
        product: productId,
        voteType,
        comment,
        rating
      });
      await vote.save();
      if (voteType === 'upvote') {
        product.upvotes += 1;
      } else {
        product.downvotes += 1;
      }
      product.totalVotes += 1;
    }
    const allVotes = await Vote.find({ product: productId, rating: { $exists: true } });
    if (allVotes.length > 0) {
      const totalRating = allVotes.reduce((sum, vote) => sum + vote.rating, 0);
      product.averageRating = totalRating / allVotes.length;
    }
    await product.save();

    // Analytics: record vote (feature-flagged)
    if (isAnalyticsEnabled()) {
      try {
        await AnalyticsEvent.create({
          type: 'vote',
          user: userId,
          product: productId,
          metadata: { voteType, rating, commentExists: Boolean(comment) },
          ip: req.ip,
          userAgent: req.headers['user-agent']
        });
      } catch (e) {}
    }

    // Realtime: emit product vote update
    try {
      const io = req.app.get('io');
      if (io) {
        io.emit('product:voted', {
          productId,
          upvotes: product.upvotes,
          downvotes: product.downvotes,
          totalVotes: product.totalVotes,
          averageRating: product.averageRating
        });
      }
    } catch (e) {
      // non-blocking
    }

    const populatedVote = await Vote.findOne({ user: userId, product: productId }).populate('user', 'name');
    res.json({
      message: 'Vote recorded successfully',
      vote: populatedVote
    });
  } catch (error) {
    console.error("VOTE_API_ERROR_THROWN:", error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
const removeVote = async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user.userId;
    const vote = await Vote.findOne({ user: userId, product: productId });
    if (!vote) {
      return res.status(404).json({ message: 'Vote not found' });
    }
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    if (vote.voteType === 'upvote') {
      product.upvotes -= 1;
    } else {
      product.downvotes -= 1;
    }
    product.totalVotes -= 1;
    const remainingVotes = await Vote.find({ product: productId, rating: { $exists: true } });
    if (remainingVotes.length > 0) {
      const totalRating = remainingVotes.reduce((sum, v) => sum + v.rating, 0);
      product.averageRating = totalRating / remainingVotes.length;
    } else {
      product.averageRating = 0;
    }
    await product.save();
    await Vote.findByIdAndDelete(vote._id);

    // Analytics: record vote removal (feature-flagged)
    if (isAnalyticsEnabled()) {
      try {
        await AnalyticsEvent.create({
          type: 'vote_removed',
          user: userId,
          product: productId,
          metadata: {},
          ip: req.ip,
          userAgent: req.headers['user-agent']
        });
      } catch (e) {}
    }

    // Realtime: emit product vote update
    try {
      const io = req.app.get('io');
      if (io) {
        io.emit('product:voted', {
          productId,
          upvotes: product.upvotes,
          downvotes: product.downvotes,
          totalVotes: product.totalVotes,
          averageRating: product.averageRating
        });
      }
    } catch (e) {}

    res.json({ message: 'Vote removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
const getUserVotes = async (req, res) => {
  try {
    const votes = await Vote.find({ user: req.user.userId })
      .populate('product', 'name description images upvotes downvotes totalVotes')
      .sort({ createdAt: -1 });
    res.json(votes);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
const getProductVotes = async (req, res) => {
  try {
    const { productId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const votes = await Vote.find({ product: productId })
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    const totalVotes = await Vote.countDocuments({ product: productId });
    res.json({
      votes,
      totalPages: Math.ceil(totalVotes / limit),
      currentPage: page,
      totalVotes
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
const getVoteStats = async (req, res) => {
  try {
    const { productId } = req.params;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    const voteStats = {
      upvotes: product.upvotes,
      downvotes: product.downvotes,
      totalVotes: product.totalVotes,
      averageRating: product.averageRating,
      votePercentage: product.votePercentage
    };
    res.json(voteStats);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
const getCategoryVoteStats = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const products = await Product.find({ category: categoryId });
    const productIds = products.map(p => p._id);
    const votes = await Vote.find({ product: { $in: productIds } })
      .populate('product', 'name category subcategory')
      .populate('user', 'name');
    const totalVotes = votes.length;
    const upvotes = votes.filter(v => v.voteType === 'upvote').length;
    const downvotes = votes.filter(v => v.voteType === 'downvote').length;
    const subcategoryStats = {};
    votes.forEach(vote => {
      const subcategory = vote.product.subcategory?.title || 'No Subcategory';
      if (!subcategoryStats[subcategory]) {
        subcategoryStats[subcategory] = {
          upvotes: 0,
          downvotes: 0,
          totalVotes: 0,
          products: new Set()
        };
      }
      subcategoryStats[subcategory].upvotes += vote.voteType === 'upvote' ? 1 : 0;
      subcategoryStats[subcategory].downvotes += vote.voteType === 'downvote' ? 1 : 0;
      subcategoryStats[subcategory].totalVotes += 1;
      subcategoryStats[subcategory].products.add(vote.product._id.toString());
    });
    Object.keys(subcategoryStats).forEach(key => {
      subcategoryStats[key].products = subcategoryStats[key].products.size;
    });
    res.json({
      categoryId,
      totalVotes,
      upvotes,
      downvotes,
      votePercentage: totalVotes > 0 ? ((upvotes / totalVotes) * 100).toFixed(1) : 0,
      subcategoryBreakdown: subcategoryStats,
      totalProducts: products.length
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
const getSubcategoryVoteStats = async (req, res) => {
  try {
    const { subcategoryId } = req.params;
    const products = await Product.find({ subcategory: subcategoryId });
    const productIds = products.map(p => p._id);
    const votes = await Vote.find({ product: { $in: productIds } })
      .populate('product', 'name category subcategory')
      .populate('user', 'name');
    const totalVotes = votes.length;
    const upvotes = votes.filter(v => v.voteType === 'upvote').length;
    const downvotes = votes.filter(v => v.voteType === 'downvote').length;
    res.json({
      subcategoryId,
      totalVotes,
      upvotes,
      downvotes,
      votePercentage: totalVotes > 0 ? ((upvotes / totalVotes) * 100).toFixed(1) : 0,
      totalProducts: products.length
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
const getProductVotingBreakdown = async (req, res) => {
  try {
    const { productId } = req.params;
    const product = await Product.findById(productId)
      .populate('category', 'title')
      .populate('subcategory', 'title');
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    const votes = await Vote.find({ product: productId })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    const categoryStats = await getCategoryVoteStats({ params: { categoryId: product.category._id } }, { json: () => {} });
    const subcategoryStats = await getSubcategoryVoteStats({ params: { subcategoryId: product.subcategory._id } }, { json: () => {} });
    res.json({
      product: {
        id: product._id,
        name: product.name,
        category: product.category.title,
        subcategory: product.subcategory.title,
        upvotes: product.upvotes,
        downvotes: product.downvotes,
        totalVotes: product.totalVotes,
        averageRating: product.averageRating,
        votePercentage: product.votePercentage
      },
      recentVotes: votes.slice(0, 10), 
      categoryStats: categoryStats,
      subcategoryStats: subcategoryStats,
      votingBreakdown: {
        byVoteType: {
          upvotes: votes.filter(v => v.voteType === 'upvote').length,
          downvotes: votes.filter(v => v.voteType === 'downvote').length
        },
        byRating: {
          '5-star': votes.filter(v => v.rating === 5).length,
          '4-star': votes.filter(v => v.rating === 4).length,
          '3-star': votes.filter(v => v.rating === 3).length,
          '2-star': votes.filter(v => v.rating === 2).length,
          '1-star': votes.filter(v => v.rating === 1).length
        }
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
module.exports = {
  voteProduct,
  removeVote,
  getUserVotes,
  getProductVotes,
  getVoteStats,
  getCategoryVoteStats,
  getSubcategoryVoteStats,
  getProductVotingBreakdown
};

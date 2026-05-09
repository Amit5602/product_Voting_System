const Product = require('../models/product');
const Vote = require('../models/vote');
const createProduct = async (req, res) => {
  try {
    const productData = {
      ...req.body,
      company: req.user.userId
    };
    const product = new Product(productData);
    await product.save();
    res.status(201).json({
      message: 'Product created successfully',
      product
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
const getAllProducts = async (req, res) => {
  try {
    const { status, category, sortBy = 'createdAt', order = 'desc' } = req.query;
    let query = { isActive: true };
    if (status) query.status = status;
    if (category) query.category = category;
    const sortOptions = {};
    if (sortBy === 'most-voted') {
      sortOptions.totalVotes = -1;
      sortOptions.upvotes = -1; // secondary sort
    } else if (sortBy === 'oldest') {
      sortOptions.createdAt = 1;
    } else {
      // default to newest
      sortOptions.createdAt = -1;
    }
    const products = await Product.find(query)
      .populate('category', 'title')
      .populate('subcategory', 'title')
      .populate('company', 'name companyName')
      .sort(sortOptions);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
const getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'title')
      .populate('subcategory', 'title')
      .populate('company', 'name companyName');
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    if (product.company.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this product' });
    }
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('category', 'title')
      .populate('subcategory', 'title')
      .populate('company', 'name companyName');
    res.json({
      message: 'Product updated successfully',
      product: updatedProduct
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    if (product.company.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this product' });
    }
    product.isActive = false;
    await product.save();
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
const getCompanyProducts = async (req, res) => {
  try {
    const products = await Product.find({
      company: req.user.userId,
      isActive: true
    })
      .populate('category', 'title')
      .populate('subcategory', 'title')
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
const getTrendingProducts = async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // Aggregate votes from the last 7 days
    const trendingList = await Vote.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: '$product',
          recentActivityScore: { $sum: 1 } // count of recent votes
        }
      },
      {
        $sort: { recentActivityScore: -1 }
      },
      {
        $limit: 5 // Top 5 trending products
      }
    ]);

    // Fetch the complete product documents for these 5
    const productIds = trendingList.map(item => item._id);
    const populatedProducts = await Product.find({
      _id: { $in: productIds },
      isActive: true
    })
      .populate('category', 'title')
      .populate('subcategory', 'title')
      .populate('company', 'name companyName');

    // Formatting the response and calculating final trending score
    const results = trendingList.map(trendingItem => {
      const productDoc = populatedProducts.find(p => p._id.toString() === trendingItem._id.toString());
      if (!productDoc) return null;

      const productData = productDoc.toObject();
      return {
        ...productData,
        recentActivityScore: trendingItem.recentActivityScore,
        trendingScore: (productData.totalVotes || 0) + trendingItem.recentActivityScore
      };
    }).filter(item => item !== null)
      .sort((a, b) => b.trendingScore - a.trendingScore);

    res.json(results);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
const getProductsBySubcategory = async (req, res) => {
  try {
    const { subcategoryId } = req.params;
    const products = await Product.find({ subcategory: subcategoryId, isActive: true })
      .populate('category', 'title')
      .populate('subcategory', 'title')
      .populate('company', 'name companyName')
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
const getProductsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const products = await Product.find({ category: categoryId, isActive: true })
      .populate('category', 'title')
      .populate('subcategory', 'title')
      .populate('company', 'name companyName')
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getLeaderboard = async (req, res) => {
  try {
    const leaderboard = await Vote.aggregate([
      {
        $group: {
          _id: '$product',
          totalVotes: { $sum: 1 }
        }
      },
      {
        $sort: { totalVotes: -1 }
      },
      {
        $limit: 10
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      {
        $unwind: '$product'
      },
      {
        $lookup: {
          from: 'categories',
          localField: 'product.category',
          foreignField: '_id',
          as: 'category'
        }
      },
      {
        $unwind: '$category'
      },
      {
        $project: {
          _id: 0,
          productId: '$_id',
          name: '$product.name',
          category: '$category.title',
          image: { $arrayElemAt: ['$product.images', 0] },
          totalVotes: 1
        }
      }
    ]);
    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const searchProducts = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.json([]);
    }

    const searchRegex = new RegExp(q, 'i');

    const results = await Product.aggregate([
      {
        $match: { isActive: true }
      },
      {
        $lookup: {
          from: 'categories',
          localField: 'category',
          foreignField: '_id',
          as: 'categoryInfo'
        }
      },
      {
        $unwind: '$categoryInfo'
      },
      {
        $match: {
          $or: [
            { name: { $regex: searchRegex } },
            { 'categoryInfo.title': { $regex: searchRegex } }
          ]
        }
      },
      {
        $project: {
          name: 1,
          description: 1,
          price: 1,
          images: 1,
          status: 1,
          upvotes: 1,
          downvotes: 1,
          totalVotes: 1,
          votePercentage: 1,
          category: '$categoryInfo.title',
          company: 1
        }
      }
    ]);

    // Populate company manually since aggregate lookup/unwind might be complex with existing references
    const populatedResults = await Product.populate(results, {
      path: 'company',
      select: 'name companyName'
    });

    res.json(populatedResults);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProduct,
  updateProduct,
  deleteProduct,
  getCompanyProducts,
  getTrendingProducts,
  getProductsBySubcategory,
  getProductsByCategory,
  getLeaderboard,
  searchProducts,
  aiSearchProducts: async (req, res) => {
    try {
      const { q } = req.query;
      if (!q) return res.json([]);

      const searchTerms = q.toLowerCase().split(' ').filter(t => t.length > 2);
      const searchRegex = new RegExp(q, 'i');

      // AI-Like logic: Search name, description, and features with relevance weighting
      const results = await Product.find({ isActive: true })
        .populate('category', 'title')
        .populate('company', 'name companyName');

      const scoredResults = results.map(product => {
        let score = 0;
        const name = product.name.toLowerCase();
        const desc = product.description.toLowerCase();
        
        // Literal match (High weight)
        if (name.includes(q.toLowerCase())) score += 10;
        if (desc.includes(q.toLowerCase())) score += 5;

        // Individual term matches
        searchTerms.forEach(term => {
          if (name.includes(term)) score += 3;
          if (desc.includes(term)) score += 1;
        });

        // Feature matches
        if (product.features) {
          product.features.forEach(f => {
            if (f.toLowerCase().includes(q.toLowerCase())) score += 4;
          });
        }

        return { product, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(item => item.product);

      res.json(scoredResults);
    } catch (error) {
      res.status(500).json({ message: 'AI Search Error', error: error.message });
    }
  }
};

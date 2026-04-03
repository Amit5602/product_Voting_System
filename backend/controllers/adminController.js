const Admin = require('../models/admin');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const Product = require('../models/product');
const Vote = require('../models/vote');
const Category = require('../models/category');

exports.registerAdmin = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({ message: 'Admin already exists' });
    }
    const admin = await Admin.create({ name, email, password });
    const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.status(201).json({
      _id: admin._id,
      name: admin.name,
      email: admin.email,
      token,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.loginAdmin = async (req, res) => {
  const { email, password } = req.body;
  try {
    const admin = await Admin.findOne({ email });
    if (!admin || !(await admin.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({
      _id: admin._id,
      name: admin.name,
      email: admin.email,
      token,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProfile = async (req, res) => {
  const admin = await Admin.findById(req.admin.id).select('-password');
  res.json(admin);
};

exports.getAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalVotes = await Vote.countDocuments();

    const topProducts = await Product.find()
      .sort({ totalVotes: -1 })
      .limit(5)
      .select('name totalVotes category');

    const votesByCategory = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          votes: { $sum: '$totalVotes' }
        }
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'categoryInfo'
        }
      },
      {
        $unwind: { path: '$categoryInfo', preserveNullAndEmptyArrays: true }
      },
      {
        $project: {
          _id: 1,
          name: '$categoryInfo.title',
          votes: 1
        }
      },
      {
        $sort: { votes: -1 }
      }
    ]);

    const formattedVotesByCategory = votesByCategory.map(item => ({
      name: item.name || 'Uncategorized',
      votes: item.votes
    }));

    res.json({
      totalUsers,
      totalProducts,
      totalVotes,
      topProducts,
      votesByCategory: formattedVotesByCategory
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching analytics data', error: error.message });
  }
};
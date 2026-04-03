const Suggestion = require('../models/suggestion');
const Category = require('../models/category');
const Subcategory = require('../models/subcategory');

// Create a new suggestion (user)
const createSuggestion = async (req, res) => {
  try {
    const { title, description, category, subcategory } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }

    if (category) {
      const cat = await Category.findById(category);
      if (!cat) return res.status(400).json({ message: 'Invalid category' });
    }

    if (subcategory) {
      const sub = await Subcategory.findById(subcategory);
      if (!sub) return res.status(400).json({ message: 'Invalid subcategory' });
    }

    const images = (req.files || []).map((f) => `/uploads/${f.filename}`);

    const suggestion = await Suggestion.create({
      user: req.user.userId,
      category: category || undefined,
      subcategory: subcategory || undefined,
      title,
      description,
      images
    });

    res.status(201).json({ message: 'Suggestion submitted', suggestion });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get current user's suggestions
const getMySuggestions = async (req, res) => {
  try {
    const suggestions = await Suggestion.find({ user: req.user.userId })
      .populate('category', 'title')
      .populate('subcategory', 'title')
      .sort({ createdAt: -1 });
    res.json(suggestions);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin: list all suggestions with filters
const listSuggestions = async (req, res) => {
  try {
    const { status, category, subcategory } = req.query;
    const query = {};
    if (status) query.status = status;
    if (category) query.category = category;
    if (subcategory) query.subcategory = subcategory;
    const suggestions = await Suggestion.find(query)
      .populate('user', 'name email')
      .populate('category', 'title')
      .populate('subcategory', 'title')
      .sort({ createdAt: -1 });
    res.json(suggestions);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin: update suggestion status/notes
const updateSuggestion = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;
    const allowed = ['new', 'reviewing', 'planned', 'rejected', 'launched'];
    const update = {};
    if (status) {
      if (!allowed.includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
      }
      update.status = status;
    }
    if (typeof adminNotes === 'string') update.adminNotes = adminNotes;

    const suggestion = await Suggestion.findByIdAndUpdate(id, update, { new: true })
      .populate('user', 'name email')
      .populate('category', 'title')
      .populate('subcategory', 'title');
    if (!suggestion) return res.status(404).json({ message: 'Suggestion not found' });
    res.json({ message: 'Suggestion updated', suggestion });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createSuggestion,
  getMySuggestions,
  listSuggestions,
  updateSuggestion
};



const Category = require('../models/category');
const { ALLOWED_CATEGORIES } = require('../config/constants');
exports.createCategory = async (req, res) => {
    try {
        const { title, description } = req.body;
        if (!ALLOWED_CATEGORIES.includes(String(title).toLowerCase())) {
            return res.status(400).json({ message: `Only categories allowed: ${ALLOWED_CATEGORIES.join(', ')}` });
        }
        const image = req.file ? req.file.filename : null;
        const category = new Category({
            title,
            description,
            image
        });
        await category.save();
        res.status(201).json(category);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.getCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({ createdAt: -1 });
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.getCategoryById = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }
        res.json(category);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.updateCategory = async (req, res) => {
    try {
        const { title, description } = req.body;
        if (title && !ALLOWED_CATEGORIES.includes(String(title).toLowerCase())) {
            return res.status(400).json({ message: `Only categories allowed: ${ALLOWED_CATEGORIES.join(', ')}` });
        }
        const image = req.file ? req.file.filename : undefined;
        const updateData = { title, description };
        if (image) updateData.image = image;
        const category = await Category.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        );
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }
        res.json(category);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.deleteCategory = async (req, res) => {
    try {
        const category = await Category.findByIdAndDelete(req.params.id);
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }
        res.json({ message: 'Category deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
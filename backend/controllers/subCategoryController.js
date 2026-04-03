const Subcategory = require('../models/subcategory');
const Category = require('../models/category');
exports.createSubcategory = async (req, res) => {
    try {
        const { title, description, categoryId } = req.body;
        const image = req.file ? req.file.filename : null;
        const category = await Category.findById(categoryId);
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }
        const subcategory = new Subcategory({
            title,
            description,
            image,
            categoryId
        });
        await subcategory.save();
        res.status(201).json(subcategory);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.getSubcategories = async (req, res) => {
    try {
        const { categoryId } = req.query;
        let query = {};
        if (categoryId) {
            query.categoryId = categoryId;
        }
        const subcategories = await Subcategory.find(query)
            .populate('categoryId', 'title')
            .sort({ createdAt: -1 });
        res.json(subcategories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.updateSubcategory = async (req, res) => {
    try {
        const { title, description, categoryId } = req.body;
        const image = req.file ? req.file.filename : undefined;
        const updateData = { title, description };
        if (image) updateData.image = image;
        if (categoryId) updateData.categoryId = categoryId;
        const subcategory = await Subcategory.findByIdAndUpdate(
            req.params.id, 
            updateData, 
            { new: true }
        ).populate('categoryId', 'title');
        if (!subcategory) {
            return res.status(404).json({ message: 'Subcategory not found' });
        }
        res.json(subcategory);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.getSubcategoryById = async (req, res) => {
    try {
        const subcategory = await Subcategory.findById(req.params.id)
            .populate('categoryId', 'title');
        if (!subcategory) {
            return res.status(404).json({ message: 'Subcategory not found' });
        }
        res.json(subcategory);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.deleteSubcategory = async (req, res) => {
    try {
        const subcategory = await Subcategory.findByIdAndDelete(req.params.id);
        if (!subcategory) {
            return res.status(404).json({ message: 'Subcategory not found' });
        }
        res.json({ message: 'Subcategory deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
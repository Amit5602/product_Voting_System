const express = require('express');
const router = express.Router();
const subcategoryController = require('../controllers/subCategoryController');
const upload = require('../middleware/upload');
const protect = require('../middleware/auth');
const adminHeavyOnly = require('../middleware/featureFlag');
router.get('/', subcategoryController.getSubcategories);
// fetch subcategories by category id (public)
router.get('/category/:categoryId', async (req, res, next) => {
  req.query.categoryId = req.params.categoryId;
  return subcategoryController.getSubcategories(req, res, next);
});
router.get('/:id', subcategoryController.getSubcategoryById);
router.use(protect);
router.post('/create', adminHeavyOnly, upload.single('image'), subcategoryController.createSubcategory);
router.put('/update/:id', adminHeavyOnly, upload.single('image'), subcategoryController.updateSubcategory);
router.delete('/delete/:id', adminHeavyOnly, subcategoryController.deleteSubcategory);
module.exports = router;

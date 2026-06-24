const express = require('express');
const { basicAdminAuth } = require('../middleware/auth');
const {
  searchProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');

const router = express.Router();

router.get('/search', searchProducts);
router.get('/product/:id', getProductById);
router.post('/products', basicAdminAuth, createProduct);
router.put('/product/:id', basicAdminAuth, updateProduct);
router.delete('/product/:id', basicAdminAuth, deleteProduct);

module.exports = router;

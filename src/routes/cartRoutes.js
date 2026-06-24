const express = require('express');
const { tokenAuth } = require('../middleware/auth');
const {
  calculateAnonymousCart,
  getPersistentCart,
  putCartItem,
  updateCartItemByProductId,
  deleteCartItem
} = require('../controllers/cartController');

const router = express.Router();

router.post('/cart', calculateAnonymousCart);
router.get('/cart', tokenAuth, getPersistentCart);
router.put('/cart/items', tokenAuth, putCartItem);
router.put('/cart/items/:productId', tokenAuth, updateCartItemByProductId);
router.delete('/cart/items/:productId', tokenAuth, deleteCartItem);

module.exports = router;

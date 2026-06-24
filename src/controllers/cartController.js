const {
  calculateCartSummary,
  getUserCartItems,
  upsertUserCartItem,
  removeUserCartItem
} = require('../services/cartService');

async function calculateAnonymousCart(req, res, next) {
  try {
    const { items = [], couponCode = '' } = req.body;
    const summary = await calculateCartSummary(items, couponCode);
    return res.status(200).json({ success: true, data: summary });
  } catch (error) {
    next(error);
  }
}

async function getPersistentCart(req, res, next) {
  try {
    const items = await getUserCartItems(req.user.id);
    const summary = await calculateCartSummary(items, req.query.couponCode || '');
    return res.status(200).json({ success: true, data: summary });
  } catch (error) {
    next(error);
  }
}

async function putCartItem(req, res, next) {
  try {
    const productId = Number.parseInt(req.body.productId, 10);
    const qty = Number.parseInt(req.body.qty, 10);

    if (!Number.isInteger(productId) || productId < 1 || !Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ success: false, error: 'productId e qty devem ser números válidos.' });
    }

    const items = await upsertUserCartItem(req.user.id, productId, qty);
    const summary = await calculateCartSummary(items);
    return res.status(200).json({ success: true, data: summary });
  } catch (error) {
    next(error);
  }
}

async function updateCartItemByProductId(req, res, next) {
  try {
    const productId = Number.parseInt(req.params.productId, 10);
    const qty = Number.parseInt(req.body.qty, 10);

    if (!Number.isInteger(productId) || productId < 1 || !Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ success: false, error: 'productId e qty devem ser números válidos.' });
    }

    const items = await upsertUserCartItem(req.user.id, productId, qty);
    const summary = await calculateCartSummary(items);
    return res.status(200).json({ success: true, data: summary });
  } catch (error) {
    next(error);
  }
}

async function deleteCartItem(req, res, next) {
  try {
    const productId = Number.parseInt(req.params.productId, 10);
    if (!Number.isInteger(productId) || productId < 1) {
      return res.status(400).json({ success: false, error: 'productId inválido.' });
    }

    const items = await removeUserCartItem(req.user.id, productId);
    const summary = await calculateCartSummary(items);
    return res.status(200).json({ success: true, data: summary });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  calculateAnonymousCart,
  getPersistentCart,
  putCartItem,
  updateCartItemByProductId,
  deleteCartItem
};

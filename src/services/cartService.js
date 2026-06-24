const { getDb } = require('../database');

function parseCartItems(items) {
  if (!Array.isArray(items)) {
    const error = new Error('O campo items deve ser um array.');
    error.status = 400;
    throw error;
  }

  return items
    .map((item) => ({
      productId: Number.parseInt(item.productId, 10),
      qty: Number.parseInt(item.qty, 10)
    }))
    .filter((item) => Number.isInteger(item.productId) && item.productId > 0 && Number.isInteger(item.qty) && item.qty > 0);
}

async function calculateCartSummary(items, couponCode = '') {
  const db = await getDb();
  const parsedItems = parseCartItems(items);

  if (parsedItems.length === 0) {
    return {
      items: [],
      subtotal: 0,
      freight: 0,
      discount: 0,
      total: 0,
      couponApplied: false
    };
  }

  const resultItems = [];
  for (const item of parsedItems) {
    const product = await db.get('SELECT id, name, slug, price, image, stock FROM products WHERE id = ?', item.productId);
    if (!product) continue;

    const qty = Math.min(item.qty, product.stock || item.qty);
    const subtotal = Number((product.price * qty).toFixed(2));
    resultItems.push({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      qty,
      image: product.image,
      stock: product.stock,
      subtotal
    });
  }

  const subtotal = Number(resultItems.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2));
  const freight = subtotal === 0 ? 0 : subtotal >= 200 ? 0 : 25;
  const normalizedCoupon = String(couponCode || '').trim().toUpperCase();
  const discount = normalizedCoupon === 'URI10' ? Number((subtotal * 0.1).toFixed(2)) : 0;
  const total = Number(Math.max(subtotal + freight - discount, 0).toFixed(2));

  return {
    items: resultItems,
    subtotal,
    freight,
    discount,
    total,
    couponApplied: discount > 0
  };
}

async function getUserCartItems(userId) {
  const db = await getDb();
  return db.all('SELECT product_id AS productId, qty FROM cart_items WHERE user_id = ? ORDER BY id DESC', userId);
}

async function upsertUserCartItem(userId, productId, qty) {
  const db = await getDb();
  const product = await db.get('SELECT id, stock FROM products WHERE id = ?', productId);
  if (!product) {
    const error = new Error('Produto não encontrado.');
    error.status = 404;
    throw error;
  }

  const safeQty = Math.max(1, Math.min(Number.parseInt(qty, 10), product.stock || 1));
  await db.run(
    `INSERT INTO cart_items (user_id, product_id, qty)
     VALUES (?, ?, ?)
     ON CONFLICT(user_id, product_id)
     DO UPDATE SET qty = excluded.qty, updated_at = CURRENT_TIMESTAMP`,
    userId,
    productId,
    safeQty
  );

  return getUserCartItems(userId);
}

async function removeUserCartItem(userId, productId) {
  const db = await getDb();
  await db.run('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?', userId, productId);
  return getUserCartItems(userId);
}

module.exports = { calculateCartSummary, getUserCartItems, upsertUserCartItem, removeUserCartItem };

const { getDb, slugify } = require('../database');

function normalizePagination(page, limit) {
  const parsedPage = Number.parseInt(page || '1', 10);
  const parsedLimit = Number.parseInt(limit || '8', 10);

  if (!Number.isInteger(parsedPage) || parsedPage < 1) {
    const error = new Error('Parâmetro page deve ser maior ou igual a 1.');
    error.status = 400;
    throw error;
  }

  if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 50) {
    const error = new Error('Parâmetro limit deve estar entre 1 e 50.');
    error.status = 400;
    throw error;
  }

  return { page: parsedPage, limit: parsedLimit, offset: (parsedPage - 1) * parsedLimit };
}

async function searchProducts(req, res, next) {
  try {
    const db = await getDb();
    const { query = '', cat = '' } = req.query;
    const { page, limit, offset } = normalizePagination(req.query.page, req.query.limit);

    const where = [];
    const params = [];

    if (query.trim()) {
      where.push('(name LIKE ? OR description LIKE ? OR color LIKE ? OR size LIKE ? OR weight LIKE ?)');
      const term = `%${query.trim()}%`;
      params.push(term, term, term, term, term);
    }

    if (cat.trim()) {
      where.push('category = ?');
      params.push(cat.trim());
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const totalRow = await db.get(`SELECT COUNT(*) AS total FROM products ${whereSql}`, params);
    const products = await db.all(
      `SELECT * FROM products ${whereSql} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.status(200).json({
      success: true,
      data: products,
      pagination: {
        page,
        limit,
        total: totalRow.total,
        totalPages: Math.ceil(totalRow.total / limit) || 1
      }
    });
  } catch (error) {
    next(error);
  }
}

async function getProductById(req, res, next) {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ success: false, error: 'ID inválido.' });
    }

    const db = await getDb();
    const product = await db.get('SELECT * FROM products WHERE id = ?', id);

    if (!product) {
      return res.status(404).json({ success: false, error: 'Produto não encontrado.' });
    }

    return res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

function validateProductBody(body) {
  const required = ['name', 'category', 'description', 'price'];
  for (const field of required) {
    if (body[field] === undefined || body[field] === null || String(body[field]).trim() === '') {
      return `Campo obrigatório ausente: ${field}`;
    }
  }

  const price = Number(body.price);
  if (!Number.isFinite(price) || price < 0) return 'Preço deve ser um número maior ou igual a zero.';

  const stock = Number.parseInt(body.stock ?? 0, 10);
  if (!Number.isInteger(stock) || stock < 0) return 'Estoque deve ser um número inteiro maior ou igual a zero.';

  return null;
}

async function createProduct(req, res, next) {
  try {
    const validationError = validateProductBody(req.body);
    if (validationError) {
      return res.status(400).json({ success: false, error: validationError });
    }

    const db = await getDb();
    const product = {
      name: String(req.body.name).trim(),
      slug: slugify(req.body.name),
      category: String(req.body.category).trim().toLowerCase(),
      description: String(req.body.description).trim(),
      price: Number(req.body.price),
      stock: Number.parseInt(req.body.stock ?? 0, 10),
      image: String(req.body.image || '/assets/img/default.svg').trim(),
      color: String(req.body.color || '').trim(),
      size: String(req.body.size || '').trim(),
      weight: String(req.body.weight || '').trim()
    };

    const result = await db.run(
      `INSERT INTO products (name, slug, category, description, price, stock, image, color, size, weight)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      product.name,
      product.slug,
      product.category,
      product.description,
      product.price,
      product.stock,
      product.image,
      product.color,
      product.size,
      product.weight
    );

    const created = await db.get('SELECT * FROM products WHERE id = ?', result.lastID);
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
}

async function updateProduct(req, res, next) {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ success: false, error: 'ID invÃ¡lido.' });
    }

    const validationError = validateProductBody(req.body);
    if (validationError) {
      return res.status(400).json({ success: false, error: validationError });
    }

    const db = await getDb();
    const existing = await db.get('SELECT * FROM products WHERE id = ?', id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Produto nÃ£o encontrado.' });
    }

    const product = {
      name: String(req.body.name).trim(),
      slug: slugify(req.body.name),
      category: String(req.body.category).trim().toLowerCase(),
      description: String(req.body.description).trim(),
      price: Number(req.body.price),
      stock: Number.parseInt(req.body.stock ?? 0, 10),
      image: String(req.body.image || '/assets/img/default.svg').trim(),
      color: String(req.body.color || '').trim(),
      size: String(req.body.size || '').trim(),
      weight: String(req.body.weight || '').trim()
    };

    await db.run(
      `UPDATE products
       SET name = ?, slug = ?, category = ?, description = ?, price = ?, stock = ?, image = ?, color = ?, size = ?, weight = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      product.name,
      product.slug,
      product.category,
      product.description,
      product.price,
      product.stock,
      product.image,
      product.color,
      product.size,
      product.weight,
      id
    );

    const updated = await db.get('SELECT * FROM products WHERE id = ?', id);
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ success: false, error: 'ID inválido.' });
    }

    const db = await getDb();
    const existing = await db.get('SELECT * FROM products WHERE id = ?', id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Produto não encontrado.' });
    }

    await db.run('DELETE FROM products WHERE id = ?', id);
    return res.status(200).json({ success: true, message: 'Produto deletado com sucesso.', data: existing });
  } catch (error) {
    next(error);
  }
}

module.exports = { searchProducts, getProductById, createProduct, updateProduct, deleteProduct };

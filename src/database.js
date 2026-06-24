const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const bcrypt = require('bcryptjs');

const dataDir = path.join(__dirname, '..', 'data');
const dbPath = path.join(dataDir, 'shop.sqlite');
let dbPromise = null;

function slugify(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function getDb() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!dbPromise) {
    dbPromise = open({ filename: dbPath, driver: sqlite3.Database });
  }
  return dbPromise;
}

const seedProducts = [
  {
    name: 'Turbina T3/T4 Street',
    category: 'performance',
    description: 'Turbina para projetos turbo de rua, com boa resposta em baixa e fluxo para preparacoes aspiradas convertidas.',
    price: 15900.0,
    stock: 6,
    image: '/assets/img/turbina.jpg',
    color: 'Aluminio',
    size: 'T3/T4',
    weight: '7.8 kg'
  },
  {
    name: 'Downpipe 3 Polegadas Inox',
    category: 'escapamento',
    description: 'Downpipe em aco inox para melhorar fluxo de gases, reduzir restricao e preparar o carro para remap.',
    price: 2199.9,
    stock: 10,
    image: '/assets/img/downpipe.jpg',
    color: 'Inox',
    size: '3 polegadas',
    weight: '4.1 kg'
  },
  {
    name: 'Servico de Remap Stage 1',
    category: 'servicos',
    description: 'Calibracao eletronica para ganho de torque e potencia com parametros seguros para uso diario.',
    price: 800.0,
    stock: 20,
    image: '/assets/img/remap.jpg',
    color: 'Digital',
    size: 'Stage 1',
    weight: 'Sob consulta'
  },
  {
    name: 'Kit Intake Alto Fluxo',
    category: 'admissao',
    description: 'Sistema de admissao com filtro esportivo e duto otimizado para melhorar entrada de ar no motor.',
    price: 1899.9,
    stock: 14,
    image: '/assets/img/intake.jpg',
    color: 'Preto',
    size: 'Universal',
    weight: '1.9 kg'
  },
  {
    name: 'Intercooler Frontal Universal',
    category: 'arrefecimento',
    description: 'Intercooler frontal para reduzir temperatura do ar admitido e manter desempenho em uso forte.',
    price: 2499.9,
    stock: 7,
    image: '/assets/img/intercooler.jpg',
    color: 'Aluminio',
    size: '550 x 180 mm',
    weight: '5.6 kg'
  },
  {
    name: 'Escape Catback Esportivo',
    category: 'escapamento',
    description: 'Sistema catback com ronco esportivo, acabamento em inox e melhor escoamento dos gases.',
    price: 800.0,
    stock: 5,
    image: '/assets/img/escape.jpg',
    color: 'Inox',
    size: '2.5 polegadas',
    weight: '9.4 kg'
  },
  {
    name: 'Suspensao Coilover Ajustavel',
    category: 'suspensao',
    description: 'Kit coilover com regulagem de altura para visual mais baixo e comportamento mais firme.',
    price: 3000.0,
    stock: 4,
    image: '/assets/img/suspensao.jpg',
    color: 'Azul',
    size: 'Kit 4 pecas',
    weight: '18 kg'
  },
  {
    name: 'Kit Freio Performance',
    category: 'freios',
    description: 'Discos ventilados e pastilhas de alta performance para melhorar frenagem em uso esportivo.',
    price: 1500.0,
    stock: 9,
    image: '/assets/img/freios.jpg',
    color: 'Vermelho',
    size: 'Dianteiro',
    weight: '12 kg'
  }
];

const oldSeedProductNames = [
  'Notebook Lumina Pro 14',
  'Headset Pulse X7',
  'Smartwatch Orion Fit',
  'Teclado Mecânico Neon K87',
  'Mouse Bolt 7200 DPI',
  'Monitor Vision 27 Full HD',
  'Webcam Clara HD',
  'Cadeira ErgoTech Study'
];

async function insertSeedProducts(db) {
  const stmt = await db.prepare(`
    INSERT INTO products (name, slug, category, description, price, stock, image, color, size, weight)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  try {
    for (const p of seedProducts) {
      await stmt.run(p.name, slugify(p.name), p.category, p.description, p.price, p.stock, p.image, p.color, p.size, p.weight);
    }
  } finally {
    await stmt.finalize();
  }
}

async function syncDefaultProducts(db) {
  const productCount = await db.get('SELECT COUNT(*) AS total FROM products');
  if (productCount.total === 0) {
    await insertSeedProducts(db);
    return;
  }

  const oldNames = oldSeedProductNames.map(() => '?').join(', ');
  await db.run(`DELETE FROM products WHERE name IN (${oldNames})`, oldSeedProductNames);

  for (const p of seedProducts) {
    const slug = slugify(p.name);
    const existing = await db.get('SELECT id FROM products WHERE slug = ?', slug);
    if (existing) {
      await db.run(
        `UPDATE products
         SET name = ?, category = ?, description = ?, price = ?, stock = ?, image = ?, color = ?, size = ?, weight = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        p.name,
        p.category,
        p.description,
        p.price,
        p.stock,
        p.image,
        p.color,
        p.size,
        p.weight,
        existing.id
      );
    } else {
      await db.run(
        `INSERT INTO products (name, slug, category, description, price, stock, image, color, size, weight)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        p.name,
        slug,
        p.category,
        p.description,
        p.price,
        p.stock,
        p.image,
        p.color,
        p.size,
        p.weight
      );
    }
  }
}

async function initDb() {
  const db = await getDb();
  await db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      price REAL NOT NULL CHECK(price >= 0),
      stock INTEGER NOT NULL DEFAULT 0 CHECK(stock >= 0),
      image TEXT NOT NULL,
      color TEXT,
      size TEXT,
      weight TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      is_admin INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      qty INTEGER NOT NULL CHECK(qty > 0),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, product_id),
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE
    );
  `);

  await syncDefaultProducts(db);

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@uri.com';
  const adminPassword = process.env.ADMIN_PASSWORD || '6388';
  const existingAdmin = await db.get('SELECT id, password_hash FROM users WHERE email = ?', adminEmail);
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await db.run(
      'INSERT INTO users (name, email, password_hash, is_admin) VALUES (?, ?, ?, ?)',
      'Administrador URI', adminEmail, passwordHash, 1
    );
  } else {
    const passwordMatches = await bcrypt.compare(adminPassword, existingAdmin.password_hash);
    if (!passwordMatches) {
      const passwordHash = await bcrypt.hash(adminPassword, 10);
      await db.run('UPDATE users SET password_hash = ?, is_admin = 1 WHERE id = ?', passwordHash, existingAdmin.id);
    }
  }
}

module.exports = { getDb, initDb, slugify };

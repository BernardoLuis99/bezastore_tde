const bcrypt = require('bcryptjs');
const { getDb } = require('../database');
const { signToken } = require('../middleware/auth');

function safeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    isAdmin: Boolean(user.is_admin)
  };
}

async function register(req, res, next) {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Nome, e-mail e senha são obrigatórios.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, error: 'A senha precisa ter pelo menos 6 caracteres.' });
    }

    const db = await getDb();
    const exists = await db.get('SELECT id FROM users WHERE email = ?', email);
    if (exists) {
      return res.status(409).json({ success: false, error: 'Já existe usuário cadastrado com este e-mail.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await db.run(
      'INSERT INTO users (name, email, password_hash, is_admin) VALUES (?, ?, ?, ?)',
      name,
      email,
      passwordHash,
      0
    );

    const user = await db.get('SELECT id, name, email, is_admin FROM users WHERE id = ?', result.lastID);
    const token = signToken(user);
    return res.status(201).json({ success: true, data: { user: safeUser(user), token } });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'E-mail e senha são obrigatórios.' });
    }

    const db = await getDb();
    const user = await db.get('SELECT * FROM users WHERE email = ?', email);
    if (!user) {
      return res.status(401).json({ success: false, error: 'E-mail ou senha inválidos.' });
    }

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(401).json({ success: false, error: 'E-mail ou senha inválidos.' });
    }

    const token = signToken(user);
    return res.status(200).json({ success: true, data: { user: safeUser(user), token } });
  } catch (error) {
    next(error);
  }
}

module.exports = { register, login };

const jwt = require('jsonwebtoken');
const { getDb } = require('../database');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_uri_2026';

function basicAdminAuth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Basic ')) {
    return res.status(401).json({
      success: false,
      error: 'Autenticação Basic Auth obrigatória.'
    });
  }

  const credentials = Buffer.from(header.replace('Basic ', ''), 'base64').toString('utf8');
  const [email, password] = credentials.split(':');
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@uri.com';
  const adminPassword = process.env.ADMIN_PASSWORD || '6388';

  if (email !== adminEmail || password !== adminPassword) {
    return res.status(401).json({
      success: false,
      error: 'Credenciais administrativas inválidas.'
    });
  }

  req.admin = { email };
  return next();
}

async function tokenAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, error: 'Token Bearer obrigatório.' });
    }

    const token = header.replace('Bearer ', '');
    const payload = jwt.verify(token, JWT_SECRET);
    const db = await getDb();
    const user = await db.get('SELECT id, name, email, is_admin FROM users WHERE id = ?', payload.id);

    if (!user) {
      return res.status(401).json({ success: false, error: 'Usuário não encontrado.' });
    }

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      isAdmin: Boolean(user.is_admin)
    };
    return next();
  } catch (error) {
    return res.status(401).json({ success: false, error: 'Token inválido ou expirado.' });
  }
}

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, isAdmin: Boolean(user.is_admin) },
    JWT_SECRET,
    { expiresIn: '2h' }
  );
}

module.exports = { basicAdminAuth, tokenAuth, signToken };

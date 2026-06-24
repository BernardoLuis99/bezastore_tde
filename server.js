const path = require('path');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');

const { initDb } = require('./src/database');
const productRoutes = require('./src/routes/productRoutes');
const cartRoutes = require('./src/routes/cartRoutes');
const authRoutes = require('./src/routes/authRoutes');
const { notFoundHandler, errorHandler } = require('./src/middleware/errorHandlers');
const openapi = require('./openapi.json');

const app = express();
const PORT = process.env.PORT || 3000;
const publicDir = path.join(__dirname, 'public');

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));
app.use(express.static(publicDir));

app.post('/admin/access', (req, res) => {
  const adminPassword = process.env.ADMIN_PASSWORD || '6388';
  const password = String(req.body.password || '');

  if (password !== adminPassword) {
    return res.status(401).json({
      success: false,
      error: 'Senha administrativa invalida.'
    });
  }

  return res.status(200).json({ success: true });
});

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'E-commerce URI API',
    timestamp: new Date().toISOString()
  });
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi));
app.use(productRoutes);
app.use(cartRoutes);
app.use(authRoutes);

// Rotas do Front-end com URLs amigáveis.
app.get('/', (req, res) => res.sendFile(path.join(publicDir, 'index.html')));
app.get('/busca', (req, res) => res.sendFile(path.join(publicDir, 'busca.html')));
app.get('/p/:slug/:id', (req, res) => res.sendFile(path.join(publicDir, 'produto.html')));
app.get('/carrinho', (req, res) => res.sendFile(path.join(publicDir, 'carrinho.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(publicDir, 'admin.html')));
app.get('/login', (req, res) => res.sendFile(path.join(publicDir, 'login.html')));

app.use(notFoundHandler);
app.use(errorHandler);

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor iniciado em http://localhost:${PORT}`);
      console.log(`Swagger disponível em http://localhost:${PORT}/api-docs`);
    });
  })
  .catch((error) => {
    console.error('Erro ao iniciar banco de dados:', error);
    process.exit(1);
  });

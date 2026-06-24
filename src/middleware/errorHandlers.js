function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: 'Rota não encontrada.'
  });
}

function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    error: err.message || 'Erro interno do servidor.'
  });
}

module.exports = { notFoundHandler, errorHandler };

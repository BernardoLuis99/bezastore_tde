const params = new URLSearchParams(window.location.search);
let currentPage = Number(params.get('page') || 1);

const queryInput = document.getElementById('queryInput');
const categoryInput = document.getElementById('categoryInput');
const limitInput = document.getElementById('limitInput');
const grid = document.getElementById('productsGrid');
const resultInfo = document.getElementById('resultInfo');

queryInput.value = params.get('query') || '';
categoryInput.value = params.get('cat') || '';

async function loadProducts() {
  const query = queryInput.value.trim();
  const cat = categoryInput.value;
  const limit = limitInput.value;
  const url = `/search?query=${encodeURIComponent(query)}&cat=${encodeURIComponent(cat)}&page=${currentPage}&limit=${limit}`;

  try {
    const response = await apiFetch(url);
    const products = response.data;
    grid.innerHTML = products.length ? products.map(productCard).join('') : '<div class="card">Nenhum produto encontrado.</div>';
    resultInfo.textContent = `${response.pagination.total} produto(s) encontrado(s). Página ${response.pagination.page} de ${response.pagination.totalPages}.`;
    document.getElementById('prevPage').disabled = currentPage <= 1;
    document.getElementById('nextPage').disabled = currentPage >= response.pagination.totalPages;
  } catch (error) {
    grid.innerHTML = `<div class="card">Erro: ${error.message}</div>`;
  }
}

document.getElementById('searchForm').addEventListener('submit', (event) => {
  event.preventDefault();
  currentPage = 1;
  loadProducts();
});

document.getElementById('prevPage').addEventListener('click', () => { if (currentPage > 1) { currentPage--; loadProducts(); } });
document.getElementById('nextPage').addEventListener('click', () => { currentPage++; loadProducts(); });

loadProducts();

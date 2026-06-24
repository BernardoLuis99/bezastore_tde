document.getElementById('homeSearchForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const query = document.getElementById('homeSearchInput').value.trim();
  window.location.href = `/busca?query=${encodeURIComponent(query)}`;
});

async function loadFeatured() {
  const grid = document.getElementById('featuredProducts');
  try {
    const response = await apiFetch('/search?limit=4');
    grid.innerHTML = response.data.map(productCard).join('');
  } catch (error) {
    grid.innerHTML = `<div class="card">Erro ao carregar produtos: ${error.message}</div>`;
  }
}

loadFeatured();

function getProductIdFromUrl() {
  const parts = window.location.pathname.split('/').filter(Boolean);
  return parts[2];
}

async function loadProduct() {
  const box = document.getElementById('productDetail');
  const id = getProductIdFromUrl();

  try {
    const response = await apiFetch(`/product/${id}`);
    const p = response.data;
    document.title = `BezaStore TDE | ${p.name}`;
    box.innerHTML = `
      <div class="detail-image"><img src="${p.image}" alt="${p.name}"></div>
      <div class="detail-info card">
        <span class="tag">${p.category}</span>
        <h1>${p.name}</h1>
        <div class="price">${formatMoney(p.price)}</div>
        <p>${p.description}</p>
        <div class="attrs">
          <div class="attr"><small>Cor</small>${p.color || '-'}</div>
          <div class="attr"><small>Tamanho</small>${p.size || '-'}</div>
          <div class="attr"><small>Peso</small>${p.weight || '-'}</div>
        </div>
        <p class="muted">Estoque disponível: ${p.stock}</p>
        <div class="field" style="max-width:160px"><label>Quantidade</label><input class="input" id="qtyInput" type="number" value="1" min="1" max="${p.stock}"></div>
        <button class="btn btn-primary" onclick="addToCart(${p.id}, document.getElementById('qtyInput').value)">Adicionar ao carrinho</button>
      </div>
    `;
  } catch (error) {
    box.innerHTML = `<div class="card">Produto não encontrado ou erro: ${error.message}</div>`;
  }
}

loadProduct();

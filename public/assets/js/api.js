const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function formatMoney(value) {
  return money.format(Number(value || 0));
}

async function apiFetch(path, options = {}) {
  const response = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });

  const contentType = response.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await response.json() : await response.text();

  if (!response.ok) {
    const message = body?.error || body?.message || `Erro HTTP ${response.status}`;
    throw new Error(message);
  }

  return body;
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return alert(message);
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

function getCart() {
  try {
    const cart = JSON.parse(localStorage.getItem('pulse_cart') || '[]');
    if (!Array.isArray(cart)) return [];

    return cart
      .map((item) => ({
        productId: Number(item.productId),
        qty: Number(item.qty)
      }))
      .filter((item) => Number.isInteger(item.productId) && item.productId > 0 && Number.isInteger(item.qty) && item.qty > 0);
  } catch {
    return [];
  }
}

function setCart(items) {
  localStorage.setItem('pulse_cart', JSON.stringify(items));
  updateCartCount();
}

function updateCartCount() {
  const count = getCart().reduce((sum, item) => sum + Number(item.qty || 0), 0);
  document.querySelectorAll('#cartCount').forEach((el) => { el.textContent = count; });
}

async function syncCartCount() {
  const cart = getCart();
  if (!cart.length) {
    setCart([]);
    return;
  }

  try {
    const response = await apiFetch('/cart', {
      method: 'POST',
      body: JSON.stringify({ items: cart })
    });
    const validItems = response.data.items.map((item) => ({
      productId: item.productId,
      qty: item.qty
    }));
    setCart(validItems);
  } catch {
    updateCartCount();
  }
}

function addToCart(productId, qty = 1) {
  const cart = getCart();
  const id = Number(productId);
  const existing = cart.find((item) => item.productId === id);
  if (existing) existing.qty += Number(qty);
  else cart.push({ productId: id, qty: Number(qty) });
  setCart(cart);
  showToast('Produto adicionado ao carrinho.');
}

function productCard(product) {
  const url = `/p/${product.slug || 'produto'}/${product.id}`;
  return `
    <article class="product-card">
      <a href="${url}" class="product-image"><img src="${product.image}" alt="${product.name}"></a>
      <div class="product-body">
        <span class="tag">${product.category}</span>
        <a href="${url}" class="product-title">${product.name}</a>
        <div class="price">${formatMoney(product.price)}</div>
        <div class="muted">Estoque: ${product.stock}</div>
        <div class="product-actions">
          <a class="btn btn-light" href="${url}">Detalhes</a>
          <button class="btn btn-primary" onclick="addToCart(${product.id})">Adicionar</button>
        </div>
      </div>
    </article>
  `;
}

function getToken() {
  return localStorage.getItem('pulse_token') || '';
}

function setSession(data) {
  localStorage.setItem('pulse_token', data.token);
  localStorage.setItem('pulse_user', JSON.stringify(data.user));
}

function getUser() {
  try { return JSON.parse(localStorage.getItem('pulse_user') || 'null'); } catch { return null; }
}

function logout() {
  localStorage.removeItem('pulse_token');
  localStorage.removeItem('pulse_user');
  showToast('Sessão encerrada.');
}

updateCartCount();
syncCartCount();

let couponCode = '';

async function refreshCart() {
  const itemBox = document.getElementById('cartItems');
  const summaryBox = document.getElementById('cartSummary');
  const cart = getCart();

  if (!cart.length) {
    itemBox.innerHTML = '<p class="muted">Seu carrinho está vazio.</p><p><a class="btn btn-primary" href="/busca">Escolher produtos</a></p>';
    summaryBox.innerHTML = '<p class="muted">Nenhum item para calcular.</p>';
    return;
  }

  try {
    const response = await apiFetch('/cart', {
      method: 'POST',
      body: JSON.stringify({ items: cart, couponCode })
    });
    const data = response.data;
    const validCart = data.items.map((item) => ({
      productId: item.productId,
      qty: item.qty
    }));
    setCart(validCart);

    if (!data.items.length) {
      itemBox.innerHTML = '<p class="muted">Seu carrinho estÃ¡ vazio.</p><p><a class="btn btn-primary" href="/busca">Escolher produtos</a></p>';
      summaryBox.innerHTML = '<p class="muted">Nenhum item para calcular.</p>';
      return;
    }

    itemBox.innerHTML = data.items.map((item) => `
      <div class="cart-item">
        <div class="cart-thumb"><img src="${item.image}" alt="${item.name}"></div>
        <div><strong>${item.name}</strong><div class="muted">${formatMoney(item.price)} un. | Estoque ${item.stock}</div></div>
        <div class="qty-control"><button onclick="changeQty(${item.productId}, -1)">−</button><strong>${item.qty}</strong><button onclick="changeQty(${item.productId}, 1)">+</button></div>
        <div><strong>${formatMoney(item.subtotal)}</strong><br><button class="btn btn-light" onclick="removeItem(${item.productId})">Remover</button></div>
      </div>
    `).join('');

    summaryBox.innerHTML = `
      <div class="summary-line"><span>Subtotal</span><strong>${formatMoney(data.subtotal)}</strong></div>
      <div class="summary-line"><span>Frete</span><strong>${formatMoney(data.freight)}</strong></div>
      <div class="summary-line"><span>Desconto</span><strong>${formatMoney(data.discount)}</strong></div>
      <div class="summary-line total"><span>Total</span><strong>${formatMoney(data.total)}</strong></div>
      <p class="muted">${data.couponApplied ? 'Cupom URI10 aplicado.' : 'Sem cupom aplicado.'}</p>
    `;
  } catch (error) {
    itemBox.innerHTML = `<p>Erro: ${error.message}</p>`;
  }
}

function changeQty(productId, delta) {
  const cart = getCart();
  const item = cart.find((i) => i.productId === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    setCart(cart.filter((i) => i.productId !== productId));
  } else {
    setCart(cart);
  }
  refreshCart();
}

function removeItem(productId) {
  setCart(getCart().filter((i) => i.productId !== productId));
  refreshCart();
}

document.getElementById('applyCoupon').addEventListener('click', () => {
  couponCode = document.getElementById('couponInput').value.trim();
  refreshCart();
});

document.getElementById('saveLoggedCart').addEventListener('click', async () => {
  const token = getToken();
  if (!token) return showToast('Faça login para salvar o carrinho na conta.');

  try {
    for (const item of getCart()) {
      await apiFetch('/cart/items', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify(item)
      });
    }
    showToast('Carrinho salvo na conta logada.');
  } catch (error) {
    showToast(error.message);
  }
});

refreshCart();

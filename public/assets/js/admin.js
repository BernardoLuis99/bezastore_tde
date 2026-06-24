let currentAdminPassword = '';
let adminProductsCache = [];

function basicHeader() {
  const email = document.getElementById('adminEmail').value.trim();
  const password = currentAdminPassword || document.getElementById('adminPassword').value;
  return 'Basic ' + btoa(`${email}:${password}`);
}

function lockAdmin() {
  currentAdminPassword = '';
  document.getElementById('adminPassword').value = '';
  document.getElementById('adminContent').hidden = true;
  document.getElementById('adminLock').hidden = false;
  document.getElementById('adminAccessPassword').value = '';
  document.getElementById('adminAccessError').textContent = '';
  document.getElementById('adminAccessPassword').focus();
}

function unlockAdmin(password) {
  currentAdminPassword = password;
  document.getElementById('adminPassword').value = password;
  document.getElementById('adminLock').hidden = true;
  document.getElementById('adminContent').hidden = false;
  loadAdminProducts();
}

async function loadAdminProducts() {
  const tbody = document.getElementById('adminProducts');
  try {
    const response = await apiFetch('/search?limit=50');
    adminProductsCache = response.data;
    tbody.innerHTML = response.data.map((p) => `
      <tr>
        <td>${p.id}</td>
        <td><strong>${p.name}</strong><br><span class="muted">${p.category}</span></td>
        <td>${formatMoney(p.price)}</td>
        <td>${p.stock}</td>
        <td class="table-actions">
          <button class="btn btn-light" onclick="startEditProduct(${p.id})">Editar</button>
          <button class="btn btn-danger" onclick="deleteProduct(${p.id})">Excluir</button>
        </td>
      </tr>
    `).join('');
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="5">${error.message}</td></tr>`;
  }
}

function resetProductForm() {
  const form = document.getElementById('productForm');
  form.reset();
  document.getElementById('editingProductId').value = '';
  document.getElementById('productFormTitle').textContent = 'Novo produto';
  document.getElementById('submitProductBtn').textContent = 'Cadastrar produto';
  document.getElementById('cancelEditBtn').hidden = true;
  document.getElementById('adminEmail').value = 'admin@uri.com';
  document.getElementById('adminPassword').value = currentAdminPassword;
  document.getElementById('pImage').value = '/assets/img/default.svg';
}

function startEditProduct(id) {
  const product = adminProductsCache.find((p) => p.id === id);
  if (!product) return showToast('Produto nao encontrado na listagem.');

  document.getElementById('editingProductId').value = product.id;
  document.getElementById('productFormTitle').textContent = `Editando produto #${product.id}`;
  document.getElementById('submitProductBtn').textContent = 'Salvar alteracoes';
  document.getElementById('cancelEditBtn').hidden = false;
  document.getElementById('pName').value = product.name || '';
  document.getElementById('pCategory').value = product.category || '';
  document.getElementById('pDescription').value = product.description || '';
  document.getElementById('pPrice').value = product.price || 0;
  document.getElementById('pStock').value = product.stock || 0;
  document.getElementById('pImage').value = product.image || '/assets/img/default.svg';
  document.getElementById('pColor').value = product.color || '';
  document.getElementById('pSize').value = product.size || '';
  document.getElementById('pWeight').value = product.weight || '';
  document.getElementById('pName').focus();
}

async function deleteProduct(id) {
  if (!confirm(`Excluir produto ID ${id}?`)) return;
  try {
    await apiFetch(`/product/${id}`, { method: 'DELETE', headers: { Authorization: basicHeader() } });
    showToast('Produto excluído.');
    loadAdminProducts();
  } catch (error) {
    showToast(error.message);
  }
}

document.getElementById('productForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const editingId = document.getElementById('editingProductId').value;
  const body = {
    name: document.getElementById('pName').value,
    category: document.getElementById('pCategory').value,
    description: document.getElementById('pDescription').value,
    price: Number(document.getElementById('pPrice').value),
    stock: Number(document.getElementById('pStock').value),
    image: document.getElementById('pImage').value,
    color: document.getElementById('pColor').value,
    size: document.getElementById('pSize').value,
    weight: document.getElementById('pWeight').value
  };

  try {
    await apiFetch(editingId ? `/product/${editingId}` : '/products', {
      method: editingId ? 'PUT' : 'POST',
      headers: { Authorization: basicHeader() },
      body: JSON.stringify(body)
    });
    showToast(editingId ? 'Produto atualizado com sucesso.' : 'Produto cadastrado com sucesso.');
    resetProductForm();
    loadAdminProducts();
  } catch (error) {
    showToast(error.message);
  }
});

document.getElementById('adminAccessForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const password = document.getElementById('adminAccessPassword').value;
  const error = document.getElementById('adminAccessError');
  const button = event.currentTarget.querySelector('button');

  try {
    button.disabled = true;
    error.textContent = '';
    await apiFetch('/admin/access', {
      method: 'POST',
      body: JSON.stringify({ password })
    });
    unlockAdmin(password);
  } catch (err) {
    error.textContent = err.message;
    document.getElementById('adminAccessPassword').select();
  } finally {
    button.disabled = false;
  }
});

window.addEventListener('pageshow', (event) => {
  if (event.persisted) lockAdmin();
});

document.getElementById('reloadProducts').addEventListener('click', loadAdminProducts);
document.getElementById('cancelEditBtn').addEventListener('click', resetProductForm);

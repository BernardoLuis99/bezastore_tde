function renderUserBox() {
  const box = document.getElementById('userBox');
  const user = getUser();
  if (user) box.innerHTML = `<p>Usuário logado: <strong>${user.name}</strong><br>${user.email}<br>Admin: ${user.isAdmin ? 'sim' : 'não'}</p>`;
  else box.innerHTML = '<p>Nenhum usuário logado.</p>';
}

document.getElementById('loginForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  try {
    const response = await apiFetch('/login', {
      method: 'POST',
      body: JSON.stringify({
        email: document.getElementById('loginEmail').value,
        password: document.getElementById('loginPassword').value
      })
    });
    setSession(response.data);
    showToast('Login realizado com sucesso.');
    renderUserBox();
  } catch (error) {
    showToast(error.message);
  }
});

document.getElementById('registerForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  try {
    const response = await apiFetch('/register', {
      method: 'POST',
      body: JSON.stringify({
        name: document.getElementById('registerName').value,
        email: document.getElementById('registerEmail').value,
        password: document.getElementById('registerPassword').value
      })
    });
    setSession(response.data);
    showToast('Conta criada com sucesso.');
    renderUserBox();
  } catch (error) {
    showToast(error.message);
  }
});

document.getElementById('logoutBtn').addEventListener('click', () => { logout(); renderUserBox(); });
renderUserBox();

async function getMe() {
  try {
    const res = await fetch('/api/auth/me', { credentials: 'include' });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function doLogout() {
  try {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
  } finally {
    window.location.href = 'login.html';
  }
}

function renderAuthButtons(me) {
  const host = document.getElementById('authActions');
  if (!host) return;

  host.innerHTML = ''; 

  if (!me || !me.role) {
    host.innerHTML = `
      <a class="btn btn-outline-dark btn-sm" href="register.html">
        <i class="bi bi-person-plus"></i> Register
      </a>
      <a class="btn btn-dark btn-sm" href="login.html">
        <i class="bi bi-box-arrow-in-right"></i> Login
      </a>
    `;
    return;
  }

  const roleBadge = me.role === 'admin'
    ? `<span class="badge bg-dark">admin</span>`
    : `<span class="badge bg-secondary">user</span>`;

  host.innerHTML = `
    ${roleBadge}
    ${me.role === 'admin' ? `<a class="btn btn-outline-dark btn-sm" href="admin.html">Admin</a>` : ``}
    <button class="btn btn-dark btn-sm" id="logoutBtn">
      <i class="bi bi-box-arrow-right"></i> Logout
    </button>
  `;

  document.getElementById('logoutBtn')?.addEventListener('click', doLogout);
}

document.addEventListener('DOMContentLoaded', async () => {
  const me = await getMe();
  renderAuthButtons(me);
});

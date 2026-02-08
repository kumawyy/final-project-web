async function api(url, opts = {}) {
  const res = await fetch(url, { credentials: 'include', ...opts });
  let json = {};
  try { json = await res.json(); } catch {}
  return { res, json };
}
function setMsg(msg, text, ok) {
  msg.classList.remove('d-none', 'alert-success', 'alert-danger');
  msg.classList.add(ok ? 'alert-success' : 'alert-danger');
  msg.textContent = text;
}

let page = 1;
const limit = 10;

async function requireAdmin() {
  const { res, json } = await api('/api/auth/me');
  if (!res.ok) { window.location.href = 'login.html'; return null; }
  if (json.role !== 'admin') { window.location.href = 'shop.html'; return null; }
  document.getElementById('whoami').textContent = json.email ? json.email : '';
  return json;
}

async function loadRows() {
  const q = document.getElementById('q').value || '';
  const category = document.getElementById('category').value || 'all';
  const params = new URLSearchParams({ page: String(page), limit: String(limit), q, category, sort: 'default' });
  const { res, json } = await api(`/api/sneakers?${params.toString()}`);
  const tbody = document.getElementById('rows');
  tbody.innerHTML = '';
  document.getElementById('page').textContent = String(page);

  if (!res.ok) return;

  json.items.forEach((s) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${s.name || ''}</td>
      <td>${s.brand || ''}</td>
      <td><span class="badge text-bg-light">${s.category || ''}</span></td>
      <td>${s.price ?? ''}</td>
      <td>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-dark btn-sm" data-edit="${s._id}">Edit</button>
          <button class="btn btn-dark btn-sm" data-del="${s._id}">Delete</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('[data-edit]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-edit');
      const item = json.items.find(x => x._id === id);
      const form = document.getElementById('adminForm');
      form.id.value = item._id;
      form.name.value = item.name || '';
      form.brand.value = item.brand || '';
      form.desc.value = item.desc || '';
      form.category.value = item.category || 'casual';
      form.price.value = item.price ?? '';
      form.size.value = item.size ?? '';
      form.color.value = item.color || '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  tbody.querySelectorAll('[data-del]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-del');
      if (!confirm('Delete this sneaker?')) return;
      const { res, json: j } = await api(`/api/sneakers/${id}`, { method: 'DELETE' });
      const msg = document.getElementById('msg');
      if (!res.ok) return setMsg(msg, j.message || 'Delete failed', false);
      setMsg(msg, 'Deleted', true);
      await loadRows();
    });
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  const me = await requireAdmin();
  if (!me) return;

  document.getElementById('logoutBtn').addEventListener('click', async () => {
    await api('/api/auth/logout', { method: 'POST' });
    window.location.href = 'login.html';
  });

  document.getElementById('prev').addEventListener('click', async () => {
    if (page > 1) page -= 1;
    await loadRows();
  });
  document.getElementById('next').addEventListener('click', async () => {
    page += 1;
    await loadRows();
  });

  document.getElementById('q').addEventListener('input', async () => { page = 1; await loadRows(); });
  document.getElementById('category').addEventListener('change', async () => { page = 1; await loadRows(); });

  const form = document.getElementById('adminForm');
  const msg = document.getElementById('msg');
  document.getElementById('resetBtn').addEventListener('click', () => form.reset());

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name.value,
      brand: form.brand.value,
      desc: form.desc.value,
      category: form.category.value,
      price: form.price.value ? Number(form.price.value) : 0,
      size: form.size.value ? Number(form.size.value) : undefined,
      color: form.color.value
    };

    const id = form.id.value;
    const url = id ? `/api/sneakers/${id}` : '/api/sneakers';
    const method = id ? 'PUT' : 'POST';

    const { res, json } = await api(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) return setMsg(msg, json.message || 'Save failed', false);
    setMsg(msg, id ? 'Updated' : 'Created', true);
    form.reset();
    await loadRows();
  });

  await loadRows();
});
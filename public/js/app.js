// translations
const translations = {
  en: {
    "nav.home": "Home",
    "nav.shop": "Shop",
    "nav.about": "About",
    "hero.title": "Step into style with SneakerShop",
    "hero.subtitle": "Premium sneakers, quick delivery — find your pair today.",
    "hero.cta": "Shop Now",
    "about.title": "About SneakerShop",
    "about.text": "A demo online sneaker store project created for a web-dev final assignment. Features dynamic catalog, cart, dark mode, localization and more.",
    "cart.title": "Your Cart",
    "cart.total": "Total:",
    "cart.checkout": "Checkout",
    "toast.added": "Added to cart",
    "toast.removed": "Removed",
    "toast.checked": "Checkout complete",
    "back.home": "Back to Home",
    "search.placeholder": "Search sneakers...",
    "category.all": "All categories",
    "category.running": "Running",
    "category.casual": "Casual",
    "category.basketball": "Basketball",
    "sort.default": "Sort: Featured",
    "sort.price-asc": "Price: Low → High",
    "sort.price-desc": "Price: High → Low",
    "sort.alpha": "Name A → Z",
    "reset.btn": "Reset",
    "btn.view": "View",
    "btn.add": "Add",
    "cart.empty": "Your cart is empty.",
    "btn.close": "Close",
    "btn.remove": "Remove"
  },
  ru: {
    "nav.home": "Главная",
    "nav.shop": "Магазин",
    "nav.about": "О нас",
    "hero.title": "Шагайте со стилем с SneakerShop",
    "hero.subtitle": "Качественные кроссовки, быстрая доставка — найдите свою пару.",
    "hero.cta": "Купить сейчас",
    "about.title": "О SneakerShop",
    "about.text": "Демо-проект интернет-магазина кроссовок для итоговой работы. Динамический каталог, корзина, тёмная тема, локализация и др.",
    "cart.title": "Ваша корзина",
    "cart.total": "Итого:",
    "cart.checkout": "Оформить заказ",
    "toast.added": "Добавлено в корзину",
    "toast.removed": "Удалено",
    "toast.checked": "Оформление завершено",
    "back.home": "Назад на главную",
    "search.placeholder": "Поиск кроссовок...",
    "category.all": "Все категории",
    "category.running": "Бег",
    "category.casual": "Повседневные",
    "category.basketball": "Баскетбол",
    "sort.default": "Сортировка: Популярные",
    "sort.price-asc": "Цена: по возрастанию",
    "sort.price-desc": "Цена: по убыванию",
    "sort.alpha": "Имя А → Я",
    "reset.btn": "Сброс",
    "btn.view": "Посмотреть",
    "btn.add": "Добавить",
    "cart.empty": "Ваша корзина пуста.",
    "btn.close": "Закрыть",
    "btn.remove": "Удалить"
  }
};

// globals
let currentLang = localStorage.getItem('fk_lang') || 'en';

let cart = JSON.parse(localStorage.getItem('fk_cart') || '{}');

async function loadProductsFromAPI() {
  const q = document.getElementById('searchInput')?.value || '';
  const cat = document.getElementById('categoryFilter')?.value || 'all';
  const sort = document.getElementById('sortSelect')?.value || 'default';

  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (cat) params.set('category', cat);
  if (sort) params.set('sort', sort);
  params.set('page', '1');
  params.set('limit', '60');

  try {
    const res = await fetch(`/api/sneakers?${params.toString()}`, { credentials: 'include' });
    const data = await res.json();
    const items = (data && data.items) ? data.items : [];

    window._products = items.map((s) => ({
      id: String(s._id),
      category: s.category || 'casual',
      price: Number(s.price || 0),
      image: s.image || 'images/1.jpg',
      name: { en: s.name || 'Sneaker', ru: s.name || 'Кроссовки' },
      desc: { en: s.desc || s.brand || '', ru: s.desc || s.brand || '' }
    }));
  } catch (e) {
  }
}

// translations
function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const txt = translations[currentLang][key] || '';
    if (el.tagName.toLowerCase() === 'input') el.placeholder = txt;
    else el.textContent = txt;
  });

  const categoryFilter = document.getElementById('categoryFilter');
  if (categoryFilter) {
    const val = categoryFilter.value || 'all';
    categoryFilter.innerHTML = `
      <option value="all">${translations[currentLang]["category.all"]}</option>
      <option value="running">${translations[currentLang]["category.running"]}</option>
      <option value="casual">${translations[currentLang]["category.casual"]}</option>
      <option value="basketball">${translations[currentLang]["category.basketball"]}</option>
    `;
    categoryFilter.value = val;
  }

  const sortSelect = document.getElementById('sortSelect');
  if (sortSelect) {
    const val = sortSelect.value || 'default';
    sortSelect.innerHTML = `
      <option value="default">${translations[currentLang]["sort.default"]}</option>
      <option value="price-asc">${translations[currentLang]["sort.price-asc"]}</option>
      <option value="price-desc">${translations[currentLang]["sort.price-desc"]}</option>
      <option value="alpha">${translations[currentLang]["sort.alpha"]}</option>
    `;
    sortSelect.value = val;
  }
}

// render products
async function renderProducts() {
  await loadProductsFromAPI();
  const list = window._products || [];

  const q = document.getElementById('searchInput')?.value.toLowerCase() || '';
  const cat = document.getElementById('categoryFilter')?.value || 'all';
  const sort = document.getElementById('sortSelect')?.value || 'default';

  let filtered = list.filter(p => {
    const name = (p.name?.[currentLang] || '').toLowerCase();
    const desc = (p.desc?.[currentLang] || '').toLowerCase();
    return (cat === 'all' || p.category === cat) && (name.includes(q) || desc.includes(q));
  });

  if (sort === 'price-asc') filtered.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);
  if (sort === 'alpha') filtered.sort((a, b) => (pText(a.name) || '').localeCompare(pText(b.name) || ''));

  function pText(nameObj) {
    return (nameObj?.[currentLang] || '');
  }

  const container = document.getElementById('productsRow');
  if (!container) return;
  container.innerHTML = '';

  filtered.forEach(p => {
    const col = document.createElement('div');
    col.className = 'col-sm-6 col-md-4';

    col.innerHTML = `
      <div class="card card-product h-100">
        <img src="${p.image}" class="card-img-top" alt="${p.name[currentLang]}">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${p.name[currentLang]}</h5>
          <p class="small-muted mb-2">${p.desc[currentLang]}</p>
          <div class="mt-auto d-flex justify-content-between align-items-center">
            <div>
              <div class="price">$${p.price.toFixed(2)}</div>
              <div class="small-muted">${p.category}</div>
            </div>
            <div>
              <button class="btn btn-sm btn-outline-secondary me-2"
                onclick="viewProduct('${p.id}')">${translations[currentLang]['btn.view']}</button>
              <button class="btn btn-sm btn-primary"
                onclick="addToCart('${p.id}')">${translations[currentLang]['btn.add']}</button>
            </div>
          </div>
        </div>
      </div>
    `;
    container.appendChild(col);
  });
}

//view modal 
function viewProduct(id) {
  const p = (window._products || []).find(x => String(x.id) === String(id));
  if (!p) return;

  const modalHtml = `
  <div class="modal fade" id="prodModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">${p.name[currentLang]}</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body">
          <img src="${p.image}" class="img-fluid mb-3" alt="${p.name[currentLang]}">
          <p>${p.desc[currentLang]}</p>
          <p class="price">$${p.price.toFixed(2)}</p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" data-bs-dismiss="modal">${translations[currentLang]['btn.close']}</button>
          <button class="btn btn-primary" onclick="addToCart('${p.id}')">${translations[currentLang]['btn.add']}</button>
        </div>
      </div>
    </div>
  </div>`;

  const div = document.createElement('div');
  div.innerHTML = modalHtml;
  document.body.appendChild(div);

  const modal = new bootstrap.Modal(div.querySelector('.modal'));
  modal.show();

  div.querySelector('.modal').addEventListener('hidden.bs.modal', () => div.remove());
}

//cart logic 
function addToCart(id) {
  const p = (window._products || []).find(x => String(x.id) === String(id));
  if (!p) return;

  const key = String(id);

  cart[key] = cart[key]
    ? { ...cart[key], qty: cart[key].qty + 1 }
    : { id: key, name: p.name, price: p.price, qty: 1 };

  localStorage.setItem('fk_cart', JSON.stringify(cart));
  updateCartCount();
  showToast(translations[currentLang]['toast.added']);
}

function removeFromCart(id) {
  const key = String(id);
  delete cart[key];
  localStorage.setItem('fk_cart', JSON.stringify(cart));
  updateCartCount();
  showToast(translations[currentLang]['toast.removed']);
}

function updateCartCount() {
  const count = Object.values(cart).reduce((s, i) => s + (i.qty || 0), 0);
  const cartCount = document.getElementById('cartCount');
  if (cartCount) cartCount.textContent = count;
  renderCart();
}

function renderCart() {
  const container = document.getElementById('cartItems');
  const totalEl = document.getElementById('cartTotal');
  if (!container || !totalEl) return;

  container.innerHTML = '';

  const items = Object.values(cart);

  if (!items.length) {
    container.innerHTML = `<p class="small-muted">${translations[currentLang]['cart.empty']}</p>`;
    totalEl.textContent = '$0.00';
    return;
  }

  let total = 0;

  items.forEach(it => {
    total += (it.price * it.qty);

    const el = document.createElement('div');
    el.className = 'd-flex align-items-center mb-2';
    el.innerHTML = `
      <div class="me-auto">
        <div>${it.name[currentLang]} <small class="small-muted">x${it.qty}</small></div>
        <div class="small-muted">$${(it.price * it.qty).toFixed(2)}</div>
      </div>
      <div>
        <button class="btn btn-sm btn-outline-danger" onclick="removeFromCart('${it.id}')">
          ${translations[currentLang]['btn.remove']}
        </button>
      </div>
    `;
    container.appendChild(el);
  });

  totalEl.textContent = `$${total.toFixed(2)}`;
}

function checkout() {
  cart = {};
  localStorage.removeItem('fk_cart');
  updateCartCount();
  showToast(translations[currentLang]['toast.checked']);

  const canvas = document.getElementById('cartCanvas');
  const off = canvas ? bootstrap.Offcanvas.getInstance(canvas) : null;
  if (off) off.hide();
}

//toast
function showToast(msg) {
  const toastEl = document.getElementById('liveToast');
  if (!toastEl) return;
  const body = document.getElementById('toastBody');
  if (body) body.textContent = msg;
  const bsToast = new bootstrap.Toast(toastEl);
  bsToast.show();
}

// filters
function resetFilters() {
  const si = document.getElementById('searchInput');
  const cf = document.getElementById('categoryFilter');
  const ss = document.getElementById('sortSelect');
  if (si) si.value = '';
  if (cf) cf.value = 'all';
  if (ss) ss.value = 'default';
  renderProducts();
}

document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Theme
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = themeToggle?.querySelector('i');
  const savedTheme = localStorage.getItem('fk_theme') || 'light';
  if (savedTheme === 'dark') document.body.classList.add('dark');
  if (themeIcon) themeIcon.className = savedTheme === 'dark' ? 'bi bi-sun-fill' : 'bi bi-moon-fill';
  themeToggle?.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    const nowDark = document.body.classList.contains('dark') ? 'dark' : 'light';
    localStorage.setItem('fk_theme', nowDark);
    if (themeIcon) themeIcon.className = nowDark === 'dark' ? 'bi bi-sun-fill' : 'bi bi-moon-fill';
  });

  // Language
  const langSelect = document.getElementById('langSelect');
  if (langSelect) {
    langSelect.value = currentLang;
    langSelect.addEventListener('change', e => {
      currentLang = e.target.value;
      localStorage.setItem('fk_lang', currentLang);
      applyTranslations();
      renderProducts();
      renderCart();
    });
  }

  // Events
  document.getElementById('searchInput')?.addEventListener('input', renderProducts);
  document.getElementById('categoryFilter')?.addEventListener('change', renderProducts);
  document.getElementById('sortSelect')?.addEventListener('change', renderProducts);
  document.getElementById('resetBtn')?.addEventListener('click', resetFilters);
  document.getElementById('checkoutBtn')?.addEventListener('click', checkout);

  applyTranslations();
  renderProducts();
  updateCartCount();
});

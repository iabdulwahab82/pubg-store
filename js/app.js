/* =========================================================================
   app.js — PUBG Store SPA controller
   Router • i18n/RTL • theme • cart • auth • checkout • reviews • FAQ
   • live chat • admin dashboard. All state persisted in localStorage.
   ========================================================================= */

const STATE = window.STATE = {
  lang: localStorage.getItem("pubg_lang") || "en",
  theme: localStorage.getItem("pubg_theme") || "dark",
  currency: localStorage.getItem("pubg_currency") || "USD",
  cart: JSON.parse(localStorage.getItem("pubg_cart") || "[]"),
  user: JSON.parse(localStorage.getItem("pubg_user") || "null"),
  products: JSON.parse(localStorage.getItem("pubg_products") || "null") || SEED_PRODUCTS,
  orders: JSON.parse(localStorage.getItem("pubg_orders") || "null") || seedOrders(),
  promo: null,           // { code, rate }
  route: "home",
  routeArg: null,
  payMethod: "card",
};

/* ---------- Persistence helpers ---------- */
const save = {
  cart:   () => localStorage.setItem("pubg_cart", JSON.stringify(STATE.cart)),
  user:   () => localStorage.setItem("pubg_user", JSON.stringify(STATE.user)),
  prod:   () => localStorage.setItem("pubg_products", JSON.stringify(STATE.products)),
  orders: () => localStorage.setItem("pubg_orders", JSON.stringify(STATE.orders)),
};

function seedOrders() {
  const names = ["Ahmed K.", "Sara M.", "Yusuf A.", "Lina H.", "Omar D.", "Fatima Z.", "Khalid R.", "Noor S."];
  const pids = ["512xxxx01", "512xxxx02", "512xxxx03", "512xxxx04", "512xxxx05"];
  const items = ["660 UC", "Royale Pass Elite", "Conqueror Account", "325 UC", "Google Play $10", "Tier Boost", "8100 UC"];
  const st = ["Delivered", "Delivered", "Processing", "Delivered", "Pending"];
  const out = [];
  for (let i = 0; i < 8; i++) {
    out.push({
      id: "PUBG-" + (10480 - i),
      customer: names[i % names.length],
      pid: pids[i % pids.length],
      item: items[i % items.length],
      total: [9.49, 9.99, 149.99, 4.99, 10, 39.99, 99.99][i % 7],
      status: st[i % st.length],
      date: new Date(Date.now() - i * 86400000 * 0.7).toISOString().slice(0, 10),
    });
  }
  return out;
}

/* ---------- Utilities ---------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function money(n) {
  const c = CURRENCIES[STATE.currency] || CURRENCIES.USD;
  const val = (Number(n) * c.rate).toLocaleString(STATE.lang === "ar" ? "ar-EG" : "en-US",
    { minimumFractionDigits: c.dec, maximumFractionDigits: c.dec });
  return c.pos === "post" ? `${val} ${c.sym}` : `${c.sym}${val}`;
}
function setCurrency(code) {
  if (!CURRENCIES[code]) return;
  STATE.currency = code;
  localStorage.setItem("pubg_currency", code);
  render(); renderCart();
}
const pname = (p) => p[STATE.lang]?.name || p.en.name;
const pdesc = (p) => p[STATE.lang]?.desc || p.en.desc;
const catName = (id) => { const c = CATEGORIES.find(c => c.id === id); return c ? t(c.key) : id; };
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const stars = (r) => "★".repeat(Math.round(r)) + "☆".repeat(5 - Math.round(r));

function toast(msg, kind = "") {
  const el = document.createElement("div");
  el.className = "toast " + kind;
  el.innerHTML = `<span>${kind === "err" ? "⚠️" : "✅"}</span><span>${escapeHtml(msg)}</span>`;
  $("#toastWrap").appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; el.style.transform = "translateY(10px)"; setTimeout(() => el.remove(), 300); }, 2600);
}

/* =========================================================================
   i18n + theme
   ========================================================================= */
function applyLang() {
  const meta = I18N[STATE.lang];
  document.documentElement.lang = STATE.lang;
  document.documentElement.dir = meta.dir;
  $$("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
  $$("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  $("#langToggle").textContent = STATE.lang === "en" ? "AR" : "EN";
  localStorage.setItem("pubg_lang", STATE.lang);
}
function toggleLang() { STATE.lang = STATE.lang === "en" ? "ar" : "en"; applyLang(); render(); renderCart(); }

function applyTheme() {
  document.documentElement.setAttribute("data-theme", STATE.theme);
  $("#themeToggle").textContent = STATE.theme === "dark" ? "🌙" : "☀️";
  localStorage.setItem("pubg_theme", STATE.theme);
}
function toggleTheme() { STATE.theme = STATE.theme === "dark" ? "light" : "dark"; applyTheme(); }

/* =========================================================================
   Router
   ========================================================================= */
function go(route, arg = null) {
  const [r, a] = route.split(":");
  STATE.route = r; STATE.routeArg = a || arg;
  window.scrollTo({ top: 0, behavior: "smooth" });
  render();
  $("#mainNav").classList.remove("open");
  $$(".nav a").forEach(x => x.classList.toggle("active",
    x.dataset.nav === route || x.dataset.nav === r || (r === "shop" && x.dataset.nav === "shop")));
}

function render() {
  const app = $("#app");
  let html = "";
  switch (STATE.route) {
    case "home":    html = viewHome(); break;
    case "shop":    html = viewShop(STATE.routeArg); break;
    case "faq":     html = viewFaq(); break;
    case "support": html = viewSupport(); break;
    case "account": html = viewAccount(); break;
    case "admin":   html = viewAdmin(); break;
    default:        html = viewHome();
  }
  app.innerHTML = `<div class="view">${html}</div>`;
  applyLang();
  bindViewEvents();
}

/* =========================================================================
   Reusable components
   ========================================================================= */
function productCard(p) {
  const onSale = p.old && p.old > p.price;
  return `
  <article class="product-card" data-product="${p.id}">
    <div class="product-thumb" style="background:linear-gradient(135deg,${p.grad[0]},${p.grad[1]})">
      <span style="filter:drop-shadow(0 6px 14px rgba(0,0,0,.4))">${p.glyph}</span>
      <div class="product-badges">
        ${p.instant ? `<span class="badge instant" data-i18n="product.instant">Instant</span>` : ""}
        ${p.popular ? `<span class="badge popular" data-i18n="product.popular">Popular</span>` : ""}
        ${onSale ? `<span class="badge sale" data-i18n="product.sale">Sale</span>` : ""}
      </div>
    </div>
    <div class="product-body">
      <span class="product-cat">${catName(p.cat)}</span>
      <h3>${escapeHtml(pname(p))}</h3>
      <div class="product-rating"><span class="stars">${stars(p.rating)}</span>${p.rating} · ${p.reviews} <span data-i18n="product.reviews">reviews</span></div>
      <div class="product-price">
        <span class="now">${money(p.price)}</span>
        ${onSale ? `<span class="old">${money(p.old)}</span>` : ""}
      </div>
      <div class="product-actions">
        <button class="btn btn-primary btn-sm" style="flex:1" data-add="${p.id}" data-i18n="product.add">Add to Cart</button>
        <button class="btn btn-ghost btn-sm" data-view="${p.id}">👁</button>
      </div>
    </div>
  </article>`;
}

/* =========================================================================
   Views
   ========================================================================= */
function viewHome() {
  const featured = STATE.products.filter(p => p.popular).slice(0, 4);
  const best = STATE.products.filter(p => p.reviews > 1000).sort((a, b) => b.reviews - a.reviews).slice(0, 8);
  return `
  <!-- Hero -->
  <section class="hero"><div class="container hero-grid">
    <div>
      <span class="hero-badge" data-i18n="hero.badge">⚡ Instant Delivery • 24/7 Support</span>
      <h1><span data-i18n="hero.title">Level Up Your PUBG Mobile Experience</span></h1>
      <p class="sub" data-i18n="hero.subtitle"></p>
      <div class="hero-cta">
        <button class="btn btn-primary" data-nav="shop" data-i18n="hero.cta1">Shop Now</button>
        <button class="btn btn-ghost" data-nav="shop:uc" data-i18n="hero.cta2">Browse UC Packs</button>
      </div>
      <div class="hero-stats">
        <div class="s"><b>250K+</b><span data-i18n="hero.stat1">Orders Delivered</span></div>
        <div class="s"><b>98K+</b><span data-i18n="hero.stat2">Happy Gamers</span></div>
        <div class="s"><b data-i18n="hero.stat3v">60 sec</b><span data-i18n="hero.stat3">Avg. Delivery</span></div>
        <div class="s"><b>24/7</b><span data-i18n="hero.stat4">Support</span></div>
      </div>
    </div>
    <div class="hero-visual">
      <div class="hero-orb"></div>
      <div class="hero-emoji">🎮</div>
      <div class="hero-chip c1">💎 <span><b>+660 UC</b></span></div>
      <div class="hero-chip c2">⚡ <span data-i18n="trust.instant">Instant Delivery</span></div>
    </div>
  </div></section>

  <!-- Trust bar -->
  <div class="trust-bar"><div class="container trust-inner">
    <div class="trust-item"><span class="ic">🔒</span><span data-i18n="trust.secure">100% Secure Payments</span></div>
    <div class="trust-item"><span class="ic">⚡</span><span data-i18n="trust.instant">Instant Delivery</span></div>
    <div class="trust-item"><span class="ic">🎧</span><span data-i18n="trust.support">24/7 Live Support</span></div>
    <div class="trust-item"><span class="ic">💰</span><span data-i18n="trust.refund">Money-Back Guarantee</span></div>
  </div></div>

  <!-- Categories -->
  <section class="section"><div class="container">
    <div class="section-head">
      <h2 data-i18n="cat.title">Shop by Category</h2>
      <p data-i18n="cat.subtitle">Everything you need to dominate the battleground</p>
    </div>
    <div class="cat-grid">
      ${CATEGORIES.map(c => `
        <div class="cat-card" data-nav="shop:${c.id}">
          <div class="ic">${c.icon}</div>
          <h3 data-i18n="${c.key}"></h3>
          <p data-i18n="${c.dkey}"></p>
          <span class="arrow">→</span>
        </div>`).join("")}
    </div>
  </div></section>

  <!-- Promo banner -->
  <section class="container">
    <div class="promo-banner">
      <div>
        <h3>🔥 ${STATE.lang === "ar" ? "خصم ٢٠٪ على كل باقات UC" : "20% OFF All UC Packs"}</h3>
        <p>${STATE.lang === "ar" ? "استخدم الكود عند الدفع — لفترة محدودة" : "Use code at checkout — limited time only"}</p>
      </div>
      <span class="code">UCBOOST</span>
    </div>
  </section>

  <!-- Featured -->
  <section class="section"><div class="container">
    <div class="section-head row">
      <div><h2 data-i18n="section.featured">Featured Products</h2><p data-i18n="section.featuredSub"></p></div>
      <button class="btn btn-ghost btn-sm" data-nav="shop" data-i18n="section.viewAll">View All</button>
    </div>
    <div class="product-grid">${featured.map(productCard).join("")}</div>
  </div></section>

  <!-- Best sellers -->
  <section class="section" style="padding-top:0"><div class="container">
    <div class="section-head row">
      <div><h2 data-i18n="section.bestsellers">Best Sellers</h2></div>
      <button class="btn btn-ghost btn-sm" data-nav="shop" data-i18n="section.viewAll">View All</button>
    </div>
    <div class="product-grid">${best.map(productCard).join("")}</div>
  </div></section>

  <!-- Reviews -->
  <section class="section"><div class="container">
    <div class="section-head"><h2 data-i18n="reviews.title">What Gamers Say</h2><p data-i18n="reviews.subtitle"></p></div>
    <div class="reviews-grid">
      ${REVIEWS.slice(0, 3).map(r => `
        <div class="review-card">
          <div class="review-head">
            <div class="review-av">${r.av}</div>
            <div><b>${escapeHtml(r.name)}</b><div class="verified">✔ <span data-i18n="reviews.verified">Verified Buyer</span></div></div>
          </div>
          <div class="stars" style="margin-bottom:8px">${stars(r.rating)}</div>
          <p>"${escapeHtml(r[STATE.lang] || r.en)}"</p>
        </div>`).join("")}
    </div>
  </div></section>

  <!-- Newsletter -->
  <section class="container" style="padding-bottom:40px">
    <div class="newsletter">
      <h2 data-i18n="news.title">Get Exclusive Deals</h2>
      <p data-i18n="news.subtitle">Subscribe for promo codes & flash sales</p>
      <form class="news-form" id="newsForm">
        <input type="email" required placeholder="Your email address" data-i18n-ph="news.placeholder" />
        <button class="btn btn-primary" type="submit" data-i18n="news.subscribe">Subscribe</button>
      </form>
    </div>
  </section>`;
}

function viewShop(cat) {
  return `
  <section class="page-head"><div class="container">
    <h1 data-i18n="shop.title">Shop All Products</h1>
    <p>${cat ? catName(cat) : ""}</p>
  </div></section>
  <section class="section" style="padding-top:20px"><div class="container">
    <div class="shop-layout">
      <aside class="filters">
        <h4 data-i18n="shop.filters">Filters</h4>
        <div class="filter-group">
          <label data-i18n="shop.category">Category</label>
          <div id="catFilters">
            <label class="filter-opt"><input type="radio" name="cat" value="" ${!cat ? "checked" : ""}/> <span data-i18n="shop.all">All</span></label>
            ${CATEGORIES.map(c => `<label class="filter-opt"><input type="radio" name="cat" value="${c.id}" ${cat === c.id ? "checked" : ""}/> ${c.icon} <span data-i18n="${c.key}"></span></label>`).join("")}
          </div>
        </div>
        <div class="filter-group">
          <label data-i18n="shop.price">Price Range</label>
          <input type="range" id="priceRange" min="0" max="200" value="200" step="5" />
          <div style="margin-top:6px"><span data-i18n="common.from">From</span> $0 — <span class="range-val" id="priceVal">$200</span></div>
        </div>
        <button class="btn btn-ghost btn-block btn-sm" id="clearFilters" data-i18n="shop.clear">Clear filters</button>
      </aside>

      <div>
        <div class="shop-toolbar">
          <span class="count"><b id="resultCount">0</b> <span data-i18n="shop.results">products found</span></span>
          <select class="select" id="sortSel">
            <option value="popular" data-i18n="shop.sortPopular">Most Popular</option>
            <option value="low" data-i18n="shop.sortLowHigh">Price: Low to High</option>
            <option value="high" data-i18n="shop.sortHighLow">Price: High to Low</option>
            <option value="rating" data-i18n="shop.sortRating">Top Rated</option>
          </select>
        </div>
        <div class="product-grid shop-grid" id="shopGrid"></div>
      </div>
    </div>
  </div></section>`;
}

function viewFaq() {
  return `
  <section class="page-head"><div class="container">
    <h1 data-i18n="faq.title">Frequently Asked Questions</h1>
    <p data-i18n="faq.subtitle"></p>
  </div></section>
  <section class="section" style="padding-top:20px"><div class="container">
    <div class="faq-list">
      ${FAQ.map((f, i) => `
        <div class="faq-item" data-faq="${i}">
          <div class="faq-q">${escapeHtml(f[STATE.lang].q)}<span class="plus">+</span></div>
          <div class="faq-a"><p>${escapeHtml(f[STATE.lang].a)}</p></div>
        </div>`).join("")}
    </div>
  </div></section>`;
}

function viewSupport() {
  return `
  <section class="page-head"><div class="container">
    <h1 data-i18n="support.title">Need Help?</h1>
    <p data-i18n="support.subtitle"></p>
  </div></section>
  <section class="section" style="padding-top:20px"><div class="container">
    <div class="cat-grid">
      <div class="cat-card" id="openChat2"><div class="ic">💬</div><h3 data-i18n="chat.title">Live Support</h3><p>${STATE.lang==="ar"?"تحدث مع فريقنا الآن":"Chat with our team now"}</p></div>
      <a class="cat-card" href="mailto:support@pubgstore.gg"><div class="ic">📧</div><h3>Email</h3><p>support@pubgstore.gg</p></a>
      <div class="cat-card" data-nav="faq"><div class="ic">❓</div><h3 data-i18n="faq.title">FAQ</h3><p data-i18n="faq.subtitle"></p></div>
    </div>
    <div class="reviews-grid" style="margin-top:22px">
      ${REVIEWS.map(r => `
        <div class="review-card">
          <div class="review-head"><div class="review-av">${r.av}</div>
            <div><b>${escapeHtml(r.name)}</b><div class="verified">✔ <span data-i18n="reviews.verified">Verified Buyer</span></div></div></div>
          <div class="stars" style="margin-bottom:8px">${stars(r.rating)}</div>
          <p>"${escapeHtml(r[STATE.lang] || r.en)}"</p>
        </div>`).join("")}
    </div>
  </div></section>`;
}

function viewAccount() {
  if (!STATE.user) { openAuth("login"); return viewHome(); }
  const mine = STATE.orders.filter(o => o.customer === STATE.user.name);
  return `
  <section class="page-head"><div class="container">
    <h1>${t("auth.welcome")}, ${escapeHtml(STATE.user.name)} 👋</h1>
    <p>${escapeHtml(STATE.user.email)}</p>
  </div></section>
  <section class="section" style="padding-top:20px"><div class="container">
    <div class="panel">
      <h3 data-i18n="auth.orders">My Orders</h3>
      <div class="table-wrap">
        <table class="admin-table">
          <thead><tr><th>ID</th><th data-i18n="admin.name">Item</th><th data-i18n="admin.priceCol">Price</th><th data-i18n="admin.status">Status</th><th>Date</th></tr></thead>
          <tbody>
            ${(mine.length ? mine : STATE.orders.slice(0,3)).map(o => `
              <tr><td>${o.id}</td><td>${escapeHtml(o.item)}</td><td>${money(o.total)}</td>
              <td><span class="pill ${o.status==="Delivered"?"ok":o.status==="Pending"?"out":"low"}">${o.status}</span></td><td>${o.date}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>
      <button class="btn btn-ghost btn-sm" id="logoutBtn" style="margin-top:16px" data-i18n="auth.logout">Logout</button>
    </div>
  </div></section>`;
}

/* =========================================================================
   Admin dashboard
   ========================================================================= */
function viewAdmin() {
  if (!STATE.user || !STATE.user.admin) {
    return `<section class="section"><div class="container">
      <div class="panel" style="text-align:center;max-width:460px;margin:40px auto">
        <div style="font-size:3rem">🔐</div>
        <h3 style="margin:12px 0" data-i18n="admin.accessDenied">Access denied. Admin login required.</h3>
        <button class="btn btn-primary" id="adminLoginBtn" data-i18n="header.login">Login</button>
      </div></div></section>`;
  }
  const revenue = STATE.orders.reduce((s, o) => s + o.total, 0);
  const sales = [42, 58, 51, 70, 64, 88, 96];
  const days = STATE.lang === "ar" ? ["أحد","إثن","ثلا","أرب","خمي","جمع","سبت"] : ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const maxS = Math.max(...sales);
  const top = [...STATE.products].sort((a, b) => b.reviews - a.reviews).slice(0, 5);
  return `
  <div class="admin-wrap"><div class="container">
    <div class="admin-head">
      <h1 data-i18n="admin.title">Admin Dashboard</h1>
      <button class="btn btn-primary btn-sm" id="addProductBtn" data-i18n="admin.addProduct">Add Product</button>
    </div>

    <div class="stat-grid">
      <div class="stat-card"><div class="ic">💰</div><b>${money(revenue * 42)}</b><span data-i18n="admin.revenue">Total Revenue</span> <span class="trend">▲ 12%</span></div>
      <div class="stat-card"><div class="ic">📦</div><b>${STATE.orders.length * 31}</b><span data-i18n="admin.orders">Orders</span> <span class="trend">▲ 8%</span></div>
      <div class="stat-card"><div class="ic">👥</div><b>98,204</b><span data-i18n="admin.customers">Customers</span> <span class="trend">▲ 5%</span></div>
      <div class="stat-card"><div class="ic">🎮</div><b>${STATE.products.length}</b><span data-i18n="admin.products">Products</span></div>
    </div>

    <div class="admin-cols">
      <div class="panel">
        <h3 data-i18n="admin.salesChart">Sales (Last 7 Days)</h3>
        <div class="bar-chart">
          ${sales.map((v, i) => `<div class="bar" style="height:${(v / maxS) * 100}%"><span>${days[i]}</span></div>`).join("")}
        </div>
      </div>
      <div class="panel">
        <h3 data-i18n="admin.topProducts">Top Products</h3>
        <div class="top-list">
          ${top.map(p => `<div class="row"><div class="t" style="background:linear-gradient(135deg,${p.grad[0]},${p.grad[1]})">${p.glyph}</div>
            <div class="n">${escapeHtml(pname(p))}</div><div class="v">${p.reviews}</div></div>`).join("")}
        </div>
      </div>
    </div>

    <div class="panel" style="margin-bottom:22px">
      <h3 data-i18n="admin.recentOrders">Recent Orders</h3>
      <div class="table-wrap">
        <table class="admin-table">
          <thead><tr><th>ID</th><th data-i18n="admin.customers">Customer</th><th>PUBG ID</th><th data-i18n="admin.name">Item</th><th data-i18n="admin.priceCol">Price</th><th data-i18n="admin.status">Status</th><th>Date</th></tr></thead>
          <tbody>
            ${STATE.orders.map(o => `<tr>
              <td>${o.id}</td><td>${escapeHtml(o.customer)}</td><td>${o.pid}</td><td>${escapeHtml(o.item)}</td><td>${money(o.total)}</td>
              <td><span class="pill ${o.status==="Delivered"?"ok":o.status==="Pending"?"out":"low"}">${o.status}</span></td><td>${o.date}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>
    </div>

    <div class="panel">
      <h3 data-i18n="admin.manageProducts">Manage Products</h3>
      <div class="table-wrap">
        <table class="admin-table">
          <thead><tr><th data-i18n="admin.name">Name</th><th data-i18n="shop.category">Category</th><th data-i18n="admin.priceCol">Price</th><th data-i18n="admin.stock">Stock</th><th data-i18n="admin.status">Status</th><th data-i18n="admin.actions">Actions</th></tr></thead>
          <tbody>
            ${STATE.products.map(p => `<tr>
              <td>${p.glyph} ${escapeHtml(pname(p))}</td><td>${catName(p.cat)}</td><td>${money(p.price)}</td><td>${p.stock}</td>
              <td><span class="pill ${p.stock>10?"ok":p.stock>0?"low":"out"}">${p.stock>10?t("product.inStock"):p.stock>0?"Low":"Out"}</span></td>
              <td><button class="icon-action" data-edit-prod="${p.id}">✏️</button><button class="icon-action" data-del-prod="${p.id}">🗑️</button></td></tr>`).join("")}
          </tbody>
        </table>
      </div>
    </div>
  </div></div>`;
}

/* =========================================================================
   Shop filtering
   ========================================================================= */
function renderShop() {
  const grid = $("#shopGrid"); if (!grid) return;
  const cat = $("input[name=cat]:checked")?.value || "";
  const max = +($("#priceRange")?.value || 200);
  const sort = $("#sortSel")?.value || "popular";
  const q = $("#searchInput").value.trim().toLowerCase();
  let list = STATE.products.filter(p =>
    (!cat || p.cat === cat) && p.price <= max &&
    (!q || pname(p).toLowerCase().includes(q) || p.en.name.toLowerCase().includes(q)));
  if (sort === "low") list.sort((a, b) => a.price - b.price);
  else if (sort === "high") list.sort((a, b) => b.price - a.price);
  else if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
  else list.sort((a, b) => b.reviews - a.reviews);
  $("#resultCount").textContent = list.length;
  grid.innerHTML = list.length ? list.map(productCard).join("")
    : `<p style="grid-column:1/-1;text-align:center;color:var(--text-dim);padding:40px" data-i18n="shop.noResults">No products match your filters.</p>`;
  applyLang();
}

/* =========================================================================
   Cart
   ========================================================================= */
function cartFind(id) { return STATE.cart.find(i => i.id === id); }
function addToCart(id, qty = 1) {
  const p = STATE.products.find(x => x.id === id); if (!p) return;
  const item = cartFind(id);
  if (item) item.qty += qty; else STATE.cart.push({ id, qty });
  save.cart(); updateCartCount(); renderCart(); toast(t("common.addedToCart"));
}
function setQty(id, qty) {
  const item = cartFind(id); if (!item) return;
  item.qty = Math.max(0, qty);
  if (item.qty === 0) STATE.cart = STATE.cart.filter(i => i.id !== id);
  save.cart(); updateCartCount(); renderCart();
}
function cartTotals() {
  const sub = STATE.cart.reduce((s, i) => {
    const p = STATE.products.find(x => x.id === i.id); return s + (p ? p.price * i.qty : 0);
  }, 0);
  const disc = STATE.promo ? sub * STATE.promo.rate : 0;
  return { sub, disc, total: sub - disc };
}
function updateCartCount() {
  const n = STATE.cart.reduce((s, i) => s + i.qty, 0);
  const el = $("#cartCount");
  el.textContent = n; el.classList.toggle("hidden", n === 0);
}
function renderCart() {
  const body = $("#cartBody"), foot = $("#cartFoot");
  if (!STATE.cart.length) {
    body.innerHTML = `<div class="cart-empty"><div class="ic">🛒</div><p data-i18n="cart.empty">Your cart is empty.</p>
      <button class="btn btn-primary btn-sm" id="cartShopBtn" style="margin-top:14px" data-i18n="cart.startShopping">Start Shopping</button></div>`;
    foot.innerHTML = "";
    applyLang();
    $("#cartShopBtn")?.addEventListener("click", () => { closeDrawer(); go("shop"); });
    return;
  }
  body.innerHTML = STATE.cart.map(i => {
    const p = STATE.products.find(x => x.id === i.id); if (!p) return "";
    return `<div class="cart-item">
      <div class="thumb" style="background:linear-gradient(135deg,${p.grad[0]},${p.grad[1]})">${p.glyph}</div>
      <div class="info">
        <h4>${escapeHtml(pname(p))}</h4>
        <div class="price">${money(p.price)}</div>
        <div class="qty-ctrl">
          <button data-dec="${p.id}">−</button><span>${i.qty}</span><button data-inc="${p.id}">+</button>
          <button class="cart-remove" data-rm="${p.id}" style="margin-inline-start:auto" data-i18n="cart.remove">Remove</button>
        </div>
      </div></div>`;
  }).join("");
  const { sub, disc, total } = cartTotals();
  foot.innerHTML = `
    <div class="promo-row">
      <input id="promoInput" placeholder="${t("cart.promo")}" value="${STATE.promo ? STATE.promo.code : ""}"/>
      <button class="btn btn-ghost btn-sm" id="promoBtn" data-i18n="cart.apply">Apply</button>
    </div>
    <div class="cart-totals">
      <div class="line"><span data-i18n="cart.subtotal">Subtotal</span><span>${money(sub)}</span></div>
      ${disc > 0 ? `<div class="line" style="color:var(--success)"><span data-i18n="cart.discount">Discount</span><span>−${money(disc)}</span></div>` : ""}
      <div class="line total"><span data-i18n="cart.total">Total</span><span>${money(total)}</span></div>
    </div>
    <button class="btn btn-primary btn-block" id="checkoutBtn" style="margin-top:14px" data-i18n="cart.checkout">Proceed to Checkout</button>`;
  applyLang();
}
function openDrawer() { $("#cartDrawer").classList.add("open"); $("#overlay").classList.add("open"); renderCart(); }
function closeDrawer() { $("#cartDrawer").classList.remove("open"); $("#overlay").classList.remove("open"); }

/* =========================================================================
   Modals: product / auth / checkout
   ========================================================================= */
function openModal(html, lg = false) {
  $("#modal").className = "modal" + (lg ? " lg" : "");
  $("#modal").innerHTML = html;
  $("#modalWrap").classList.add("open");
  applyLang();
}
function closeModal() { $("#modalWrap").classList.remove("open"); }

function openProduct(id) {
  const p = STATE.products.find(x => x.id === id); if (!p) return;
  const onSale = p.old && p.old > p.price;
  const related = STATE.products.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 3);
  openModal(`
    <div class="modal-head"><h3 data-i18n="product.details">Details</h3><button class="modal-close" data-close>✕</button></div>
    <div class="modal-body">
      <div class="pd-grid">
        <div class="pd-thumb" style="background:linear-gradient(135deg,${p.grad[0]},${p.grad[1]})">${p.glyph}
          <div class="product-badges">${p.instant ? `<span class="badge instant" data-i18n="product.instant">Instant</span>` : ""}${p.popular ? `<span class="badge popular" data-i18n="product.popular">Popular</span>` : ""}</div>
        </div>
        <div>
          <span class="product-cat">${catName(p.cat)}</span>
          <h2 style="font-size:1.5rem;margin:4px 0">${escapeHtml(pname(p))}</h2>
          <div class="product-rating"><span class="stars">${stars(p.rating)}</span>${p.rating} · ${p.reviews} <span data-i18n="product.reviews">reviews</span></div>
          <p style="color:var(--text-dim);margin:10px 0">${escapeHtml(pdesc(p))}</p>
          <div class="pd-price"><span class="now">${money(p.price)}</span>${onSale ? `<span class="old">${money(p.old)}</span>` : ""}</div>
          <div class="qty-select"><button data-mq="-1">−</button><span id="pdQty">1</span><button data-mq="1">+</button></div>
          <div style="display:flex;gap:10px">
            <button class="btn btn-primary" style="flex:1" data-add-modal="${p.id}" data-i18n="product.add">Add to Cart</button>
            <button class="btn btn-neon" data-buy-modal="${p.id}" data-i18n="product.buy">Buy Now</button>
          </div>
          <div style="margin-top:14px;color:var(--success);font-weight:700">✔ <span data-i18n="product.inStock">In Stock</span></div>
        </div>
      </div>
      ${related.length ? `<h4 style="margin:24px 0 14px" data-i18n="product.related">You may also like</h4>
        <div class="product-grid" style="grid-template-columns:repeat(3,1fr)">${related.map(productCard).join("")}</div>` : ""}
    </div>`, true);
}

function openAuth(mode = "login") {
  const isLogin = mode === "login";
  openModal(`
    <div class="modal-head"><h3 data-i18n="${isLogin ? "auth.loginTitle" : "auth.registerTitle"}">${isLogin ? "Login" : "Register"}</h3><button class="modal-close" data-close>✕</button></div>
    <div class="modal-body">
      <form id="authForm">
        ${isLogin ? "" : `<div class="field"><label data-i18n="auth.name">Full Name</label><input name="name" required /></div>`}
        <div class="field"><label data-i18n="auth.email">Email</label><input name="email" type="email" required value="${isLogin ? "" : ""}" /></div>
        <div class="field"><label data-i18n="auth.password">Password</label><input name="password" type="password" required /></div>
        <button class="btn btn-primary btn-block" type="submit" data-i18n="${isLogin ? "auth.loginBtn" : "auth.registerBtn"}">${isLogin ? "Login" : "Sign Up"}</button>
      </form>
      <div class="auth-switch">
        <span data-i18n="${isLogin ? "auth.noAccount" : "auth.haveAccount"}"></span>
        <a id="authSwitch" data-i18n="${isLogin ? "auth.registerLink" : "auth.loginLink"}"></a>
      </div>
      ${isLogin ? `<div class="auth-note" data-i18n="auth.demoNote"></div>` : ""}
    </div>`);
  $("#authSwitch").addEventListener("click", () => openAuth(isLogin ? "register" : "login"));
  $("#authForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const email = fd.get("email").trim();
    const isAdmin = email === "admin@pubgstore.gg" && fd.get("password") === "admin";
    STATE.user = {
      name: fd.get("name") || (isAdmin ? "Admin" : email.split("@")[0]),
      email, admin: isAdmin,
    };
    save.user(); updateAuthUI(); closeModal();
    toast(`${t("auth.welcome")}, ${STATE.user.name}!`);
    if (isAdmin) go("admin");
  });
}

function openCheckout() {
  if (!STATE.cart.length) { toast(t("cart.empty"), "err"); return; }
  closeDrawer();
  const { total } = cartTotals();
  const methods = [
    { id: "card", ic: "💳", key: "checkout.card" },
    { id: "wallet", ic: "📱", key: "checkout.wallet" },
    { id: "crypto", ic: "₿", key: "checkout.crypto" },
  ];
  openModal(`
    <div class="modal-head"><h3 data-i18n="checkout.title">Secure Checkout</h3><button class="modal-close" data-close>✕</button></div>
    <div class="modal-body">
      <div class="checkout-grid">
        <form id="checkoutForm">
          <h4 style="margin-bottom:12px" data-i18n="checkout.contact">Contact Details</h4>
          <div class="field"><label data-i18n="checkout.gameId">PUBG Player ID</label><input name="pid" required placeholder="5123456789" /></div>
          <div class="field"><label data-i18n="checkout.email">Email Address</label><input name="email" type="email" required value="${STATE.user?.email || ""}" /></div>
          <div class="field"><label data-i18n="checkout.phone">Phone (optional)</label><input name="phone" /></div>
          <h4 style="margin:18px 0 12px" data-i18n="checkout.payment">Payment Method</h4>
          <div class="pay-methods" id="payMethods">
            ${methods.map(m => `<div class="pay-opt ${m.id === STATE.payMethod ? "active" : ""}" data-pay="${m.id}"><span class="ic">${m.ic}</span><span data-i18n="${m.key}"></span></div>`).join("")}
          </div>
          <button class="btn btn-primary btn-block" type="submit" style="margin-top:20px" data-i18n="checkout.place">Place Order</button>
          <p style="text-align:center;color:var(--text-mute);font-size:.82rem;margin-top:10px">🔒 <span data-i18n="checkout.secure">Your payment is encrypted & secure</span></p>
        </form>
        <div class="order-summary">
          <h4 style="margin-bottom:12px" data-i18n="checkout.summary">Order Summary</h4>
          ${STATE.cart.map(i => { const p = STATE.products.find(x => x.id === i.id); return `<div class="line"><span>${escapeHtml(pname(p))} ×${i.qty}</span><span>${money(p.price * i.qty)}</span></div>`; }).join("")}
          ${STATE.promo ? `<div class="line" style="color:var(--success)"><span data-i18n="cart.discount">Discount</span><span>−${money(cartTotals().disc)}</span></div>` : ""}
          <div class="line total"><span data-i18n="cart.total">Total</span><span>${money(total)}</span></div>
        </div>
      </div>
    </div>`, true);
  $$("#payMethods .pay-opt").forEach(el => el.addEventListener("click", () => {
    STATE.payMethod = el.dataset.pay;
    $$("#payMethods .pay-opt").forEach(x => x.classList.remove("active"));
    el.classList.add("active");
  }));
  $("#checkoutForm").addEventListener("submit", (e) => { e.preventDefault(); placeOrder(new FormData(e.target)); });
}

function placeOrder(fd) {
  const { total } = cartTotals();
  const oid = "PUBG-" + Math.floor(10000 + Math.random() * 89999);
  const firstItem = STATE.products.find(x => x.id === STATE.cart[0].id);
  STATE.orders.unshift({
    id: oid,
    customer: STATE.user?.name || fd.get("email").split("@")[0],
    pid: fd.get("pid"),
    item: pname(firstItem) + (STATE.cart.length > 1 ? ` +${STATE.cart.length - 1}` : ""),
    total, status: "Delivered",
    date: new Date().toISOString().slice(0, 10),
  });
  save.orders();
  STATE.cart = []; STATE.promo = null; save.cart(); updateCartCount();
  openModal(`
    <div class="modal-head"><h3 data-i18n="checkout.success">Success</h3><button class="modal-close" data-close>✕</button></div>
    <div class="modal-body"><div class="success-box">
      <div class="ic">🎉</div>
      <h2 data-i18n="checkout.success">Order Placed Successfully!</h2>
      <div class="oid"><span data-i18n="checkout.orderId">Order ID</span>: ${oid}</div>
      <p style="color:var(--text-dim)" data-i18n="checkout.successMsg"></p>
      <button class="btn btn-primary" style="margin-top:18px" data-close data-i18n="checkout.backHome">Back to Home</button>
    </div></div>`);
}

/* =========================================================================
   Auth UI + chat
   ========================================================================= */
function updateAuthUI() {
  $("#accountBtn").textContent = STATE.user ? (STATE.user.admin ? "🛡️" : "👤") : "👤";
  $$(".nav a[data-nav=admin]").forEach(a => a.classList.toggle("hidden", !(STATE.user && STATE.user.admin)));
}

function pushChat(text, who) {
  const wrap = $("#chatMsgs");
  const el = document.createElement("div");
  el.className = "chat-msg " + who;
  el.textContent = text;
  wrap.appendChild(el);
  wrap.scrollTop = wrap.scrollHeight;
}
function initChat() {
  $("#chatMsgs").innerHTML = "";
  pushChat(t("chat.greeting"), "bot");
}

/* =========================================================================
   Event binding
   ========================================================================= */
function bindViewEvents() {
  // Home newsletter
  $("#newsForm")?.addEventListener("submit", (e) => { e.preventDefault(); e.target.reset(); toast(t("news.thanks")); });
  // Shop
  if (STATE.route === "shop") {
    renderShop();
    $$("input[name=cat]").forEach(r => r.addEventListener("change", renderShop));
    $("#priceRange")?.addEventListener("input", (e) => { $("#priceVal").textContent = "$" + e.target.value; renderShop(); });
    $("#sortSel")?.addEventListener("change", renderShop);
    $("#clearFilters")?.addEventListener("click", () => {
      $("input[name=cat][value='']").checked = true;
      $("#priceRange").value = 200; $("#priceVal").textContent = "$200"; $("#sortSel").value = "popular"; renderShop();
    });
  }
  // FAQ accordion
  $$(".faq-item").forEach(it => $(".faq-q", it).addEventListener("click", () => it.classList.toggle("open")));
  // Support chat opener
  $("#openChat2")?.addEventListener("click", () => $("#chatPanel").classList.add("open"));
  // Account logout
  $("#logoutBtn")?.addEventListener("click", () => { STATE.user = null; save.user(); updateAuthUI(); go("home"); toast("👋"); });
  // Admin
  $("#adminLoginBtn")?.addEventListener("click", () => openAuth("login"));
  $("#addProductBtn")?.addEventListener("click", openAddProduct);
  $$("[data-del-prod]").forEach(b => b.addEventListener("click", () => {
    STATE.products = STATE.products.filter(p => p.id !== b.dataset.delProd); save.prod(); render(); toast("🗑️ " + t("admin.delete"));
  }));
  $$("[data-edit-prod]").forEach(b => b.addEventListener("click", () => openEditProduct(b.dataset.editProd)));
}

/* Admin product editor */
function openAddProduct() { productForm(null); }
function openEditProduct(id) { productForm(STATE.products.find(p => p.id === id)); }
function productForm(p) {
  const edit = !!p;
  openModal(`
    <div class="modal-head"><h3 data-i18n="${edit ? "admin.edit" : "admin.addProduct"}"></h3><button class="modal-close" data-close>✕</button></div>
    <div class="modal-body"><form id="prodForm">
      <div class="field"><label>Name (EN)</label><input name="nameEn" required value="${edit ? escapeHtml(p.en.name) : ""}" /></div>
      <div class="field"><label>Name (AR)</label><input name="nameAr" dir="rtl" value="${edit ? escapeHtml(p.ar.name) : ""}" /></div>
      <div class="field"><label data-i18n="shop.category">Category</label>
        <select name="cat">${CATEGORIES.map(c => `<option value="${c.id}" ${edit && p.cat === c.id ? "selected" : ""}>${t(c.key)}</option>`).join("")}</select></div>
      <div style="display:flex;gap:12px">
        <div class="field" style="flex:1"><label data-i18n="admin.priceCol">Price</label><input name="price" type="number" step="0.01" required value="${edit ? p.price : ""}" /></div>
        <div class="field" style="flex:1"><label data-i18n="admin.stock">Stock</label><input name="stock" type="number" required value="${edit ? p.stock : 999}" /></div>
      </div>
      <div class="field"><label>Emoji</label><input name="glyph" maxlength="4" value="${edit ? p.glyph : "💎"}" /></div>
      <button class="btn btn-primary btn-block" type="submit" data-i18n="${edit ? "admin.edit" : "admin.addProduct"}"></button>
    </form></div>`);
  $("#prodForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = {
      cat: fd.get("cat"), price: +fd.get("price"), stock: +fd.get("stock"), glyph: fd.get("glyph") || "💎",
      en: { name: fd.get("nameEn"), desc: p?.en.desc || fd.get("nameEn") },
      ar: { name: fd.get("nameAr") || fd.get("nameEn"), desc: p?.ar.desc || fd.get("nameAr") || fd.get("nameEn") },
    };
    if (edit) { Object.assign(p, data); }
    else {
      STATE.products.push({ id: "p" + Date.now(), grad: ["#f59e0b", "#ef4444"], old: null, rating: 5, reviews: 0, instant: true, popular: false, ...data });
    }
    save.prod(); closeModal(); render(); toast("✅ " + t(edit ? "admin.edit" : "admin.addProduct"));
  });
}

/* =========================================================================
   Global (delegated) events
   ========================================================================= */
document.addEventListener("click", (e) => {
  const nav = e.target.closest("[data-nav]");
  if (nav) { e.preventDefault(); go(nav.dataset.nav); return; }
  const add = e.target.closest("[data-add]"); if (add) { addToCart(add.dataset.add); return; }
  const view = e.target.closest("[data-view]"); if (view) { openProduct(view.dataset.view); return; }
  const card = e.target.closest("[data-product]");
  if (card && !e.target.closest("button")) { openProduct(card.dataset.product); return; }

  // modal buttons
  const addM = e.target.closest("[data-add-modal]"); if (addM) { addToCart(addM.dataset.addModal, +($("#pdQty")?.textContent || 1)); closeModal(); openDrawer(); return; }
  const buyM = e.target.closest("[data-buy-modal]"); if (buyM) { addToCart(buyM.dataset.buyModal, +($("#pdQty")?.textContent || 1)); closeModal(); openCheckout(); return; }
  const mq = e.target.closest("[data-mq]"); if (mq) { const q = $("#pdQty"); q.textContent = Math.max(1, +q.textContent + +mq.dataset.mq); return; }

  // cart qty
  const inc = e.target.closest("[data-inc]"); if (inc) { setQty(inc.dataset.inc, cartFind(inc.dataset.inc).qty + 1); return; }
  const dec = e.target.closest("[data-dec]"); if (dec) { setQty(dec.dataset.dec, cartFind(dec.dataset.dec).qty - 1); return; }
  const rm = e.target.closest("[data-rm]"); if (rm) { setQty(rm.dataset.rm, 0); return; }

  if (e.target.closest("[data-close]")) closeModal();
});

/* =========================================================================
   Boot
   ========================================================================= */
function boot() {
  applyTheme(); applyLang(); updateAuthUI(); updateCartCount();
  $("#year").textContent = new Date().getFullYear();
  go("home");
  initChat();

  // Currency selector
  const curSel = $("#currencySel");
  curSel.innerHTML = Object.entries(CURRENCIES)
    .map(([code, c]) => `<option value="${code}">${c.flag} ${code} — ${c.sym}</option>`).join("");
  curSel.value = STATE.currency;
  curSel.addEventListener("change", () => setCurrency(curSel.value));

  // Header controls
  $("#langToggle").addEventListener("click", toggleLang);
  $("#themeToggle").addEventListener("click", toggleTheme);
  $("#menuToggle").addEventListener("click", () => $("#mainNav").classList.toggle("open"));
  $("#cartBtn").addEventListener("click", openDrawer);
  $("#accountBtn").addEventListener("click", () => STATE.user ? go("account") : openAuth("login"));
  $("#closeCart").addEventListener("click", closeDrawer);
  $("#overlay").addEventListener("click", closeDrawer);
  $("#modalBackdrop").addEventListener("click", closeModal);

  // Search
  let searchTimer;
  $("#searchInput").addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { if (STATE.route !== "shop") go("shop"); else renderShop(); }, 250);
  });

  // Cart drawer delegated buttons
  $("#cartDrawer").addEventListener("click", (e) => {
    if (e.target.id === "checkoutBtn") openCheckout();
    if (e.target.id === "promoBtn") {
      const code = $("#promoInput").value.trim().toUpperCase();
      if (PROMO_CODES[code]) { STATE.promo = { code, rate: PROMO_CODES[code] }; toast(t("cart.promoOk")); }
      else { STATE.promo = null; toast(t("cart.promoBad"), "err"); }
      renderCart();
    }
  });

  // Live chat
  $("#chatFab").addEventListener("click", () => $("#chatPanel").classList.toggle("open"));
  $("#closeChat").addEventListener("click", () => $("#chatPanel").classList.remove("open"));
  $("#chatForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = $("#chatInput").value.trim(); if (!v) return;
    pushChat(v, "me"); $("#chatInput").value = "";
    setTimeout(() => pushChat(t("chat.auto"), "bot"), 700);
  });

  // ESC closes overlays
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeModal(); closeDrawer(); $("#chatPanel").classList.remove("open"); } });
}

document.addEventListener("DOMContentLoaded", boot);

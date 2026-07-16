/* Tropical Drum, storefront logic */

const WHATSAPP_NUMBER = "233542950106";
const CHF = (n) => `CHF ${n.toFixed(2)}`;
const imgSrc = (p) => p.img || `images/products/${p.id}.jpg`;

/* Branded SVG placeholder for products whose photo is missing */
function placeholder(p) {
  const initials = p.brand.split(/\s+/).map(w => w[0]).join("").slice(0, 3).toUpperCase();
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'>
    <rect width='400' height='400' fill='#FFF6EC'/>
    <circle cx='200' cy='178' r='104' fill='#F25C1F'/>
    <circle cx='200' cy='178' r='104' fill='none' stroke='#1D3FA3' stroke-width='7'/>
    <text x='200' y='202' font-family='Georgia,serif' font-size='64' font-weight='bold'
          text-anchor='middle' fill='#FFD400'>${initials}</text>
    <text x='200' y='330' font-family='Verdana,sans-serif' font-size='19' font-weight='bold'
          text-anchor='middle' fill='#2B1607'>${p.brand.replace(/&/g, "&amp;").replace(/'/g, "")}</text>
  </svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}
function attachFallback(imgEl, product) {
  imgEl.addEventListener("error", () => { imgEl.src = placeholder(product); }, { once: true });
}

/* --- State --- */
let activeCategory = "all";
let searchTerm = "";
let cart = JSON.parse(localStorage.getItem("td-cart") || "[]");

/* --- Category chips --- */
const chipsEl = document.getElementById("categoryChips");
CATEGORIES.forEach(cat => {
  const b = document.createElement("button");
  b.className = "chip" + (cat.id === "all" ? " is-active" : "");
  b.textContent = cat.label;
  b.dataset.cat = cat.id;
  b.setAttribute("role", "tab");
  b.addEventListener("click", () => {
    activeCategory = cat.id;
    chipsEl.querySelectorAll(".chip").forEach(c => c.classList.toggle("is-active", c === b));
    renderProducts();
  });
  chipsEl.appendChild(b);
});

/* --- Search --- */
document.getElementById("searchInput").addEventListener("input", (e) => {
  searchTerm = e.target.value.trim().toLowerCase();
  renderProducts();
});

/* --- Product grid --- */
const gridEl = document.getElementById("productGrid");
const emptyEl = document.getElementById("emptyState");
const countEl = document.getElementById("resultCount");

function visibleProducts() {
  return PRODUCTS.filter(p => {
    const inCat = activeCategory === "all" || p.category === activeCategory;
    const hay = `${p.name} ${p.brand} ${p.desc}`.toLowerCase();
    return inCat && (!searchTerm || hay.includes(searchTerm));
  });
}

function renderProducts() {
  const items = visibleProducts();
  gridEl.innerHTML = "";
  emptyEl.hidden = items.length > 0;
  countEl.textContent = `${items.length} product${items.length === 1 ? "" : "s"}`;

  items.forEach((p, i) => {
    const card = document.createElement("article");
    card.className = "card";
    card.style.animationDelay = `${Math.min(i * 35, 400)}ms`;

    const media = document.createElement("div");
    media.className = "card__media";
    if (p.tag) {
      const tag = document.createElement("span");
      tag.className = "card__tag";
      tag.textContent = p.tag;
      media.appendChild(tag);
    }
    const img = document.createElement("img");
    img.src = imgSrc(p);
    img.alt = `${p.brand} ${p.name}`;
    img.loading = "lazy";
    attachFallback(img, p);
    media.appendChild(img);
    media.addEventListener("click", () => openModal(p));

    const body = document.createElement("div");
    body.className = "card__body";
    body.innerHTML = `
      <span class="card__brand">${p.brand}</span>
      <h3 class="card__name">${p.name}</h3>
      ${p.variants ? `<span class="card__variants">${p.variants.join(" · ")}</span>` : ""}
      <div class="card__row">
        <span class="card__price">${CHF(p.price)}</span>
        <button class="card__add">Add +</button>
      </div>`;
    body.querySelector(".card__name").addEventListener("click", () => openModal(p));
    body.querySelector(".card__add").addEventListener("click", () =>
      addToCart(p, p.variants ? p.variants[0] : null));

    card.append(media, body);
    gridEl.appendChild(card);
  });
}

/* --- Cart --- */
const drawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const cartCountEl = document.getElementById("cartCount");
const checkoutBtn = document.getElementById("checkoutBtn");

function saveCart() { localStorage.setItem("td-cart", JSON.stringify(cart)); }
function cartKey(id, variant) { return variant ? `${id}::${variant}` : id; }

function addToCart(product, variant) {
  const key = cartKey(product.id, variant);
  const existing = cart.find(it => it.key === key);
  if (existing) existing.qty += 1;
  else cart.push({ key, id: product.id, variant, qty: 1 });
  saveCart();
  renderCart();
  toast(`<strong>${product.name}</strong> added to basket`);
}

function changeQty(key, delta) {
  const item = cart.find(it => it.key === key);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(it => it.key !== key);
  saveCart();
  renderCart();
}

function removeItem(key) {
  cart = cart.filter(it => it.key !== key);
  saveCart();
  renderCart();
}

function cartLines() {
  return cart
    .map(it => ({ ...it, product: PRODUCTS.find(p => p.id === it.id) }))
    .filter(it => it.product);
}

function renderCart() {
  const lines = cartLines();
  cartItemsEl.innerHTML = "";

  if (!lines.length) {
    cartItemsEl.innerHTML = `<p class="cart__empty">Your basket is empty.<br>Fill it with something beautiful 🧴</p>`;
  }

  let total = 0, count = 0;
  lines.forEach(({ key, product, variant, qty }) => {
    total += product.price * qty;
    count += qty;

    const row = document.createElement("div");
    row.className = "cart-item";

    const thumb = document.createElement("div");
    thumb.className = "cart-item__thumb";
    const img = document.createElement("img");
    img.src = imgSrc(product);
    img.alt = product.name;
    attachFallback(img, product);
    thumb.appendChild(img);

    const info = document.createElement("div");
    info.innerHTML = `
      <div class="cart-item__name">${product.name}</div>
      <div class="cart-item__meta">${product.brand}${variant ? " · " + variant : ""}</div>
      <div class="cart-item__qty">
        <button class="qty-btn" data-d="-1" aria-label="Decrease quantity">−</button>
        <span>${qty}</span>
        <button class="qty-btn" data-d="1" aria-label="Increase quantity">+</button>
      </div>`;
    info.querySelectorAll(".qty-btn").forEach(b =>
      b.addEventListener("click", () => changeQty(key, +b.dataset.d)));

    const side = document.createElement("div");
    side.style.textAlign = "right";
    side.innerHTML = `
      <div class="cart-item__price">${CHF(product.price * qty)}</div>
      <button class="cart-item__remove">remove</button>`;
    side.querySelector(".cart-item__remove").addEventListener("click", () => removeItem(key));

    row.append(thumb, info, side);
    cartItemsEl.appendChild(row);
  });

  cartTotalEl.textContent = CHF(total);
  cartCountEl.textContent = count;

  const msgLines = lines.map(({ product, variant, qty }) =>
    `• ${qty}× ${product.brand} ${product.name}${variant ? ` (${variant})` : ""}, ${CHF(product.price * qty)}`);
  const msg = [
    "Hello Tropical Drum! 🌴 I'd like to order:",
    "",
    ...msgLines,
    "",
    `Total: ${CHF(total)}`,
    "",
    "Name:",
    "Delivery address:",
  ].join("\n");
  checkoutBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  checkoutBtn.classList.toggle("btn--disabled", !lines.length);
}

function openCart() {
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden", "false");
  overlay.hidden = false;
}
function closeCart() {
  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
  overlay.hidden = true;
}
document.getElementById("cartOpen").addEventListener("click", openCart);
document.getElementById("cartClose").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
checkoutBtn.addEventListener("click", (e) => { if (!cartLines().length) e.preventDefault(); });

/* --- Quick view modal --- */
const modal = document.getElementById("modal");
let modalProduct = null;
let modalVariant = null;

function openModal(p) {
  modalProduct = p;
  modalVariant = p.variants ? p.variants[0] : null;

  const img = document.getElementById("modalImg");
  img.src = imgSrc(p);
  img.alt = `${p.brand} ${p.name}`;
  attachFallback(img, p);

  document.getElementById("modalBrand").textContent = p.brand;
  document.getElementById("modalName").textContent = p.name;
  document.getElementById("modalDesc").textContent = p.desc;
  document.getElementById("modalPrice").textContent = CHF(p.price);

  const vEl = document.getElementById("modalVariants");
  vEl.innerHTML = "";
  (p.variants || []).forEach((v, i) => {
    const pill = document.createElement("button");
    pill.className = "variant-pill" + (i === 0 ? " is-active" : "");
    pill.textContent = v;
    pill.addEventListener("click", () => {
      modalVariant = v;
      vEl.querySelectorAll(".variant-pill").forEach(x => x.classList.toggle("is-active", x === pill));
    });
    vEl.appendChild(pill);
  });

  modal.hidden = false;
  document.body.style.overflow = "hidden";
}
function closeModal() {
  modal.hidden = true;
  document.body.style.overflow = "";
}
document.getElementById("modalClose").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { closeModal(); closeCart(); }
});
document.getElementById("modalAdd").addEventListener("click", () => {
  if (modalProduct) {
    addToCart(modalProduct, modalVariant);
    closeModal();
    openCart();
  }
});

/* --- Toast --- */
let toastTimer;
function toast(html) {
  const el = document.getElementById("toast");
  el.innerHTML = html;
  el.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2200);
}

/* --- Init --- */
document.getElementById("year").textContent = new Date().getFullYear();
renderProducts();
renderCart();

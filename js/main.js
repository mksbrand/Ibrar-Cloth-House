/* =========================================================
   IBRAR CLOTH HOUSE — Shared UI logic (runs on every page)
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  hideLoader();
  wireMobileNav();
  wireSearch();
  updateHeaderCounts();
  wireScrollReveal();
  updateAccountNav();
});

/* Account icon in header: shows login state */
function updateAccountNav(){
  const link = document.getElementById("account-nav-link");
  if(!link || typeof Auth === "undefined") return;
  const user = Auth.getCurrentUser();
  if(user){
    link.href = "my-orders.html";
    link.title = "Hi, " + user.name + " — My Orders";
    link.classList.add("active");
  }else{
    link.href = "account.html";
    link.title = "Login / Sign Up";
    link.classList.remove("active");
  }
}

/* Loader */
function hideLoader(){
  window.addEventListener("load", () => {
    const l = document.getElementById("loader");
    if(l){ setTimeout(() => l.classList.add("hide"), 350); }
  });
  // fallback in case load already fired
  setTimeout(() => {
    const l = document.getElementById("loader");
    if(l) l.classList.add("hide");
  }, 1200);
}

/* Mobile nav toggle */
function wireMobileNav(){
  const btn = document.querySelector(".hamburger");
  const nav = document.querySelector(".main-nav");
  if(btn && nav){
    btn.addEventListener("click", () => nav.classList.toggle("open"));
  }
}

/* Header search -> redirects to products.html?q=... (or track-order.html if it looks like an Order ID) */
function wireSearch(){
  const input = document.getElementById("search-input");
  if(!input) return;
  input.addEventListener("keydown", (e) => {
    if(e.key === "Enter" && input.value.trim()){
      const q = input.value.trim();
      if(/^ORD[\d]+$/i.test(q)){
        window.location.href = `track-order.html?order=${encodeURIComponent(q.toUpperCase())}`;
      }else{
        window.location.href = `products.html?q=${encodeURIComponent(q)}`;
      }
    }
  });
}

/* Cart / wishlist counters in header */
function updateHeaderCounts(){
  const cartCount = document.getElementById("cart-count");
  const wishCount = document.getElementById("wish-count");
  if(cartCount){
    const cart = DB.getCart();
    const total = cart.reduce((s,i) => s + i.qty, 0);
    cartCount.textContent = total;
    cartCount.style.display = total ? "flex" : "none";
  }
  if(wishCount){
    const wish = DB.getWishlist();
    wishCount.textContent = wish.length;
    wishCount.style.display = wish.length ? "flex" : "none";
  }
}

/* Toast */
let toastTimer;
function showToast(msg){
  let toast = document.getElementById("toast");
  if(!toast){
    toast = document.createElement("div");
    toast.id = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

/* Scroll reveal */
function wireScrollReveal(){
  const items = document.querySelectorAll(".reveal");
  if(!items.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.15 });
  items.forEach(el => io.observe(el));
}

/* ---------- Shared: build a product card ---------- */
function productCardHTML(p){
  const now = discountedPrice(p);
  const inWishlist = DB.getWishlist().includes(p.id);
  return `
  <div class="product-card reveal" data-id="${p.id}">
    <div class="product-media">
      <a href="product.html?id=${p.id}">
        <img src="${p.img}" alt="${p.name}" loading="lazy">
      </a>
      ${p.discount ? `<span class="badge-sale">-${p.discount}%</span>` : ""}
      <button class="wishlist-toggle ${inWishlist ? "active" : ""}" onclick="toggleWishlistBtn('${p.id}', this)" title="Add to wishlist">${inWishlist ? "♥" : "♡"}</button>
    </div>
    <div class="product-info">
      <span class="product-brand">${p.brand}</span>
      <a href="product.html?id=${p.id}"><h3 class="product-name">${p.name}</h3></a>
      <span class="stars">${starString(p.rating)} <small style="color:var(--stone)">(${p.reviewsCount||0})</small></span>
      <div class="product-price">
        <span class="price-now">${formatPKR(now)}</span>
        ${p.discount ? `<span class="price-old">${formatPKR(p.price)}</span>` : ""}
      </div>
      <div class="product-actions">
        <button class="btn btn-primary btn-sm btn-block" onclick="quickAddToCart('${p.id}')">Add to Cart</button>
      </div>
    </div>
  </div>`;
}

function starString(rating){
  const full = Math.round(rating || 0);
  return "★".repeat(full) + "☆".repeat(5-full);
}

function toggleWishlistBtn(id, btn){
  let wish = DB.getWishlist();
  if(wish.includes(id)){
    wish = wish.filter(w => w !== id);
    btn.classList.remove("active"); btn.textContent = "♡";
    showToast("Removed from wishlist");
  }else{
    wish.push(id);
    btn.classList.add("active"); btn.textContent = "♥";
    showToast("Added to wishlist");
  }
  DB.saveWishlist(wish);
  updateHeaderCounts();
}

function quickAddToCart(id, size, color, qty){
  const product = DB.getProduct(id);
  if(!product){ showToast("This product is no longer available"); return; }
  if(product.stock < 1){ showToast("Sorry, this item is out of stock"); return; }

  const cart = DB.getCart();
  size = size || "One Size"; color = color || ""; qty = qty || 1;
  const key = id + "_" + size + "_" + color;
  const existing = cart.find(i => i.key === key);
  const currentQty = existing ? existing.qty : 0;
  const allowedQty = Math.max(0, Math.min(qty, product.stock - currentQty));

  if(allowedQty < 1){
    showToast(`Only ${product.stock} in stock — you already have the max in your cart`);
    return;
  }
  if(existing){ existing.qty += allowedQty; }
  else{ cart.push({ key, id, size, color, qty: allowedQty }); }
  DB.saveCart(cart);
  updateHeaderCounts();
  showToast(allowedQty < qty ? `Only ${product.stock} in stock — added ${allowedQty}` : "Added to cart");
}

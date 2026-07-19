/* =========================================================
   IBRAR CLOTH HOUSE — Cart page logic
   ========================================================= */

function renderCart(){
  const layout = document.getElementById("cart-layout");
  let cart = DB.getCart();

  // Clean out any items whose product was deleted from the catalog since being added
  const validCart = cart.filter(item => !!DB.getProduct(item.id));
  if(validCart.length !== cart.length){
    DB.saveCart(validCart);
    cart = validCart;
    updateHeaderCounts();
  }

  if(!cart.length){
    layout.style.gridTemplateColumns = "1fr";
    layout.innerHTML = `
      <div class="empty-state">
        <div class="icon">🛍</div>
        <h3>Your cart is empty</h3>
        <p>Looks like you haven't added anything yet.</p>
        <a href="products.html" class="btn btn-primary" style="margin-top:16px;">Start Shopping</a>
      </div>`;
    return;
  }

  layout.style.gridTemplateColumns = "1fr 320px";

  const rows = cart.map(item => {
    const p = DB.getProduct(item.id);
    if(!p) return "";
    const price = discountedPrice(p);
    return `
    <div class="cart-row">
      <img src="${p.img}" alt="${p.name}">
      <div>
        <div class="product-brand">${p.brand}</div>
        <strong>${p.name}</strong>
        <div style="font-size:0.82rem; color:var(--stone);">Size: ${item.size} ${item.color ? "· Color:" : ""}</div>
        ${item.color ? `<span class="color-dot" style="width:16px;height:16px;display:inline-block;background:${item.color};vertical-align:middle;"></span>` : ""}
      </div>
      <div class="qty-selector">
        <button onclick="changeCartQty('${item.key}', -1)">−</button>
        <span>${item.qty}</span>
        <button onclick="changeCartQty('${item.key}', 1)">+</button>
      </div>
      <strong>${formatPKR(price * item.qty)}</strong>
      <button class="btn btn-outline btn-sm" onclick="removeFromCart('${item.key}')">Remove</button>
    </div>`;
  }).join("");

  const subtotal = cart.reduce((sum, item) => {
    const p = DB.getProduct(item.id);
    return p ? sum + discountedPrice(p) * item.qty : sum;
  }, 0);
  const originalTotal = cart.reduce((sum, item) => {
    const p = DB.getProduct(item.id);
    return p ? sum + p.price * item.qty : sum;
  }, 0);
  const savings = originalTotal - subtotal;

  layout.innerHTML = `
    <div>${rows}</div>
    <div class="cart-summary">
      <h3 style="margin-bottom:18px;">Order Summary</h3>
      <div class="summary-row"><span>Subtotal</span><span>${formatPKR(subtotal)}</span></div>
      <div class="summary-row"><span>Discount Savings</span><span>-${formatPKR(savings)}</span></div>
      <div class="summary-row"><span>Delivery</span><span>Calculated at delivery</span></div>
      <div class="summary-row total"><span>Total</span><span>${formatPKR(subtotal)}</span></div>
      <button class="btn btn-primary btn-block" style="margin-top:16px;" onclick="openCheckout()">Proceed to Checkout</button>
    </div>`;
}

function changeCartQty(key, delta){
  const cart = DB.getCart();
  const item = cart.find(i => i.key === key);
  if(!item) return;
  const product = DB.getProduct(item.id);
  const maxQty = product ? product.stock : 999;
  const nextQty = item.qty + delta;
  if(delta > 0 && nextQty > maxQty){
    showToast(`Only ${maxQty} in stock`);
    return;
  }
  item.qty = Math.max(1, nextQty);
  DB.saveCart(cart);
  updateHeaderCounts();
  renderCart();
}
function removeFromCart(key){
  DB.saveCart(DB.getCart().filter(i => i.key !== key));
  updateHeaderCounts();
  renderCart();
  showToast("Removed from cart");
}

function openCheckout(){
  if(!DB.getCart().length){ showToast("Your cart is empty"); return; }
  const user = Auth.getCurrentUser();
  if(!user){
    showToast("Please log in to place an order");
    window.location.href = "account.html?redirect=cart";
    return;
  }
  document.getElementById("co-name").value = user.name;
  document.getElementById("co-phone").value = user.phone;
  document.getElementById("checkout-modal").style.display = "flex";
}
function closeCheckout(){
  document.getElementById("checkout-modal").style.display = "none";
}
function placeOrder(){
  const name = document.getElementById("co-name").value.trim();
  const phone = document.getElementById("co-phone").value.trim();
  const address = document.getElementById("co-address").value.trim();
  const city = document.getElementById("co-city").value.trim();
  const notes = document.getElementById("co-notes").value.trim();

  if(!name || !phone || !address || !city){
    showToast("Please fill in all required fields");
    return;
  }

  const cart = DB.getCart();

  // Re-validate stock right before placing the order, in case it changed
  for(const item of cart){
    const p = DB.getProduct(item.id);
    if(!p){ showToast("One of your items is no longer available — please review your cart"); renderCart(); return; }
    if(item.qty > p.stock){
      showToast(`Only ${p.stock} of "${p.name}" left in stock — please update your cart`);
      return;
    }
  }

  const total = cart.reduce((sum, item) => {
    const p = DB.getProduct(item.id);
    return p ? sum + discountedPrice(p) * item.qty : sum;
  }, 0);

  const user = Auth.getCurrentUser();
  if(!user){
    showToast("Please log in to place an order");
    window.location.href = "account.html?redirect=cart";
    return;
  }

  // Snapshot each item's name/price/image at the moment of purchase, so the
  // order always shows the correct product info even if it's edited or
  // deleted from the catalog later.
  const orderItems = cart.map(item => {
    const p = DB.getProduct(item.id);
    return { ...item, name: p.name, price: discountedPrice(p), img: p.img };
  });

  DB.addOrder({
    id: "ORD" + Date.now(),
    username: user.username,
    customer: { name, phone, address, city, notes },
    items: orderItems,
    total,
    date: new Date().toISOString(),
    status: "Pending"
  });

  // Reduce stock for every item that was just ordered
  cart.forEach(item => DB.decrementStock(item.id, item.qty));

  DB.saveCart([]);
  updateHeaderCounts();
  closeCheckout();
  showToast("Order placed! We'll contact you shortly.");
  setTimeout(() => renderCart(), 500);
}

renderCart();

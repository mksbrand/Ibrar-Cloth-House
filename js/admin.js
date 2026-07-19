/* =========================================================
   IBRAR CLOTH HOUSE — Admin Dashboard logic
   ========================================================= */

const DEFAULT_PRODUCT_IMG = "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=600&q=80";

// --- Auth guard ---
if(sessionStorage.getItem("icg_admin_auth") !== "true"){
  window.location.href = "index.html";
}
function logout(){
  sessionStorage.removeItem("icg_admin_auth");
  window.location.href = "index.html";
}

// --- Tabs ---
const TAB_TITLES = {
  overview: ["Dashboard Overview", "Welcome back — here's what's happening at Ibrar Cloth House."],
  products: ["Manage Products", "Add, edit, and organize everything in your catalog."],
  brands:   ["Manage Brands", "Add new brands or switch a brand off when it's out of stock."],
  orders:   ["All Orders", "Every order placed through the storefront, newest first."],
  settings: ["Settings", "Manage your admin account and security."]
};

function showTab(name, evt){
  ["overview","products","brands","orders","settings"].forEach(t => {
    const panel = document.getElementById("tab-"+t);
    if(panel) panel.style.display = (t===name) ? "block" : "none";
  });
  document.querySelectorAll(".admin-side a[data-tab]").forEach(a => a.classList.remove("active"));
  const clicked = (evt && evt.currentTarget) ? evt.currentTarget : document.querySelector(`.admin-side a[data-tab="${name}"]`);
  if(clicked) clicked.classList.add("active");

  const meta = TAB_TITLES[name];
  if(meta){
    document.getElementById("admin-page-title").textContent = meta[0];
    document.getElementById("admin-page-sub").textContent = meta[1];
  }

  if(name==="overview") renderOverview();
  if(name==="products") renderProductTable();
  if(name==="brands") renderBrandAdmin();
  if(name==="orders") renderOrdersTable();
  if(name==="settings") resetPasswordPanel();
}

// --- Brands tab ---
function renderBrandAdmin(){
  const brands = DB.getBrands();
  const grid = document.getElementById("brand-admin-grid");
  const productCounts = {};
  DB.getProducts().forEach(p => { productCounts[p.brand] = (productCounts[p.brand]||0)+1; });

  grid.innerHTML = brands.length ? brands.map(b => `
    <div class="brand-admin-card ${b.active ? "" : "inactive"}">
      <div class="ba-name">${b.name}</div>
      <div style="font-size:0.78rem; color:var(--stone);">${productCounts[b.name]||0} product(s) · ${b.active ? "In Stock" : "Out of Stock"}</div>
      <div class="ba-actions">
        <label class="switch" title="Toggle stock availability">
          <input type="checkbox" ${b.active?"checked":""} onchange="toggleBrandRow('${b.name.replace(/'/g,"\\'")}')">
          <span class="slider"></span>
        </label>
        <button class="btn btn-outline btn-sm" onclick="deleteBrandRow('${b.name.replace(/'/g,"\\'")}')">Delete</button>
      </div>
    </div>`).join("") : `<p style="color:var(--stone);">No brands yet — add one above.</p>`;
}
function addBrandRow(){
  const nameEl = document.getElementById("nb-name");
  const logoEl = document.getElementById("nb-logo");
  const name = nameEl.value.trim();
  const logo = logoEl.value.trim();
  if(!name){ showAdminToast("Please enter a brand name"); return; }
  const ok = DB.addBrand({ name, logo });
  if(!ok){ showAdminToast("That brand already exists"); return; }
  nameEl.value = ""; logoEl.value = "";
  renderBrandAdmin();
  showAdminToast(`"${name}" added to Brands ✓`);
}
function toggleBrandRow(name){
  DB.toggleBrand(name);
  renderBrandAdmin();
}
function deleteBrandRow(name){
  if(confirm(`Delete "${name}" from your brands list? Existing products keep this brand name but it will no longer appear in the Brands page or the Add Product dropdown.`)){
    DB.deleteBrand(name);
    renderBrandAdmin();
    showAdminToast(`"${name}" removed`);
  }
}

// --- Top bar date ---
(function setAdminDate(){
  const el = document.getElementById("admin-date");
  if(el) el.textContent = new Date().toLocaleDateString(undefined, { weekday:"long", year:"numeric", month:"long", day:"numeric" });
})();

// --- Overview ---
function renderOverview(){
  const products = DB.getProducts();
  const orders = DB.getOrders();
  const lowStock = products.filter(p => p.stock <= 5).length;
  const revenue = orders.reduce((s,o) => s + o.total, 0);

  document.getElementById("stat-grid").innerHTML = `
    <div class="stat-card accent-gold"><div class="stat-icon">👕</div><div class="num">${products.length}</div><div class="label">Total Products</div></div>
    <div class="stat-card accent-maroon"><div class="stat-icon">📦</div><div class="num">${orders.length}</div><div class="label">Total Orders</div></div>
    <div class="stat-card accent-success"><div class="stat-icon">💰</div><div class="num">${formatPKR(revenue)}</div><div class="label">Total Revenue</div></div>
    <div class="stat-card accent-warn"><div class="stat-icon">⚠️</div><div class="num">${lowStock}</div><div class="label">Low Stock Items</div></div>
  `;

  const tbody = document.querySelector("#recent-orders-table tbody");
  tbody.innerHTML = orders.slice(0,5).map(o => `
    <tr><td title="${o.id}">${itemsLabel(o.items)}</td><td>${o.customer.name}</td><td>${o.customer.city}</td><td>${formatPKR(o.total)}</td><td><span class="status-pill status-${(o.status||"pending").toLowerCase()}">${o.status}</span></td></tr>
  `).join("") || `<tr><td colspan="5" style="text-align:center; color:var(--stone);">No orders yet</td></tr>`;
}

// --- Products table ---
function renderProductTable(){
  const q = (document.getElementById("admin-search")?.value || "").toLowerCase();
  const list = DB.getProducts().filter(p => !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
  document.getElementById("product-table-body").innerHTML = list.map(p => `
    <tr>
      <td><img class="admin-thumb" src="${p.img || DEFAULT_PRODUCT_IMG}" alt="${p.name}"></td>
      <td>${p.name}</td>
      <td>${p.brand}</td>
      <td>${p.category}</td>
      <td>${formatPKR(discountedPrice(p))}</td>
      <td>${p.stock <= 5 ? `<span class="pill no">${p.stock}</span>` : p.stock}</td>
      <td><span class="pill ${p.featured?'yes':'no'}">${p.featured?'Yes':'No'}</span></td>
      <td><span class="pill ${p.newArrival?'yes':'no'}">${p.newArrival?'Yes':'No'}</span></td>
      <td>
        <button class="btn btn-outline btn-sm" onclick="openProductModal('${p.id}')">Edit</button>
        <button class="btn btn-outline btn-sm" onclick="deleteProductRow('${p.id}')">Delete</button>
      </td>
    </tr>`).join("") || `<tr><td colspan="9" style="text-align:center; color:var(--stone);">No products found</td></tr>`;
}
function deleteProductRow(id){
  if(confirm("Delete this product? This cannot be undone.")){
    DB.deleteProduct(id);
    renderProductTable();
    renderOverview();
  }
}

// Turns an order's items array into a readable "item name" label,
// e.g. "Blue Kurti" or "Blue Kurti +2 more"
function itemsLabel(items){
  if(!items || !items.length) return "—";
  const first = items[0].name || DB.getProduct(items[0].id)?.name || "Item removed";
  return items.length > 1 ? `${first} +${items.length - 1} more` : first;
}

// --- Orders table ---
function renderOrdersTable(){
  const orders = DB.getOrders();
  document.getElementById("orders-table-body").innerHTML = orders.map(o => `
    <tr>
      <td title="${o.id}">${itemsLabel(o.items)}</td>
      <td>${o.customer.name}</td>
      <td>${o.customer.phone}</td>
      <td>${o.customer.city}</td>
      <td>${o.items.reduce((s,i)=>s+i.qty,0)} item(s)</td>
      <td>${formatPKR(o.total)}</td>
      <td>${new Date(o.date).toLocaleDateString()}</td>
      <td>
        <select class="status-select" onchange="changeOrderStatus('${o.id}', this.value)">
          ${ORDER_STATUSES.map(s => `<option value="${s}" ${s===o.status?"selected":""}>${s}</option>`).join("")}
        </select>
      </td>
    </tr>`).join("") || `<tr><td colspan="8" style="text-align:center; color:var(--stone);">No orders yet</td></tr>`;
}
function changeOrderStatus(id, status){
  DB.updateOrderStatus(id, status);
  showAdminToast(`Order ${id} marked as ${status}`);
  renderOverview();
}

// --- Product image upload (file → compressed base64 dataURL) ---
function handleProductImageUpload(evt){
  const file = evt.target.files && evt.target.files[0];
  if(!file) return;
  if(!file.type.startsWith("image/")){ alert("Please choose an image file."); return; }

  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      // Resize/compress so localStorage doesn't blow up
      const maxDim = 900;
      let { width, height } = img;
      if(width > maxDim || height > maxDim){
        if(width > height){ height = Math.round(height * (maxDim/width)); width = maxDim; }
        else{ width = Math.round(width * (maxDim/height)); height = maxDim; }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width; canvas.height = height;
      canvas.getContext("2d").drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
      setProductImagePreview(dataUrl);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}
function setProductImagePreview(dataUrl){
  document.getElementById("pf-img").value = dataUrl;
  const preview = document.getElementById("pf-img-preview");
  preview.src = dataUrl;
  preview.style.display = "block";
  document.getElementById("image-upload-placeholder").style.display = "none";
  document.getElementById("pf-img-remove").style.display = "inline-flex";
}
function removeProductImage(evt){
  evt.stopPropagation();
  document.getElementById("pf-img").value = "";
  document.getElementById("pf-img-file").value = "";
  document.getElementById("pf-img-preview").style.display = "none";
  document.getElementById("image-upload-placeholder").style.display = "flex";
  document.getElementById("pf-img-remove").style.display = "none";
}

// --- Product Add/Edit modal ---
function openProductModal(id){
  document.getElementById("pf-brand").innerHTML = DB.getBrands().map(b => `<option value="${b.name}">${b.name}</option>`).join("");
  const modal = document.getElementById("product-modal");
  const isEdit = !!id;
  document.getElementById("modal-title").textContent = isEdit ? "Edit Product" : "Add Product";
  document.getElementById("pf-id").value = id || "";

  const fields = ["name","brand","category","sub","gender","age","price","discount","stock","material","desc"];
  removeProductImage({ stopPropagation(){} });

  if(isEdit){
    const p = DB.getProduct(id);
    fields.forEach(f => { const el = document.getElementById("pf-"+f); if(el) el.value = p[f] ?? ""; });
    document.getElementById("pf-sizes").value = (p.sizes||[]).join(",");
    document.getElementById("pf-colors").value = (p.colors||[]).join(",");
    document.getElementById("pf-featured").checked = !!p.featured;
    document.getElementById("pf-new").checked = !!p.newArrival;
    document.getElementById("pf-best").checked = !!p.bestSeller;
    if(p.img) setProductImagePreview(p.img);
  }else{
    fields.forEach(f => { const el = document.getElementById("pf-"+f); if(el) el.value = ""; });
    document.getElementById("pf-sizes").value = "";
    document.getElementById("pf-colors").value = "";
    document.getElementById("pf-discount").value = 0;
    document.getElementById("pf-featured").checked = false;
    document.getElementById("pf-new").checked = false;
    document.getElementById("pf-best").checked = false;
  }
  modal.classList.add("open");
}
function closeProductModal(){
  document.getElementById("product-modal").classList.remove("open");
}
function saveProduct(){
  const id = document.getElementById("pf-id").value;
  const name = document.getElementById("pf-name").value.trim();
  const price = Number(document.getElementById("pf-price").value);
  if(!name || !price){ alert("Please enter at least a product name and price."); return; }

  const data = {
    name,
    brand: document.getElementById("pf-brand").value,
    category: document.getElementById("pf-category").value,
    sub: document.getElementById("pf-sub").value.trim(),
    gender: document.getElementById("pf-gender").value.trim() || "Unisex",
    age: document.getElementById("pf-age").value.trim() || "Adult",
    price,
    discount: Number(document.getElementById("pf-discount").value) || 0,
    stock: Number(document.getElementById("pf-stock").value) || 0,
    material: document.getElementById("pf-material").value.trim(),
    fabric: document.getElementById("pf-material").value.trim(),
    sizes: document.getElementById("pf-sizes").value.split(",").map(s=>s.trim()).filter(Boolean),
    colors: document.getElementById("pf-colors").value.split(",").map(s=>s.trim()).filter(Boolean),
    img: document.getElementById("pf-img").value.trim() || DEFAULT_PRODUCT_IMG,
    desc: document.getElementById("pf-desc").value.trim(),
    rating: 4.5, reviewsCount: 0,
    featured: document.getElementById("pf-featured").checked,
    newArrival: document.getElementById("pf-new").checked,
    bestSeller: document.getElementById("pf-best").checked
  };

  if(id){
    // keep existing rating/reviews when editing
    const existing = DB.getProduct(id);
    if(existing){ data.rating = existing.rating; data.reviewsCount = existing.reviewsCount; }
    DB.updateProduct(id, data);
  }else{
    data.id = "p" + Date.now();
    DB.addProduct(data);
  }
  closeProductModal();
  renderProductTable();
  renderOverview();
}

// --- Settings: change admin password ---
function resetPasswordPanel(){
  document.getElementById("pw-current").value = "";
  document.getElementById("pw-new").value = "";
  document.getElementById("pw-confirm").value = "";
  document.getElementById("pw-verify-error").classList.remove("show");
  document.getElementById("pw-update-error").classList.remove("show");
  document.getElementById("pw-step-1").style.display = "block";
  document.getElementById("pw-step-2").style.display = "none";
}
function verifyCurrentPassword(){
  const val = document.getElementById("pw-current").value;
  const errEl = document.getElementById("pw-verify-error");
  if(AdminAuth.canUnlockChange(val)){
    errEl.classList.remove("show");
    document.getElementById("pw-step-1").style.display = "none";
    document.getElementById("pw-step-2").style.display = "block";
  }else{
    errEl.classList.add("show");
  }
}
function cancelPasswordChange(){
  resetPasswordPanel();
}
function updatePassword(){
  const pw1 = document.getElementById("pw-new").value;
  const pw2 = document.getElementById("pw-confirm").value;
  const errEl = document.getElementById("pw-update-error");
  if(pw1.length < 4 || pw1 !== pw2){
    errEl.textContent = pw1.length < 4 ? "Password must be at least 4 characters." : "Passwords don't match.";
    errEl.classList.add("show");
    return;
  }
  AdminAuth.setPassword(pw1);
  errEl.classList.remove("show");
  resetPasswordPanel();
  showAdminToast("Password updated successfully ✓");
}

// --- Tiny toast (admin side doesn't load main.js) ---
function showAdminToast(msg){
  let toast = document.getElementById("admin-toast");
  if(!toast){
    toast = document.createElement("div");
    toast.id = "admin-toast";
    toast.className = "admin-toast";
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(window._adminToastTimer);
  window._adminToastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

// init
renderOverview();

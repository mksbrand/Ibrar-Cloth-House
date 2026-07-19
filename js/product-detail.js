/* =========================================================
   IBRAR CLOTH HOUSE — Product Detail rendering
   ========================================================= */

(function(){
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const root = document.getElementById("pd-root");
  const p = DB.getProduct(id);

  if(!p){
    root.innerHTML = `<div class="container"><div class="empty-state"><div class="icon">🧵</div><h3>Product not found</h3><p>It may have been removed. <a href="products.html">Browse all products</a>.</p></div></div>`;
    return;
  }

  document.title = p.name + " — Ibrar Cloth House";
  let selectedSize = p.sizes[0];
  let selectedColor = p.colors[0];
  let qty = 1;
  let activeImg = p.img;

  const now = discountedPrice(p);
  const reviews = DB.getReviews(p.id);

  root.innerHTML = `
    <div class="container">
      <div class="pd-layout">
        <div>
          <div class="pd-gallery-main"><img id="pd-main-img" src="${p.img}" alt="${p.name}"></div>
          <div class="pd-thumbs">
            <img src="${p.img}" class="active" onclick="pdSetImg(this,'${p.img}')">
            <img src="${p.img}" onclick="pdSetImg(this,'${p.img}')" style="filter:grayscale(20%)">
          </div>
        </div>
        <div class="pd-info">
          <span class="product-brand">${p.brand} · ${p.sub}</span>
          <h1>${p.name}</h1>
          <span class="stars">${starString(p.rating)} <small style="color:var(--stone)">${reviews.length} reviews</small></span>
          <div class="pd-price">
            <span class="price-now">${formatPKR(now)}</span>
            ${p.discount ? `<span class="price-old">${formatPKR(p.price)}</span><span class="badge-sale" style="position:static;">-${p.discount}%</span>` : ""}
          </div>
          <div class="pd-meta-row">
            <span>Gender: ${p.gender}</span>
            <span>Age: ${p.age}</span>
            <span>Material: ${p.material}</span>
            <span>${p.stock > 0 ? "In Stock ("+p.stock+")" : "Out of Stock"}</span>
          </div>

          <div class="option-group">
            <h5>Size</h5>
            <div class="swatch-row" id="size-row">
              ${p.sizes.map(s => `<span class="swatch ${s===selectedSize?"active":""}" onclick="pdSetSize(this,'${s}')">${s}</span>`).join("")}
            </div>
          </div>

          <div class="option-group">
            <h5>Color</h5>
            <div class="swatch-row" id="color-row">
              ${p.colors.map(c => `<span class="color-dot ${c===selectedColor?"active":""}" style="background:${c}" onclick="pdSetColor(this,'${c}')"></span>`).join("")}
            </div>
          </div>

          <div class="option-group">
            <h5>Quantity</h5>
            <div class="qty-selector">
              <button onclick="pdChangeQty(-1)">−</button>
              <span id="qty-display">1</span>
              <button onclick="pdChangeQty(1)">+</button>
            </div>
          </div>

          <div class="pd-cta-row">
            <button class="btn btn-primary" onclick="pdAddToCart('${p.id}')" ${p.stock<1?"disabled":""}>Add to Cart</button>
            <button class="btn btn-outline" onclick="pdToggleWishlist('${p.id}', this)">${DB.getWishlist().includes(p.id) ? "♥ In Wishlist" : "♡ Add to Wishlist"}</button>
            <button class="btn btn-outline" onclick="pdShare()">Share</button>
          </div>

          <p class="pd-desc">${p.desc}<br><br><strong>Fabric:</strong> ${p.fabric}</p>
        </div>
      </div>

      <div style="margin-top:60px; max-width:700px;">
        <h3 style="margin-bottom:20px;">Customer Reviews</h3>
        <div id="review-list">
          ${reviews.length ? reviews.map(r => `
            <div class="review">
              <div class="review-head"><span class="review-name">${r.name}</span><span class="review-date">${r.date}</span></div>
              <span class="stars">${starString(r.rating)}</span>
              <p style="margin-top:6px; font-size:0.92rem;">${r.comment}</p>
            </div>`).join("") : "<p style='color:var(--stone)'>No reviews yet — be the first to write one.</p>"}
        </div>
        <div style="margin-top:24px;">
          <div class="form-field"><label>Your name</label><input id="rev-name" type="text" placeholder="Your name"></div>
          <div class="form-field"><label>Rating</label>
            <select id="rev-rating"><option value="5">★★★★★</option><option value="4">★★★★☆</option><option value="3">★★★☆☆</option><option value="2">★★☆☆☆</option><option value="1">★☆☆☆☆</option></select>
          </div>
          <div class="form-field"><label>Comment</label><textarea id="rev-comment" rows="3" placeholder="Share your experience"></textarea></div>
          <button class="btn btn-primary" onclick="pdSubmitReview('${p.id}')">Submit Review</button>
        </div>
      </div>
    </div>`;

  // related products
  const related = DB.getProducts().filter(x => x.category===p.category && x.id!==p.id).slice(0,4);
  document.getElementById("related-grid").innerHTML = related.map(productCardHTML).join("") || "<p>No related products.</p>";

  window.pdSetImg = (el, src) => {
    document.getElementById("pd-main-img").src = src;
    document.querySelectorAll(".pd-thumbs img").forEach(t => t.classList.remove("active"));
    el.classList.add("active");
  };
  window.pdSetSize = (el, s) => {
    selectedSize = s;
    document.querySelectorAll("#size-row .swatch").forEach(t => t.classList.remove("active"));
    el.classList.add("active");
  };
  window.pdSetColor = (el, c) => {
    selectedColor = c;
    document.querySelectorAll("#color-row .color-dot").forEach(t => t.classList.remove("active"));
    el.classList.add("active");
  };
  window.pdChangeQty = (delta) => {
    qty = Math.max(1, qty + delta);
    document.getElementById("qty-display").textContent = qty;
  };
  window.pdAddToCart = (id) => {
    quickAddToCart(id, selectedSize, selectedColor, qty);
  };
  window.pdToggleWishlist = (id, btn) => {
    let wish = DB.getWishlist();
    if(wish.includes(id)){ wish = wish.filter(w=>w!==id); btn.textContent = "♡ Add to Wishlist"; }
    else{ wish.push(id); btn.textContent = "♥ In Wishlist"; }
    DB.saveWishlist(wish); updateHeaderCounts();
  };
  window.pdShare = () => {
    if(navigator.share){ navigator.share({ title: p.name, url: window.location.href }); }
    else{ navigator.clipboard.writeText(window.location.href); showToast("Link copied to clipboard"); }
  };
  window.pdSubmitReview = (id) => {
    const name = document.getElementById("rev-name").value.trim();
    const comment = document.getElementById("rev-comment").value.trim();
    const rating = Number(document.getElementById("rev-rating").value);
    if(!name || !comment){ showToast("Please fill in your name and comment"); return; }
    DB.addReview(id, { name, rating, comment, date: new Date().toISOString().slice(0,10) });
    showToast("Review submitted — thank you!");
    setTimeout(() => window.location.reload(), 700);
  };
})();

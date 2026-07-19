/* =========================================================
   IBRAR CLOTH HOUSE — Shop page: filter / sort / search
   ========================================================= */

(function(){
  const params = new URLSearchParams(window.location.search);
  const grid = document.getElementById("product-grid");
  const brandSelect = document.getElementById("f-brand");
  const categorySelect = document.getElementById("f-category");
  const priceRange = document.getElementById("f-price");
  const priceLabel = document.getElementById("f-price-label");
  const inStock = document.getElementById("f-instock");
  const saleOnly = document.getElementById("f-sale");
  const sortBy = document.getElementById("sort-by");
  const pageTitle = document.getElementById("page-title");
  const resultCount = document.getElementById("result-count");

  // populate brand filter
  brandSelect.innerHTML += DB.getActiveBrandNames().map(b => `<option value="${b}">${b}</option>`).join("");

  // seed filters from URL
  if(params.get("category")) categorySelect.value = params.get("category");
  if(params.get("brand")) brandSelect.value = params.get("brand");

  const CATEGORY_TITLES = { men:"Men's Clothing", women:"Women's Clothing", kids:"Kids Clothing", baskets:"Baskets", bedsheets:"Bed Sheets" };
  let titleText = "All Products";
  if(params.get("category")) titleText = CATEGORY_TITLES[params.get("category")] || (params.get("category").charAt(0).toUpperCase()+params.get("category").slice(1));
  if(params.get("brand")) titleText = params.get("brand");
  if(params.get("filter")==="new") titleText = "New Arrivals";
  if(params.get("filter")==="sale") titleText = "Sale";
  if(params.get("q")) titleText = `Search results for "${params.get("q")}"`;
  pageTitle.textContent = titleText;

  function getFiltered(){
    let list = DB.getProducts();

    const q = (params.get("q") || "").toLowerCase();
    if(q){
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.sub||"").toLowerCase().includes(q) ||
        p.gender.toLowerCase().includes(q)
      );
    }
    if(params.get("filter")==="new") list = list.filter(p => p.newArrival);
    if(params.get("filter")==="sale") list = list.filter(p => p.discount > 0);

    if(categorySelect.value) list = list.filter(p => p.category === categorySelect.value);
    if(brandSelect.value) list = list.filter(p => p.brand === brandSelect.value);
    list = list.filter(p => discountedPrice(p) <= Number(priceRange.value));
    if(inStock.checked) list = list.filter(p => p.stock > 0);
    if(saleOnly.checked) list = list.filter(p => p.discount > 0);

    switch(sortBy.value){
      case "price-asc": list.sort((a,b) => discountedPrice(a)-discountedPrice(b)); break;
      case "price-desc": list.sort((a,b) => discountedPrice(b)-discountedPrice(a)); break;
      case "discount": list.sort((a,b) => (b.discount||0)-(a.discount||0)); break;
      case "newest": list.sort((a,b) => (b.newArrival?1:0)-(a.newArrival?1:0)); break;
      default: list.sort((a,b) => (b.reviewsCount||0)-(a.reviewsCount||0));
    }
    return list;
  }

  function render(){
    const list = getFiltered();
    const q = (params.get("q") || "").trim();
    const looksLikeOrderId = /^ORD/i.test(q);
    grid.innerHTML = list.length ? list.map(productCardHTML).join("") : `
      <div class="empty-state" style="grid-column:1/-1;">
        <div class="icon">${looksLikeOrderId ? "📦" : "🔍"}</div>
        <h3>${looksLikeOrderId ? "That looks like an Order ID, not a product" : "No products match your filters"}</h3>
        <p>${looksLikeOrderId
          ? `Track your order status instead — <a href="track-order.html?order=${encodeURIComponent(q.toUpperCase())}" style="color:var(--maroon); font-weight:600;">click here to check "${q}"</a>.`
          : "Try clearing a filter or searching a different term."}</p>
      </div>`;
    resultCount.textContent = `${list.length} product${list.length===1?"":"s"} found`;
    wireScrollReveal();
  }

  [categorySelect, brandSelect, inStock, saleOnly, sortBy].forEach(el => el.addEventListener("change", render));
  priceRange.addEventListener("input", () => {
    priceLabel.textContent = formatPKR(priceRange.value);
    render();
  });
  document.getElementById("clear-filters").addEventListener("click", () => {
    categorySelect.value = ""; brandSelect.value = ""; priceRange.value = 15000;
    priceLabel.textContent = "Rs 15,000"; inStock.checked = false; saleOnly.checked = false;
    history.replaceState(null, "", "products.html");
    render();
  });

  priceLabel.textContent = formatPKR(priceRange.value);
  render();
})();

/* =========================================================
   IBRAR CLOTH HOUSE — Data Layer
   Sample catalog + localStorage-backed "database".
   Swap DB.* functions for real fetch() calls to a backend
   once one exists — the rest of the app only talks to DB.*
   ========================================================= */

const SAMPLE_PRODUCTS = [
  { id:"p1", name:"Classic Oxford Shirt", brand:"Outfitters", category:"men", sub:"Shirts", gender:"Men", age:"Adult",
    sizes:["S","M","L","XL"], colors:["#1c1b19","#f7f3ec","#6b1e23"], price:4200, discount:15, stock:24,
    material:"Cotton", fabric:"100% Cotton Twill", rating:4.5, reviewsCount:12,
    desc:"A crisp, tailored Oxford shirt cut from breathable cotton twill — smart enough for the office, easy enough for the weekend.",
    img:"https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&q=80",
    featured:true, newArrival:false, bestSeller:true },

  { id:"p2", name:"Slim Fit Denim Jeans", brand:"Levi's", category:"men", sub:"Jeans", gender:"Men", age:"Adult",
    sizes:["30","32","34","36"], colors:["#2a2823","#3b4a63"], price:6500, discount:0, stock:18,
    material:"Denim", fabric:"98% Cotton 2% Elastane", rating:4.7, reviewsCount:31,
    desc:"The everyday slim-fit denim, finished with a subtle stretch for all-day comfort and a clean silhouette.",
    img:"https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80",
    featured:true, newArrival:false, bestSeller:true },

  { id:"p3", name:"Merino Wool Sweater", brand:"J.", category:"men", sub:"Sweaters", gender:"Men", age:"Adult",
    sizes:["M","L","XL"], colors:["#6b1e23","#1c1b19"], price:7800, discount:20, stock:10,
    material:"Wool", fabric:"100% Merino Wool", rating:4.6, reviewsCount:8,
    desc:"Lightweight merino wool knit that regulates temperature beautifully — a cold-weather staple.",
    img:"https://images.unsplash.com/photo-1614251055880-ee96e4803393?w=600&q=80",
    featured:false, newArrival:true, bestSeller:false },

  { id:"p4", name:"Embroidered Silk Kurti", brand:"Khaadi", category:"women", sub:"Kurtis", gender:"Women", age:"Adult",
    sizes:["S","M","L"], colors:["#6b1e23","#c6a664"], price:5200, discount:10, stock:16,
    material:"Silk", fabric:"Pure Silk with hand embroidery", rating:4.8, reviewsCount:27,
    desc:"Hand-embroidered silk kurti with intricate thread work along the neckline — a modern take on tradition.",
    img:"https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&q=80",
    featured:true, newArrival:true, bestSeller:true },

  { id:"p5", name:"Flowy Chiffon Abaya", brand:"Sapphire", category:"women", sub:"Abayas", gender:"Women", age:"Adult",
    sizes:["S","M","L","XL"], colors:["#1c1b19"], price:8900, discount:0, stock:12,
    material:"Chiffon", fabric:"Premium Chiffon, fully lined", rating:4.9, reviewsCount:19,
    desc:"An elegant, fully-lined abaya in flowing chiffon with a matching inner slip — quietly luxurious.",
    img:"https://images.unsplash.com/photo-1594736797933-d0c6c6d2e2f8?w=600&q=80",
    featured:true, newArrival:false, bestSeller:false },

  { id:"p6", name:"Floral Wrap Dress", brand:"Bonanza", category:"women", sub:"Dresses", gender:"Women", age:"Adult",
    sizes:["S","M","L"], colors:["#c6a664","#8a8578"], price:6100, discount:25, stock:9,
    material:"Rayon", fabric:"Soft Rayon Blend", rating:4.3, reviewsCount:14,
    desc:"A breezy wrap dress with a hand-painted floral print, cut to flatter and move easily through the day.",
    img:"https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&q=80",
    featured:false, newArrival:true, bestSeller:false },

  { id:"p7", name:"Denim Jacket", brand:"Nike", category:"men", sub:"Jackets", gender:"Men", age:"Adult",
    sizes:["M","L","XL"], colors:["#3b4a63"], price:9200, discount:0, stock:7,
    material:"Denim", fabric:"Heavyweight Cotton Denim", rating:4.4, reviewsCount:6,
    desc:"A rugged, classic-cut denim jacket built to be lived in and to age gracefully.",
    img:"https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&q=80",
    featured:false, newArrival:true, bestSeller:false },

  { id:"p8", name:"Track Hoodie", brand:"Adidas", category:"men", sub:"Hoodies", gender:"Men", age:"Adult",
    sizes:["S","M","L","XL"], colors:["#1c1b19","#8a8578"], price:5400, discount:12, stock:22,
    material:"Fleece", fabric:"Cotton-Poly Fleece", rating:4.6, reviewsCount:22,
    desc:"Soft brushed-fleece hoodie with a relaxed fit — built for comfort on and off the track.",
    img:"https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&q=80",
    featured:true, newArrival:false, bestSeller:true },

  { id:"p9", name:"Boys School Shirt Set", brand:"Ideas", category:"kids", sub:"School Wear", gender:"Boys", age:"Kids",
    sizes:["4-5Y","6-7Y","8-9Y"], colors:["#f7f3ec","#3b4a63"], price:2600, discount:0, stock:30,
    material:"Cotton", fabric:"Easy-iron Cotton Blend", rating:4.5, reviewsCount:9,
    desc:"Durable, easy-iron school shirts built for the playground and the classroom alike.",
    img:"https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=600&q=80",
    featured:false, newArrival:false, bestSeller:false },

  { id:"p10", name:"Girls Party Dress", brand:"Engine", category:"kids", sub:"Party Wear", gender:"Girls", age:"Kids",
    sizes:["3-4Y","5-6Y","7-8Y"], colors:["#c6a664","#6b1e23"], price:3800, discount:18, stock:14,
    material:"Net & Satin", fabric:"Layered Net over Satin Lining", rating:4.7, reviewsCount:11,
    desc:"A twirl-worthy layered party dress with a satin lining and a delicate bow at the back.",
    img:"https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?w=600&q=80",
    featured:true, newArrival:true, bestSeller:false },

  { id:"p11", name:"Chino Trousers", brand:"Breakout", category:"men", sub:"Trousers", gender:"Men", age:"Adult",
    sizes:["30","32","34","36"], colors:["#8a8578","#1c1b19"], price:4800, discount:0, stock:20,
    material:"Cotton Twill", fabric:"Stretch Cotton Twill", rating:4.4, reviewsCount:17,
    desc:"Sharp, tapered chinos with a hint of stretch — the trouser that works for every occasion.",
    img:"https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&q=80",
    featured:false, newArrival:false, bestSeller:true },

  { id:"p12", name:"Leather Handbag", brand:"J.", category:"women", sub:"Handbags", gender:"Women", age:"Adult",
    sizes:["One Size"], colors:["#6b1e23","#1c1b19"], price:11500, discount:8, stock:6,
    material:"Leather", fabric:"Genuine Leather", rating:4.9, reviewsCount:5,
    desc:"A structured leather handbag with gold-tone hardware — the finishing touch to any outfit.",
    img:"https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80",
    featured:true, newArrival:false, bestSeller:false }
];

SAMPLE_PRODUCTS.push(
  { id:"p13", name:"Handwoven Cane Storage Basket", brand:"Khaadi", category:"baskets", sub:"Storage Baskets", gender:"Unisex", age:"Adult",
    sizes:["Small","Medium","Large"], colors:["#c6a664","#8a8578"], price:2800, discount:10, stock:15,
    material:"Cane", fabric:"Natural Handwoven Cane", rating:4.6, reviewsCount:7,
    desc:"A handwoven cane basket for stylish storage — perfect for linens, laundry, or décor.",
    img:"https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?w=600&q=80",
    featured:true, newArrival:true, bestSeller:false },

  { id:"p14", name:"Round Picnic Basket", brand:"Bonanza", category:"baskets", sub:"Picnic Baskets", gender:"Unisex", age:"Adult",
    sizes:["One Size"], colors:["#8a8578"], price:3600, discount:0, stock:11,
    material:"Wicker", fabric:"Woven Wicker with Fabric Lining", rating:4.4, reviewsCount:4,
    desc:"A sturdy round wicker basket with a fabric-lined interior — ideal for picnics and gifting.",
    img:"https://images.unsplash.com/photo-1608498294539-cd7b1a8f0e0b?w=600&q=80",
    featured:false, newArrival:true, bestSeller:false },

  { id:"p15", name:"Woven Fruit & Bread Basket Set", brand:"Ideas", category:"baskets", sub:"Kitchen Baskets", gender:"Unisex", age:"Adult",
    sizes:["Set of 2","Set of 3"], colors:["#c6a664"], price:2200, discount:5, stock:20,
    material:"Seagrass", fabric:"Natural Seagrass Weave", rating:4.5, reviewsCount:6,
    desc:"A set of woven seagrass baskets for fruit, bread, or everyday kitchen organizing.",
    img:"https://images.unsplash.com/photo-1573742891985-27dc94cef481?w=600&q=80",
    featured:false, newArrival:false, bestSeller:true },

  { id:"p16", name:"Printed Cotton Bedsheet Set (King)", brand:"Khaadi", category:"bedsheets", sub:"Bedsheet Sets", gender:"Unisex", age:"Adult",
    sizes:["Single","Double","King"], colors:["#6b1e23","#3b4a63","#c6a664"], price:5400, discount:15, stock:26,
    material:"Cotton", fabric:"100% Pure Cotton, 1 Bedsheet + 2 Pillow Covers", rating:4.7, reviewsCount:21,
    desc:"A soft, breathable printed cotton bedsheet set with two matching pillow covers — a bedroom refresh made easy.",
    img:"https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=600&q=80",
    featured:true, newArrival:false, bestSeller:true },

  { id:"p17", name:"Embroidered Comforter Bedding Set", brand:"Sapphire", category:"bedsheets", sub:"Comforter Sets", gender:"Unisex", age:"Adult",
    sizes:["Double","King"], colors:["#c6a664","#8a8578"], price:9800, discount:20, stock:9,
    material:"Cotton Blend", fabric:"Cotton-Poly Blend with Embroidered Motifs", rating:4.8, reviewsCount:13,
    desc:"A plush embroidered comforter set that brings hotel-luxury comfort home — reversible for two looks in one.",
    img:"https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&q=80",
    featured:true, newArrival:true, bestSeller:false },

  { id:"p18", name:"Kids Cartoon Bedsheet Set", brand:"Engine", category:"bedsheets", sub:"Kids Bedding", gender:"Unisex", age:"Kids",
    sizes:["Single"], colors:["#3b4a63","#c6a664"], price:3200, discount:0, stock:17,
    material:"Cotton", fabric:"Soft Cotton Blend", rating:4.6, reviewsCount:9,
    desc:"A playful printed bedsheet set sized for a single bed — soft on skin and easy to wash.",
    img:"https://images.unsplash.com/photo-1631679706909-1844bbd07221?w=600&q=80",
    featured:false, newArrival:true, bestSeller:false }
);

const DEFAULT_BRANDS = [
  { name:"Nike", logo:"", active:true },
  { name:"Adidas", logo:"", active:true },
  { name:"Levi's", logo:"", active:true },
  { name:"Outfitters", logo:"", active:true },
  { name:"Breakout", logo:"", active:true },
  { name:"Ideas", logo:"", active:true },
  { name:"Engine", logo:"", active:true },
  { name:"Bonanza", logo:"", active:true },
  { name:"J.", logo:"", active:true },
  { name:"Sapphire", logo:"", active:true },
  { name:"Khaadi", logo:"", active:true }
];

const ORDER_STATUSES = ["Pending","Processing","Shipped","Delivered","Cancelled"];

const CATEGORY_TREE = {
  men: ["Shirts","T-Shirts","Polo Shirts","Jeans","Pants","Trousers","Hoodies","Jackets","Sweaters","Traditional Wear","Shoes","Accessories"],
  women: ["Dresses","Abayas","Kurtis","Tops","Shirts","Jeans","Skirts","Jackets","Traditional Dresses","Shoes","Handbags","Accessories"],
  kids: { boys:["Shirts","T-Shirts","Jeans","Shorts","Jackets","School Wear"], girls:["Dresses","Tops","Jeans","Skirts","Party Wear","Shoes"] },
  baskets: ["Storage Baskets","Picnic Baskets","Kitchen Baskets","Gift Baskets"],
  bedsheets: ["Bedsheet Sets","Comforter Sets","Kids Bedding","Pillow Covers"]
};

const STORE_REVIEWS_SEED = [
  { name:"Ayesha M.", rating:5, comment:"Beautiful fabric quality and the delivery was faster than expected. Will shop again!", date:"2026-06-20", location:"Sargodha" },
  { name:"Bilal H.", rating:5, comment:"Ordered a bedsheet set — feels premium and the colours matched the photos exactly.", date:"2026-06-15", location:"Lahore" },
  { name:"Fatima Z.", rating:4, comment:"Great variety of brands in one place. Customer service replied quickly on WhatsApp.", date:"2026-06-05", location:"Islamabad" },
  { name:"Usman T.", rating:5, comment:"The kids' school shirts are durable and true to size. Highly recommend Ibrar Cloth House.", date:"2026-05-28", location:"Sargodha" }
];

/* ---------- Tiny localStorage "database" wrapper ---------- */
const DB = {
  _read(key, fallback){
    try{ const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch(e){ return fallback; }
  },
  _write(key, value){
    try{ localStorage.setItem(key, JSON.stringify(value)); }
    catch(e){ console.error("Storage write failed", e); }
  },
  init(){
    if(!localStorage.getItem("icg_products")){
      this._write("icg_products", SAMPLE_PRODUCTS);
    }
    if(!localStorage.getItem("icg_orders")) this._write("icg_orders", []);
    if(!localStorage.getItem("icg_reviews")) this._write("icg_reviews", this._seedReviews());
    if(!localStorage.getItem("icg_cart")) this._write("icg_cart", []);
    if(!localStorage.getItem("icg_wishlist")) this._write("icg_wishlist", []);
    if(!localStorage.getItem("icg_brands")) this._write("icg_brands", DEFAULT_BRANDS);
    if(!localStorage.getItem("icg_store_reviews")) this._write("icg_store_reviews", STORE_REVIEWS_SEED);
  },
  _seedReviews(){
    return {
      p1:[{name:"Ahmed R.",rating:5,comment:"Great fit and fabric quality, exactly as pictured.",date:"2026-06-02"}],
      p4:[{name:"Sana K.",rating:5,comment:"The embroidery is even nicer in person.",date:"2026-06-11"}]
    };
  },
  getProducts(){ return this._read("icg_products", []); },
  saveProducts(list){ this._write("icg_products", list); },
  getProduct(id){ return this.getProducts().find(p => p.id === id); },
  addProduct(p){ const list = this.getProducts(); list.unshift(p); this.saveProducts(list); },
  updateProduct(id, patch){
    const list = this.getProducts();
    const i = list.findIndex(p => p.id === id);
    if(i > -1){ list[i] = {...list[i], ...patch}; this.saveProducts(list); }
  },
  deleteProduct(id){ this.saveProducts(this.getProducts().filter(p => p.id !== id)); },
  decrementStock(id, qty){
    const list = this.getProducts();
    const i = list.findIndex(p => p.id === id);
    if(i > -1){ list[i].stock = Math.max(0, (list[i].stock||0) - qty); this.saveProducts(list); }
  },

  getCart(){ return this._read("icg_cart", []); },
  saveCart(c){ this._write("icg_cart", c); },
  getWishlist(){ return this._read("icg_wishlist", []); },
  saveWishlist(w){ this._write("icg_wishlist", w); },

  getOrders(){ return this._read("icg_orders", []); },
  addOrder(order){ const list = this.getOrders(); list.unshift(order); this._write("icg_orders", list); },
  getOrdersForUser(username){
    if(!username) return [];
    return this.getOrders().filter(o => o.username === username);
  },
  updateOrderStatus(id, status){
    const list = this.getOrders();
    const i = list.findIndex(o => o.id === id);
    if(i > -1){ list[i].status = status; this._write("icg_orders", list); }
  },

  getReviews(productId){ return this._read("icg_reviews", {})[productId] || []; },
  addReview(productId, review){
    const all = this._read("icg_reviews", {});
    all[productId] = all[productId] || [];
    all[productId].unshift(review);
    this._write("icg_reviews", all);
  },

  /* ---------- Brands (admin can add/remove/toggle stock availability) ---------- */
  getBrands(){ return this._read("icg_brands", DEFAULT_BRANDS); },
  getActiveBrandNames(){ return this.getBrands().filter(b => b.active).map(b => b.name); },
  saveBrands(list){ this._write("icg_brands", list); },
  addBrand(brand){
    const list = this.getBrands();
    if(list.some(b => b.name.toLowerCase() === brand.name.toLowerCase())) return false;
    list.push({ name: brand.name, logo: brand.logo || "", active: true });
    this.saveBrands(list);
    return true;
  },
  toggleBrand(name){
    const list = this.getBrands();
    const i = list.findIndex(b => b.name === name);
    if(i > -1){ list[i].active = !list[i].active; this.saveBrands(list); }
  },
  deleteBrand(name){ this.saveBrands(this.getBrands().filter(b => b.name !== name)); },

  /* ---------- Site-wide / store testimonials ---------- */
  getStoreReviews(){ return this._read("icg_store_reviews", STORE_REVIEWS_SEED); },
  addStoreReview(review){
    const list = this.getStoreReviews();
    list.unshift(review);
    this._write("icg_store_reviews", list);
  }
};

DB.init();

/* ---------- Shared pricing helper ---------- */
function discountedPrice(p){
  return Math.round(p.price - (p.price * (p.discount||0) / 100));
}
function formatPKR(n){
  return "Rs " + Math.round(n).toLocaleString("en-PK");
}

# Ibrar Cloth House — E-Commerce Website

A lightweight, complete clothing store website built with plain **HTML5, CSS3 and Vanilla JavaScript** — no frameworks, no build step, no server required to try it out.

## How to open it
Just double-click **`index.html`** (or right-click → Open with your browser). Every page works straight from the file system.

## What's included
- **Storefront:** Home, Shop All (with search/filter/sort), Product Detail, Cart, Wishlist, Brands, Reviews, About, Contact
- **Categories:** Men, Women, Kids (Boys & Girls), Baskets, Bed Sheets — matching the category tree in `js/data.js`
- **Product features:** multiple sizes/colors, discounts & sale badges, ratings, reviews, wishlist, related products
- **Reviews:** per-product reviews on `product.html`, plus a dedicated `reviews.html` page with site-wide stats and a general testimonial form
- **Contact form:** sends real emails via EmailJS (configured with your service/template/public key in `contact.html`) — no backend required
- **Brands:** fully admin-managed — add a brand, delete a brand, or flip a switch to mark one "out of stock" so it disappears from the storefront instantly
- **Cart & Checkout:** add/remove/update quantity, order form (name, phone, address, city, notes) — no payment gateway, cash-on-delivery style
- **Admin Panel** at `admin/index.html` — password only, no username
  - **Password: `brand`** by default — changeable from inside the dashboard (Settings tab), no code editing required
  - **Change Password:** enter your current password (or the secret override code) to unlock a new-password form. Secret code: `love you` — works even if you forget the real password.
  - **Product photos:** upload an actual image file from your device (auto-resized/compressed) instead of pasting an image URL
  - **Brands tab:** add new brands, delete brands, or toggle a brand's stock availability on/off — it appears/disappears from the storefront instantly
  - Add / Edit / Delete products, view stats, view all orders

## Customer accounts & orders
- **Sign up / Log in:** `account.html` — collects name, contact number, username, password. The header's 👤 icon links here (or to "My Orders" once logged in, shown with a green dot).
- **Forgot password:** `forgot-password.html` — enter your contact number, get sent a 6-digit code, enter it, then set a new password.
  - ⚠️ This is a static, server-less site, so there's no real SMS gateway wired up. `forgot-password.html` shows the code on-screen the way a text message normally would, so you can test the flow end-to-end. To send a real SMS, connect a provider like Twilio from a backend and swap that one step in `js/auth.js` (`Auth.requestOtp`) for a real API call.
- **Checkout requires login** so orders can be tied to an account — guests are sent to `account.html` when they try to check out.
- **My Orders:** `my-orders.html` — logged-in customers see every order they've placed with a live status badge (Pending / Processing / Shipped / Delivered / Cancelled).
- **Admin:** the Orders tab in the dashboard now has a status dropdown per order — changing it updates what the customer sees on their My Orders page immediately (same localStorage "database").

## How data is stored right now
Since this runs entirely in the browser with no server, all data (products, cart, wishlist, orders, reviews) lives in your browser's **localStorage** — that's the "database" for now. It persists between visits on the same browser/computer, and resets if you clear browser data.

`database/database.sql` is included as a ready-to-use **SQL schema** for when you're ready to move this onto a real backend (e.g. PHP/Node + MySQL) — the table structure mirrors the data shape used in `js/data.js`, so migrating is mostly a matter of swapping the `DB.*` functions in `js/data.js` for real API calls.

## Folder structure
```
ibrar-cloth-house/
├── index.html            Home page
├── products.html          Shop / listing page (filters + search)
├── product.html           Single product detail page
├── cart.html               Shopping cart + checkout
├── wishlist.html           Saved items
├── brands.html             Brand directory (admin-managed, live from localStorage)
├── reviews.html             Site-wide reviews/testimonials page
├── about.html               About Us
├── contact.html             Contact Us — real email form via EmailJS
├── account.html              Customer Login / Sign Up
├── forgot-password.html      Phone → OTP → new password
├── my-orders.html             Logged-in customer's order history + live status
├── css/style.css            All styling (design tokens at the top)
├── js/
│   ├── data.js             Sample products + localStorage "database"
│   ├── auth.js              Customer signup/login/session + forgot-password OTP logic
│   ├── main.js              Shared UI: header, search, cards, toast, account nav
│   ├── products.js          Shop page filter/sort logic
│   ├── product-detail.js    Product page rendering
│   ├── cart.js               Cart + checkout logic (stock-aware, login-gated)
│   ├── admin.js               Admin dashboard logic (products, orders + status, settings, image upload)
│   └── admin-auth.js          Shared password/secret-code helpers for admin login + settings
├── admin/
│   ├── index.html            Admin login (password: brand, or your changed password)
│   └── dashboard.html        Admin dashboard (Overview / Products / Orders / Settings)
└── database/database.sql    SQL schema for a future real backend
```

## Customizing
- **Shop name:** edit the `.brand-name` text in each HTML file's header (search & replace "Ibrar Cloth House").
- **Products:** either use the Admin Panel, or edit `SAMPLE_PRODUCTS` in `js/data.js` directly.
- **Brands:** use the Admin Panel's Brands tab (add / delete / toggle stock availability) — no code editing needed. `DEFAULT_BRANDS` in `js/data.js` is just the starting seed list.
- **Contact form email:** the EmailJS service ID, template ID, and public key are set in `contact.html` — update the `emailjs.init()` and `emailjs.send()` calls there if you ever change EmailJS accounts.
- **Colors/fonts:** edit the CSS variables at the top of `css/style.css`.
- **Admin password:** change it from Settings inside the dashboard (no code editing needed). If you ever forget it, use the secret code `love you` on the Settings → Change Password screen to reset it.

## Note on scale
This was intentionally kept simple and dependency-free for a small local shop (a handful of concurrent visitors). If you outgrow localStorage (need real multi-device data, real user accounts, or many products), plug in the SQL schema and a small backend — the front-end is already structured to make that swap straightforward.

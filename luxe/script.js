/* LUXE. — store logic: products, filters, cart (localStorage), quick view, checkout */
"use strict";

const PRODUCTS = [
  // Vantique Noire perfumes
  { id:"royal-oud", name:"Royal Oud", cat:"perfumes", catLabel:"Vantique Noire · Perfume · 100ml", price:12000, rating:5,
    img:"images/royal-oud.jpg", tag:"Bestseller",
    desc:"Deep oud, smoked amber and a whisper of saffron. Our signature scent — bold, warm, unforgettable. Lasts 12+ hours." },
  { id:"ocean-breeze", name:"Ocean Breeze", cat:"perfumes", catLabel:"Vantique Noire · Perfume · 100ml", price:6500, rating:5,
    img:"images/ocean-breeze.jpg", tag:"",
    desc:"Fresh sea salt, bergamot and white musk. Clean and airy — the everyday scent that never tries too hard." },
  { id:"amber-touch", name:"Amber Touch", cat:"perfumes", catLabel:"Vantique Noire · Perfume · 100ml", price:8500, rating:4,
    img:"images/amber-touch.jpg", tag:"",
    desc:"Warm amber, vanilla and sandalwood. Soft, golden and elegant — made for evenings and special days." },
  { id:"midnight", name:"Midnight", cat:"perfumes", catLabel:"Vantique Noire · Perfume · 100ml", price:9500, rating:5,
    img:"images/midnight.jpg", tag:"New",
    desc:"Black pepper, dark rose and vetiver. Mysterious and magnetic — the scent of after-dark confidence." },
  // Naxora watches
  { id:"naxora-classic", name:"Naxora Classic Gold", cat:"watches", catLabel:"Watch · Automatic", price:45000, rating:5,
    img:"images/naxora-classic.jpg", tag:"Bestseller",
    desc:"Classic gold case, black leather strap, sapphire glass. Automatic movement, 5 ATM water resistance." },
  { id:"naxora-royal", name:"Naxora Royal Chrono", cat:"watches", catLabel:"Watch · Chronograph", price:85000, rating:5,
    img:"images/naxora-royal.jpg", tag:"Limited",
    desc:"Gold chronograph with a steel-gold bracelet. Our flagship — built for those who arrive and are noticed." },
  { id:"naxora-minimal", name:"Naxora Minimal White", cat:"watches", catLabel:"Watch · Quartz", price:18000, rating:4,
    img:"images/naxora-minimal.jpg", tag:"",
    desc:"Clean white dial, slim case, black leather strap. Quiet luxury for every day — light, sharp, timeless." },
  { id:"naxora-sport", name:"Naxora Sport Black", cat:"watches", catLabel:"Watch · Sport", price:32000, rating:4,
    img:"images/naxora-sport.jpg", tag:"",
    desc:"Matte black case with gold details, luminous hands, 10 ATM. Made for movement — gym, road, or boardroom." },
  // Tech
  { id:"earbuds", name:"LUXE Buds Pro", cat:"tech", catLabel:"Audio · Wireless", price:14500, rating:5,
    img:"images/earbuds.jpg", tag:"New",
    desc:"Wireless earbuds with active noise cancelling, 30-hour battery and deep, clean bass. Black with gold trim." },
  { id:"smartwatch", name:"LUXE Watch S", cat:"tech", catLabel:"Smartwatch", price:32000, rating:4,
    img:"images/smartwatch.jpg", tag:"",
    desc:"AMOLED display, heart-rate and sleep tracking, 10-day battery. Gold case, black strap — smart, but make it classy." },
  { id:"wallet", name:"LUXE Leather Wallet", cat:"tech", catLabel:"Accessory · Leather", price:6500, rating:5,
    img:"images/wallet.jpg", tag:"",
    desc:"Full-grain black leather, gold stitching, RFID-blocking. Holds 8 cards and folds flat — ages beautifully." },
  { id:"sunglasses", name:"LUXE Gold Shades", cat:"tech", catLabel:"Eyewear · UV400", price:9800, rating:4,
    img:"images/sunglasses.jpg", tag:"",
    desc:"Black lenses, gold frames, UV400 protection. Polarised and feather-light — summer, all year round." },
];

const FREE_DELIVERY_OVER = 20000;
const DELIVERY_FEE = 300;
const CART_KEY = "luxe_cart_v1";

const fmt = n => "Rs " + n.toLocaleString("en-PK");
const $ = s => document.querySelector(s);
const grid = $("#prodGrid");

let cart = [];
try { cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]"); } catch (e) { cart = []; }
let activeFilter = "all";
let activeSort = "featured";
let searchTerm = "";
let qvId = null, qvQty = 1;

/* ---------- Render products ---------- */
function stars(n) { return "★".repeat(n) + "☆".repeat(5 - n); }

function visibleProducts() {
  let list = PRODUCTS.filter(p =>
    (activeFilter === "all" || p.cat === activeFilter) &&
    (!searchTerm || (p.name + " " + p.catLabel + " " + p.desc).toLowerCase().includes(searchTerm))
  );
  if (activeSort === "low") list = [...list].sort((a, b) => a.price - b.price);
  if (activeSort === "high") list = [...list].sort((a, b) => b.price - a.price);
  return list;
}

function renderProducts() {
  const list = visibleProducts();
  $("#noResults").hidden = list.length > 0;
  grid.innerHTML = list.map(p => `
    <article class="prod" data-id="${p.id}" tabindex="0" role="button" aria-label="View ${p.name}">
      <div class="prod-img">
        ${p.tag ? `<span class="prod-tag">${p.tag}</span>` : ""}
        <img src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.onerror=null;this.src='images/hero.jpg'">
      </div>
      <div class="prod-body">
        <span class="prod-cat">${p.catLabel}</span>
        <h3>${p.name}</h3>
        <p class="prod-desc">${p.desc.split(".")[0]}.</p>
        <div class="stars" aria-label="${p.rating} out of 5 stars">${stars(p.rating)}</div>
        <div class="prod-foot">
          <span class="price">${fmt(p.price)}</span>
          <button class="add-btn" data-add="${p.id}">Add to Cart</button>
        </div>
      </div>
    </article>`).join("");
}

grid.addEventListener("click", e => {
  const add = e.target.closest("[data-add]");
  if (add) { e.stopPropagation(); addToCart(add.dataset.add, 1); return; }
  const card = e.target.closest(".prod");
  if (card) openQuickView(card.dataset.id);
});
grid.addEventListener("keydown", e => {
  if (e.key === "Enter") {
    const card = e.target.closest(".prod");
    if (card) openQuickView(card.dataset.id);
  }
});

/* ---------- Filters / sort / search ---------- */
$("#filters").addEventListener("click", e => {
  const btn = e.target.closest(".chip");
  if (!btn) return;
  document.querySelectorAll("#filters .chip").forEach(c => c.classList.remove("active"));
  btn.classList.add("active");
  activeFilter = btn.dataset.filter;
  renderProducts();
});
document.querySelectorAll(".col-card").forEach(card => {
  card.addEventListener("click", () => {
    const f = card.dataset.filter;
    document.querySelectorAll("#filters .chip").forEach(c => c.classList.toggle("active", c.dataset.filter === f));
    activeFilter = f;
    renderProducts();
    document.getElementById("shop").scrollIntoView({ behavior: "smooth" });
  });
});
$("#sortSelect").addEventListener("change", e => { activeSort = e.target.value; renderProducts(); });
const searchInput = $("#searchInput");
function applySearch() {
  searchTerm = searchInput.value.trim().toLowerCase();
  renderProducts();
  if (searchTerm) document.getElementById("shop").scrollIntoView({ behavior: "smooth" });
}
searchInput.addEventListener("input", applySearch);
$("#searchGo").addEventListener("click", applySearch);
$("#searchToggle").addEventListener("click", () => {
  $("#searchBar").classList.toggle("open");
  if ($("#searchBar").classList.contains("open")) searchInput.focus();
});

/* ---------- Cart ---------- */
function saveCart() { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }
function cartCount() { return cart.reduce((s, i) => s + i.qty, 0); }
function cartSubtotal() { return cart.reduce((s, i) => s + i.qty * PRODUCTS.find(p => p.id === i.id).price, 0); }

function addToCart(id, qty) {
  const line = cart.find(i => i.id === id);
  if (line) line.qty += qty; else cart.push({ id, qty });
  saveCart(); renderCart();
  const p = PRODUCTS.find(x => x.id === id);
  toast(`${p.name} added to cart ✓`);
  const cc = $("#cartCount");
  cc.style.transform = "scale(1.4)"; setTimeout(() => cc.style.transform = "", 200);
}
function setQty(id, qty) {
  const line = cart.find(i => i.id === id);
  if (!line) return;
  line.qty = qty;
  if (line.qty <= 0) cart = cart.filter(i => i.id !== id);
  saveCart(); renderCart();
}
function renderCart() {
  $("#cartCount").textContent = cartCount();
  $("#drawerCount").textContent = cartCount() ? `(${cartCount()} items)` : "";
  const box = $("#cartItems");
  $("#cartEmpty").hidden = cart.length > 0;
  $("#cartFoot").hidden = cart.length === 0;
  box.innerHTML = cart.map(i => {
    const p = PRODUCTS.find(x => x.id === i.id);
    return `<div class="cart-item">
      <img src="${p.img}" alt="${p.name}">
      <div>
        <h4>${p.name}</h4>
        <span class="ci-price">${fmt(p.price)} each</span>
        <div class="ci-qty">
          <button data-dec="${p.id}" aria-label="Decrease">−</button>
          <span>${i.qty}</span>
          <button data-inc="${p.id}" aria-label="Increase">+</button>
        </div>
      </div>
      <div class="ci-right">
        <div class="ci-total">${fmt(p.price * i.qty)}</div>
        <button class="ci-remove" data-rem="${p.id}">Remove</button>
      </div>
    </div>`;
  }).join("");
  const sub = cartSubtotal();
  const delivery = sub === 0 ? 0 : (sub >= FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE);
  $("#cartSubtotal").textContent = fmt(sub);
  $("#cartDelivery").textContent = sub === 0 ? "—" : (delivery === 0 ? "FREE" : fmt(delivery));
  $("#freeNote").textContent = sub > 0 && sub < FREE_DELIVERY_OVER
    ? `Add ${fmt(FREE_DELIVERY_OVER - sub)} more for FREE delivery.`
    : (sub >= FREE_DELIVERY_OVER ? "✓ You've unlocked FREE delivery." : "");
  $("#cartTotal").textContent = fmt(sub + delivery);
}
$("#cartItems").addEventListener("click", e => {
  const inc = e.target.closest("[data-inc]");
  const dec = e.target.closest("[data-dec]");
  const rem = e.target.closest("[data-rem]");
  if (inc) setQty(inc.dataset.inc, (cart.find(i => i.id === inc.dataset.inc) || { qty: 0 }).qty + 1);
  if (dec) setQty(dec.dataset.dec, (cart.find(i => i.id === dec.dataset.dec) || { qty: 0 }).qty - 1);
  if (rem) setQty(rem.dataset.rem, 0);
});

/* ---------- Drawer / modals ---------- */
function openCart() { $("#cartDrawer").hidden = false; document.body.style.overflow = "hidden"; }
function closeCart() { $("#cartDrawer").hidden = true; document.body.style.overflow = ""; }
$("#cartBtn").addEventListener("click", openCart);
document.querySelectorAll("[data-close-cart]").forEach(el => el.addEventListener("click", closeCart));

function openQuickView(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  qvId = id; qvQty = 1; $("#qvQty").textContent = "1";
  $("#qvImg").src = p.img; $("#qvImg").alt = p.name;
  $("#qvCat").textContent = p.catLabel;
  $("#qvName").textContent = p.name;
  $("#qvStars").textContent = stars(p.rating);
  $("#qvStars").setAttribute("aria-label", p.rating + " out of 5 stars");
  $("#qvPrice").textContent = fmt(p.price);
  $("#qvDesc").textContent = p.desc;
  $("#quickView").hidden = false; document.body.style.overflow = "hidden";
}
function closeQuickView() { $("#quickView").hidden = true; document.body.style.overflow = ""; }
document.querySelectorAll("#quickView [data-close]").forEach(el => el.addEventListener("click", closeQuickView));
$("#qvMinus").addEventListener("click", () => { qvQty = Math.max(1, qvQty - 1); $("#qvQty").textContent = qvQty; });
$("#qvPlus").addEventListener("click", () => { qvQty = Math.min(9, qvQty + 1); $("#qvQty").textContent = qvQty; });
$("#qvAdd").addEventListener("click", () => { addToCart(qvId, qvQty); closeQuickView(); openCart(); });
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { closeQuickView(); closeCart(); closeCheckout(); }
});

/* ---------- Checkout ---------- */
function openCheckout() {
  if (!cart.length) { toast("Your cart is empty."); return; }
  closeCart();
  const sub = cartSubtotal();
  const delivery = sub >= FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE;
  $("#coTotal").textContent = fmt(sub + delivery);
  $("#coFormWrap").hidden = false; $("#coSuccess").hidden = true;
  $("#checkoutModal").hidden = false; document.body.style.overflow = "hidden";
}
function closeCheckout() { $("#checkoutModal").hidden = true; document.body.style.overflow = ""; }
$("#checkoutBtn").addEventListener("click", openCheckout);
document.querySelectorAll("[data-close-co]").forEach(el => el.addEventListener("click", closeCheckout));

$("#checkoutForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = $("#coName").value.trim();
  const phone = $("#coPhone").value.trim();
  const address = $("#coAddress").value.trim();
  const city = $("#coCity").value.trim();
  let ok = true;
  const setErr = (id, msg) => { $(id).textContent = msg; if (msg) ok = false; };
  setErr("#eName", name.length < 3 ? "Please enter your full name." : "");
  setErr("#ePhone", /^(\+92|0)?3\d{2}[- ]?\d{7}$/.test(phone.replace(/\s/g, "")) ? "" : "Enter a valid Pakistani mobile, e.g. 0316-2563671.");
  setErr("#eAddress", address.length < 8 ? "Please enter your full delivery address." : "");
  setErr("#eCity", city.length < 3 ? "Please enter your city." : "");
  if (!ok) return;

  const pay = document.querySelector('input[name="pay"]:checked').value;
  const sub = cartSubtotal();
  const delivery = sub >= FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE;
  const total = sub + delivery;
  const orderNo = "LX-2026-" + String(Math.floor(1000 + Math.random() * 9000));
  const items = cart.map(i => {
    const p = PRODUCTS.find(x => x.id === i.id);
    return `${p.name} x${i.qty} — ${fmt(p.price * i.qty)}`;
  }).join("\n");
  $("#orderNo").textContent = orderNo;
  $("#orderSummary").textContent = `${items.split("\n").length} item(s) · ${pay} · Total ${fmt(total)} · Deliver to ${city}.`;
  const waText = encodeURIComponent(
    `Hello LUXE! New order ${orderNo}\n\n${items}\n\nDelivery: ${delivery === 0 ? "FREE" : fmt(delivery)}\nTotal: ${fmt(total)}\nPayment: ${pay}\n\nName: ${name}\nPhone: ${phone}\nAddress: ${address}, ${city}`
  );
  $("#waOrder").href = `https://wa.me/923162563671?text=${waText}`;
  $("#coFormWrap").hidden = true; $("#coSuccess").hidden = false;
  cart = []; saveCart(); renderCart();
});

/* ---------- Header / nav / toast / reveal ---------- */
$("#menuBtn").addEventListener("click", () => $("#nav").classList.toggle("open"));
document.querySelectorAll("#nav a").forEach(a => a.addEventListener("click", () => $("#nav").classList.remove("open")));
window.addEventListener("scroll", () => {
  $("#header").classList.toggle("scrolled", window.scrollY > 10);
  const sections = ["shop", "collections", "about", "contact"];
  let current = "shop";
  sections.forEach(id => {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top < 140) current = id;
  });
  document.querySelectorAll(".nav-link").forEach(a =>
    a.classList.toggle("active", a.getAttribute("href") === "#" + current));
}, { passive: true });

let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}

const io = new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

/* ---------- Init ---------- */
renderProducts();
renderCart();

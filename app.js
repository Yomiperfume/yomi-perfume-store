const PRODUCTS = [
  {
    id: "yomi-aurora",
    name: "Aurora",
    family: "Acuático",
    notes: "Bergamota, ozono, almizcle blanco.",
    size: "50ml",
    price: 39,
    featured: true,
    vibe: "Fresco"
  },
  {
    id: "yomi-citrus-pop",
    name: "Citrus Pop",
    family: "Cítrico",
    notes: "Pomelo, mandarina, neroli, té verde.",
    size: "50ml",
    price: 36,
    featured: true,
    vibe: "Energía"
  },
  {
    id: "yomi-bloom-noir",
    name: "Bloom Noir",
    family: "Floral",
    notes: "Jazmín, rosa, pimienta rosa, cachemira.",
    size: "50ml",
    price: 42,
    featured: false,
    vibe: "Elegante"
  },
  {
    id: "yomi-amber-velvet",
    name: "Amber Velvet",
    family: "Ámbar",
    notes: "Ámbar, vainilla, haba tonka, resina.",
    size: "50ml",
    price: 49,
    featured: true,
    vibe: "Noche"
  },
  {
    id: "yomi-cedar-dusk",
    name: "Cedar Dusk",
    family: "Amaderado",
    notes: "Cedro, sándalo, incienso suave.",
    size: "50ml",
    price: 46,
    featured: false,
    vibe: "Misterio"
  },
  {
    id: "yomi-vanilla-club",
    name: "Vanilla Club",
    family: "Gourmand",
    notes: "Vainilla, cacao, ámbar gris, almendra.",
    size: "50ml",
    price: 45,
    featured: true,
    vibe: "Dulce"
  },
  {
    id: "yomi-rose-clean",
    name: "Rose Clean",
    family: "Floral",
    notes: "Rosa fresca, algodón, almizcle limpio.",
    size: "50ml",
    price: 38,
    featured: false,
    vibe: "Clean"
  },
  {
    id: "yomi-sea-silk",
    name: "Sea Silk",
    family: "Acuático",
    notes: "Sal marina, lirio, madera ligera.",
    size: "50ml",
    price: 41,
    featured: false,
    vibe: "Brisa"
  }
];

const el = (q) => document.querySelector(q);
const els = (q) => Array.from(document.querySelectorAll(q));

/* Mobile nav */
const navToggle = el("#navToggle");
const navLinks = el("#navLinks");
navToggle?.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", open ? "true" : "false");
});

/* Search + filter controls */
const productGrid = el("#productGrid");
const searchInput = el("#searchInput");
const clearSearch = el("#clearSearch");
const familySelect = el("#familySelect");
const sortSelect = el("#sortSelect");

function money(n){ return `$${n}`; }

function matches(product, q){
  if(!q) return true;
  const hay = `${product.name} ${product.family} ${product.notes} ${product.vibe}`.toLowerCase();
  return hay.includes(q.toLowerCase());
}

function sortProducts(list, mode){
  const copy = [...list];
  switch(mode){
    case "price-asc": return copy.sort((a,b)=>a.price-b.price);
    case "price-desc": return copy.sort((a,b)=>b.price-a.price);
    case "name-asc": return copy.sort((a,b)=>a.name.localeCompare(b.name));
    case "featured":
    default:
      return copy.sort((a,b)=>Number(b.featured)-Number(a.featured));
  }
}

function renderProducts(){
  const q = searchInput.value.trim();
  const fam = familySelect.value;
  const sort = sortSelect.value;

  let list = PRODUCTS.filter(p => matches(p,q));
  if(fam !== "all") list = list.filter(p => p.family === fam);
  list = sortProducts(list, sort);

  if(!list.length){
    productGrid.innerHTML = `<div class="empty">No hay resultados. Prueba con otra palabra ✨</div>`;
    return;
  }

  productGrid.innerHTML = list.map(p => `
    <article class="product">
      <div class="product-media">
        <div class="chip">${p.family} · ${p.vibe}</div>
      </div>
      <div class="product-body">
        <div class="product-title">
          <h4>${p.name}</h4>
          <div class="price">${money(p.price)}</div>
        </div>
        <div class="notes">${p.notes}</div>
        <div class="muted tiny">${p.size} · Eau de Parfum</div>
        <div class="product-actions">
          <button class="btn primary" data-add="${p.id}">Añadir</button>
          <button class="btn ghost" data-details="${p.id}">Detalles</button>
        </div>
      </div>
    </article>
  `).join("");
}

searchInput?.addEventListener("input", renderProducts);
familySelect?.addEventListener("change", renderProducts);
sortSelect?.addEventListener("change", renderProducts);
clearSearch?.addEventListener("click", () => { searchInput.value=""; renderProducts(); });

/* Search modal */
const searchModal = el("#searchModal");
const openSearch = el("#openSearch");
const searchModalInput = el("#searchModalInput");

function openModal(){
  searchModal.setAttribute("aria-hidden","false");
  setTimeout(()=>searchModalInput.focus(), 50);
}
function closeModal(){
  searchModal.setAttribute("aria-hidden","true");
}
openSearch?.addEventListener("click", openModal);
searchModal?.addEventListener("click", (e)=>{
  const close = e.target?.getAttribute?.("data-close");
  if(close === "search") closeModal();
});
searchModalInput?.addEventListener("input", ()=>{
  searchInput.value = searchModalInput.value;
  renderProducts();
});
document.addEventListener("keydown",(e)=>{
  if(e.key==="Escape"){
    closeModal();
    closeCart();
  }
});

/* Cart */
const cartDrawer = el("#cartDrawer");
const openCartBtn = el("#openCart");
const cartItemsEl = el("#cartItems");
const cartTotalEl = el("#cartTotal");
const cartCountEl = el("#cartCount");
const clearCartBtn = el("#clearCartBtn");
const checkoutBtn = el("#checkoutBtn");

let cart = JSON.parse(localStorage.getItem("yomi_cart") || "[]"); // {id, qty}

function saveCart(){
  localStorage.setItem("yomi_cart", JSON.stringify(cart));
  updateCartUI();
}

function cartCount(){
  return cart.reduce((sum,i)=>sum+i.qty,0);
}

function cartTotal(){
  return cart.reduce((sum,item)=>{
    const p = PRODUCTS.find(x=>x.id===item.id);
    return sum + (p ? p.price * item.qty : 0);
  },0);
}

function addToCart(id){
  const found = cart.find(x=>x.id===id);
  if(found) found.qty += 1;
  else cart.push({id, qty:1});
  saveCart();
  openCart();
}

function setQty(id, qty){
  const item = cart.find(x=>x.id===id);
  if(!item) return;
  item.qty = Math.max(1, qty);
  saveCart();
}

function removeItem(id){
  cart = cart.filter(x=>x.id!==id);
  saveCart();
}

function updateCartUI(){
  cartCountEl.textContent = cartCount();

  if(!cart.length){
    cartItemsEl.innerHTML = `<div class="empty">Tu carrito está vacío. Pero tu destino… no 😌</div>`;
    cartTotalEl.textContent = money(0);
    return;
  }

  cartItemsEl.innerHTML = cart.map(item=>{
    const p = PRODUCTS.find(x=>x.id===item.id);
    if(!p) return "";
    return `
      <div class="cart-item">
        <div>
          <h4>${p.name}</h4>
          <div class="meta">${p.family} · ${p.size} · ${money(p.price)}</div>
        </div>
        <div class="qty">
          <button data-dec="${p.id}" aria-label="Restar">−</button>
          <strong>${item.qty}</strong>
          <button data-inc="${p.id}" aria-label="Sumar">+</button>
          <button data-rm="${p.id}" aria-label="Quitar">✕</button>
        </div>
      </div>
    `;
  }).join("");

  cartTotalEl.textContent = money(cartTotal());
}

function openCart(){
  cartDrawer.setAttribute("aria-hidden","false");
}
function closeCart(){
  cartDrawer.setAttribute("aria-hidden","true");
}

openCartBtn?.addEventListener("click", openCart);
cartDrawer?.addEventListener("click",(e)=>{
  const close = e.target?.getAttribute?.("data-close");
  if(close === "cart") closeCart();
});

cartItemsEl?.addEventListener("click",(e)=>{
  const t = e.target;
  const inc = t.getAttribute?.("data-inc");
  const dec = t.getAttribute?.("data-dec");
  const rm  = t.getAttribute?.("data-rm");
  if(inc){
    const item = cart.find(x=>x.id===inc);
    if(item) setQty(inc, item.qty+1);
  }
  if(dec){
    const item = cart.find(x=>x.id===dec);
    if(item) setQty(dec, item.qty-1);
  }
  if(rm){
    removeItem(rm);
  }
});

clearCartBtn?.addEventListener("click", ()=>{
  cart = [];
  saveCart();
});

checkoutBtn?.addEventListener("click", ()=>{
  if(!cart.length){
    alert("Tu carrito está vacío 😅");
    return;
  }
  alert("Checkout demo ✅\n\nConecta Stripe/MercadoPago cuando quieras y lo hacemos real.");
});

/* Product buttons (add/details) */
document.addEventListener("click",(e)=>{
  const t = e.target;
  const add = t.getAttribute?.("data-add");
  const details = t.getAttribute?.("data-details");

  if(add){
    addToCart(add);
  }
  if(details){
    const p = PRODUCTS.find(x=>x.id===details);
    if(p){
      alert(`${p.name} — ${p.family}\n${p.notes}\n${p.size} · ${money(p.price)}`);
    }
  }
});

/* Contact form demo */
const contactForm = el("#contactForm");
const formNote = el("#formNote");
contactForm?.addEventListener("submit",(e)=>{
  e.preventDefault();
  formNote.textContent = "Mensaje enviado (demo). En una web real esto iría a tu email/CRM ✅";
  contactForm.reset();
});

/* Year */
el("#year").textContent = new Date().getFullYear();

/* Init */
renderProducts();
updateCartUI();

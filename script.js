// Data: Products
const PRODUCTS = [
    {
        id: 1,
        title: "Robux",
        desc: "Buy Robux instantly and securely for your Roblox adventures.",
        price: 8,
        badges: ["hot", "limited"]
    },
    {
        id: 2,
        title: "Discord Nitro",
        desc: "Upgrade your Discord experience with monthly Nitro boosts.",
        price: 12,
        badges: ["new"]
    },
    {
        id: 3,
        title: "Limited Items",
        desc: "Exclusive limited-edition gaming items, grab before they're gone!",
        price: 18,
        badges: ["limited", "hot"]
    }
];

// `cart` = array of {productId, quantity}
let cart = JSON.parse(localStorage.getItem("cart-greenshop") || "[]");

// Navigation & rendering
const pages = ["home", "products", "cart", "about"];
const content = document.getElementById('content');

function setActivePage(page) {
    document.querySelectorAll('.nav-link').forEach(
        link => link.classList.toggle('active', link.dataset.page === page)
    );
}

function saveCart() {
    localStorage.setItem("cart-greenshop", JSON.stringify(cart));
}

function getProduct(id) {
    return PRODUCTS.find(p => p.id === id);
}

// --- Page Renderers ---
function renderHome() {
    content.innerHTML = `
    <div class="banner">✨ Enjoy daily giveaways and safe, trusted trades in our community! ✨</div>
    <div class="hero-section">
      <div class="hero-title">Unlock Your Gaming Potential</div>
      <div class="hero-desc">Join TradePort for the safest, fastest, and most rewarding game asset shopping experience.<br>
        From Robux to Discord Nitro—score, trade, and connect today!</div>
      <button onclick="goTo('products')" class="neon-btn">Shop Now</button>
    </div>
    <div class="features-section">
      <div class="feature-card">
        <div class="feature-icon">🎁</div>
        <div class="feature-title">Daily Giveaways</div>
        <div class="feature-desc">Participate in daily draws to win Robux, Nitro, and exclusive gaming items for free!</div>
      </div>
      <div class="feature-card">
        <div class="feature-icon">🛡️</div>
        <div class="feature-title">Safe & Trusted</div>
        <div class="feature-desc">100% secure transactions, anti-scam policies, and trusted by top gamers & streamers.</div>
      </div>
      <div class="feature-card">
        <div class="feature-icon">👾</div>
        <div class="feature-title">Gaming Community</div>
        <div class="feature-desc">Find friends, get tips, and connect on our Discord and social platforms. All welcome!</div>
      </div>
    </div>
  `;
}

function renderProducts() {
    content.innerHTML = `
    <section class="products-section">
      <div class="products-grid">
        ${PRODUCTS.map(product => `
          <div class="product-card" data-id="${product.id}">
            <div class="product-title">${product.title}</div>
            <div class="badges">
              ${product.badges.map(b =>
        `<span class="badge ${b}">${b === "hot" ? "HOT" : b === "new" ? "NEW" : "LIMITED"}</span>`
    ).join("")}
            </div>
            <div class="product-desc">${product.desc}</div>
            <div class="product-price">$${product.price.toFixed(2)}</div>
            <button class="add-cart-btn" data-add="${product.id}">Add to Cart</button>
          </div>
        `).join("")}
      </div>
    </section>
  `;
}

function renderCart() {
    let cartRows = cart.map(entry => {
        const product = getProduct(entry.productId);
        if (!product) return "";
        return `
      <tr>
        <td>${product.title}</td>
        <td>$${product.price.toFixed(2)}</td>
        <td>
          <input type="number" value="${entry.quantity}" min="1" data-cart-qty="${entry.productId}" style="width:48px;padding:3px 8px;border-radius:7px;border:1.5px solid #00ff6a"/>
        </td>
        <td>$${(product.price * entry.quantity).toFixed(2)}</td>
        <td>
          <span class="cart-remove" data-remove="${entry.productId}">&times;</span>
        </td>
      </tr>
    `;
    }).join("");
    let total = cart.reduce((sum, entry) => {
        let p = getProduct(entry.productId);
        return p ? sum + p.price * entry.quantity : sum;
    }, 0);

    content.innerHTML = `
    <section class="cart-section">
      <table class="cart-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Unit Price</th>
            <th>Quantity</th>
            <th>Total</th>
            <th>Remove</th>
          </tr>
        </thead>
        <tbody>
          ${cartRows || `<tr><td colspan="5" style="opacity:0.8">Your cart is empty!</td></tr>`}
        </tbody>
      </table>
      ${cart.length > 0 ? `
      <div class="cart-totals">
        <span>Total: <span id="cart-total" style="color:var(--neon-green);">$${total.toFixed(2)}</span></span>
        <button class="checkout-btn" id="checkout-btn">Checkout</button>
      </div>
      ` : ""}
    </section>
  `;
}

function renderAbout() {
    content.innerHTML = `
    <section class="about-section">
      <div class="about-title">About GreenShop</div>
      <div class="about-mission">
        <strong>Our Mission:</strong> Empower global gamers with safe, fast, and rewarding access to in-game assets while building a vibrant and trusted community.
      </div>
      <div class="about-services">
        <strong>What We Offer:</strong> Secure Robux, Discord Nitro, and exclusive limited items. Daily giveaways, transparent trades, and 24/7 support.
      </div>
      <div class="about-community">
        <strong>Community First:</strong> Meet fellow gamers, join competitions, and transform gaming together on our Discord and social platforms. Your trust and fun come first!
      </div>
    </section>
  `;
}

// ---- Cart Logic ----
function addToCart(productId) {
    const existing = cart.find(entry => entry.productId === productId);
    if (existing) existing.quantity += 1;
    else cart.push({ productId, quantity: 1 });
    saveCart();
    updateCartCount();
    if (window.location.hash === "#cart") renderCart();
}

function removeFromCart(productId) {
    cart = cart.filter(entry => entry.productId !== productId);
    saveCart();
    updateCartCount();
    renderCart();
}

function setCartQty(productId, qty) {
    qty = Math.max(1, parseInt(qty, 10) || 1);
    const entry = cart.find(entry => entry.productId === productId);
    if (entry) entry.quantity = qty;
    saveCart();
    updateCartCount();
    renderCart();
}

function getCartCount() {
    return cart.reduce((acc, entry) => acc + entry.quantity, 0);
}

function updateCartCount() {
    document.getElementById("cart-count").textContent = getCartCount();
}

// Navigation
window.goTo = function (page) {
    setActivePage(page);
    window.location.hash = "#" + page;
    renderPage(page);
};

function renderPage(page) {
    switch (page) {
        case "home": renderHome(); break;
        case "products": renderProducts(); break;
        case "cart": renderCart(); break;
        case "about": renderAbout(); break;
        default: renderHome();
    }
}

// SPA routing, nav events
function initNav() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', e => {
            e.preventDefault();
            const page = link.dataset.page;
            goTo(page);
            if (window.innerWidth <= 600) document.querySelector('.nav-links').classList.remove('opened');
        });
    });
    document.querySelector('.nav-toggle').onclick = () => {
        document.querySelector('.nav-links').classList.toggle('opened');
    };
    // Responsive: close nav on outside click
    window.addEventListener('click', function (e) {
        if (window.innerWidth > 600) return;
        if (!document.querySelector('.nav-links').contains(e.target) && !document.querySelector('.nav-toggle').contains(e.target)) {
            document.querySelector('.nav-links').classList.remove('opened');
        }
    });
}

// Button listeners & cart events
content.addEventListener('click', function (e) {
    // Add to Cart
    if (e.target.classList.contains('add-cart-btn')) {
        addToCart(parseInt(e.target.dataset.add));
    }
    // Cart Remove
    if (e.target.classList.contains('cart-remove')) {
        removeFromCart(parseInt(e.target.dataset.remove));
    }
    // Checkout
    if (e.target.id === "checkout-btn") {
        if (cart.length === 0) { alert("Cart is empty!"); return; }
        alert("Thank you for your purchase!\nYou'll receive further instructions via Discord/Email.");
        cart = [];
        saveCart();
        updateCartCount();
        renderCart();
    }
});
// Cart quantity change
content.addEventListener('change', function (e) {
    if (e.target.hasAttribute('data-cart-qty')) {
        let id = parseInt(e.target.getAttribute('data-cart-qty'));
        let qty = e.target.value;
        setCartQty(id, qty);
    }
});
// Keyboard nav to checkout input
content.addEventListener('keydown', function (e) {
    if (e.target.hasAttribute('data-cart-qty') && e.key === 'Enter') {
        e.target.blur();
    }
});

// For global button (Shop Now CTA)
window.goTo = goTo;

// Initial render and handle hash/router on reload
window.addEventListener("load", () => {
    updateCartCount();
    initNav();
    const hashPage = (window.location.hash || "#home").replace('#', '');
    setActivePage(hashPage);
    renderPage(hashPage);
});

window.addEventListener("hashchange", () => {
    const hashPage = (window.location.hash || "#home").replace('#', '');
    setActivePage(hashPage);
    renderPage(hashPage);
});

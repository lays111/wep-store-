const STORAGE_KEY = 'mono_store_cart';

const PRODUCTS = [
    { id: 'ceramic-mug', name: 'Stoneware Mug', price: 24.00, label: '01 / Ceramic' },
    { id: 'linen-tote', name: 'Heavyweight Linen Tote', price: 42.00, label: '02 / Textile' },
    { id: 'desk-lamp', name: 'Matte Desk Lamp', price: 96.00, label: '03 / Lighting' },
    { id: 'oak-tray', name: 'Solid Oak Valet Tray', price: 38.00, label: '04 / Wood' },
    { id: 'glass-carafe', name: 'Fluted Glass Carafe', price: 54.00, label: '05 / Glass' },
    { id: 'wool-throw', name: 'Merino Knit Throw', price: 118.00, label: '06 / Home' }
];

const productsGrid = document.getElementById('productsGrid');
const cartTrigger = document.getElementById('cartTrigger');
const cartCountEl = document.getElementById('cartCount');
const drawerItemCountEl = document.getElementById('drawerItemCount');
const cartDrawer = document.getElementById('cartDrawer');
const cartBackdrop = document.getElementById('cartBackdrop');
const closeCartBtn = document.getElementById('closeCartBtn');
const continueShoppingBtn = document.getElementById('continueShoppingBtn');
const cartItemsEl = document.getElementById('cartItems');
const cartEmptyEl = document.getElementById('cartEmpty');
const cartFooterEl = document.getElementById('cartFooter');
const cartTotalEl = document.getElementById('cartTotal');
const proceedCheckoutBtn = document.getElementById('proceedCheckoutBtn');
const checkoutForm = document.getElementById('checkoutForm');
const customerNameInput = document.getElementById('customerName');
const customerAddressInput = document.getElementById('customerAddress');
const checkoutErrorEl = document.getElementById('checkoutError');
const orderConfirmationEl = document.getElementById('orderConfirmation');
const confirmationMessageEl = document.getElementById('confirmationMessage');
const newOrderBtn = document.getElementById('newOrderBtn');
const toastEl = document.getElementById('toast');

let cart = loadCart();
let isCheckoutOpen = false;
let toastTimer = null;

function loadCart() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveCart() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
        // Ignore storage errors in restricted environments
    }
}

function formatPrice(amount) {
    return `$${amount.toFixed(2)}`;
}

function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toastEl.classList.remove('visible');
    }, 2200);
}

function renderProducts() {
    productsGrid.innerHTML = PRODUCTS.map((product) => `
        <article class="product-card">
            <div class="product-image-placeholder" role="img" aria-label="${product.name} placeholder image">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="2"/>
                    <circle cx="8.5" cy="8.5" r="1.5"/>
                    <path d="m21 15-5-5L5 21"/>
                </svg>
                <span>${product.label}</span>
            </div>
            <div class="product-info">
                <div class="product-meta">
                    <h3 class="product-name">${product.name}</h3>
                    <span class="product-price">${formatPrice(product.price)}</span>
                </div>
                <button type="button" class="add-to-cart-btn" data-product-id="${product.id}">
                    Add to Cart
                </button>
            </div>
        </article>
    `).join('');
}

function getCartTotals() {
    return cart.reduce(
        (acc, item) => {
            acc.count += item.quantity;
            acc.total += item.price * item.quantity;
            return acc;
        },
        { count: 0, total: 0 }
    );
}

function renderCart() {
    const { count, total } = getCartTotals();
    cartCountEl.textContent = count;
    drawerItemCountEl.textContent = count;
    cartTotalEl.textContent = formatPrice(total);

    if (cart.length === 0) {
        cartItemsEl.innerHTML = '';
        cartEmptyEl.hidden = !orderConfirmationEl.hidden;
        cartFooterEl.hidden = true;
        checkoutForm.hidden = true;
        isCheckoutOpen = false;
        return;
    }

    cartEmptyEl.hidden = true;
    orderConfirmationEl.hidden = true;
    cartFooterEl.hidden = isCheckoutOpen;
    checkoutForm.hidden = !isCheckoutOpen;

    cartItemsEl.innerHTML = cart.map((item) => `
        <div class="cart-item" data-id="${item.id}">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">${formatPrice(item.price)} &times; ${item.quantity} = ${formatPrice(item.price * item.quantity)}</div>
            </div>
            <div class="cart-item-actions">
                <div class="qty-control" aria-label="Quantity for ${item.name}">
                    <button type="button" class="qty-btn" data-action="decrease" data-id="${item.id}" aria-label="Decrease quantity">&minus;</button>
                    <span class="qty-value">${item.quantity}</span>
                    <button type="button" class="qty-btn" data-action="increase" data-id="${item.id}" aria-label="Increase quantity">+</button>
                </div>
                <button type="button" class="remove-btn" data-action="remove" data-id="${item.id}">Remove</button>
            </div>
        </div>
    `).join('');
}

function addToCart(productId) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    orderConfirmationEl.hidden = true;
    const existing = cart.find((item) => item.id === productId);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }

    saveCart();
    renderCart();
    showToast(`Added ${product.name} to cart`);
}

function updateQuantity(productId, delta) {
    const index = cart.findIndex((item) => item.id === productId);
    if (index === -1) return;

    cart[index].quantity += delta;
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    saveCart();
    renderCart();
}

function removeFromCart(productId) {
    cart = cart.filter((item) => item.id !== productId);
    saveCart();
    renderCart();
}

function openCart() {
    cartDrawer.classList.add('open');
    cartDrawer.setAttribute('aria-hidden', 'false');
    cartTrigger.setAttribute('aria-expanded', 'true');
    cartBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    cartDrawer.classList.remove('open');
    cartDrawer.setAttribute('aria-hidden', 'true');
    cartTrigger.setAttribute('aria-expanded', 'false');
    cartBackdrop.hidden = true;
    document.body.style.overflow = '';
}

productsGrid.addEventListener('click', (event) => {
    const btn = event.target.closest('.add-to-cart-btn');
    if (!btn) return;
    addToCart(btn.dataset.productId);
});

cartItemsEl.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const { action, id } = button.dataset;
    if (action === 'increase') updateQuantity(id, 1);
    if (action === 'decrease') updateQuantity(id, -1);
    if (action === 'remove') removeFromCart(id);
});

cartTrigger.addEventListener('click', openCart);
closeCartBtn.addEventListener('click', closeCart);
cartBackdrop.addEventListener('click', closeCart);
continueShoppingBtn.addEventListener('click', closeCart);

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && cartDrawer.classList.contains('open')) {
        closeCart();
    }
});

proceedCheckoutBtn.addEventListener('click', () => {
    if (cart.length === 0) return;
    isCheckoutOpen = true;
    checkoutErrorEl.hidden = true;
    renderCart();
    customerNameInput.focus();
});

checkoutForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = customerNameInput.value.trim();
    const address = customerAddressInput.value.trim();

    if (!name || !address) {
        checkoutErrorEl.textContent = 'Please enter both your full name and shipping address.';
        checkoutErrorEl.hidden = false;
        return;
    }

    const { count, total } = getCartTotals();
    checkoutErrorEl.hidden = true;
    cart = [];
    saveCart();
    isCheckoutOpen = false;
    checkoutForm.reset();

    confirmationMessageEl.textContent =
        `Thank you, ${name}. Your mock order of ${count} item${count === 1 ? '' : 's'} (${formatPrice(total)}) will be shipped to ${address}.`;
    orderConfirmationEl.hidden = false;
    renderCart();
});

newOrderBtn.addEventListener('click', () => {
    orderConfirmationEl.hidden = true;
    renderCart();
    closeCart();
});

renderProducts();
renderCart();

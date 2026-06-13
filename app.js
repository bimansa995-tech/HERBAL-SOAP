// app.js - Shared application state and UI logic for HERBAL GARDEN

// 1. STATE MANAGEMENT (Cart)
let cart = JSON.parse(localStorage.getItem('herbal_garden_cart')) || [];

// Save cart to local storage and update header UI
function saveCart() {
  localStorage.setItem('herbal_garden_cart', JSON.stringify(cart));
  updateCartBadge();
}

// Add item to cart
function addToCart(item) {
  const existingItem = cart.find(i => i.id === item.id);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: item.id,
      name: item.name,
      price: parseFloat(item.price),
      image: item.image,
      quantity: 1
    });
  }
  saveCart();
  showToast(`${item.name} added to your cart!`);
}

// Remove item from cart
function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  if (window.location.pathname.includes('purchase.html')) {
    renderCheckoutCart();
  }
}

// Change quantity of item
function updateQuantity(id, change) {
  const item = cart.find(i => i.id === id);
  if (item) {
    item.quantity += change;
    if (item.quantity <= 0) {
      removeFromCart(id);
    } else {
      saveCart();
      if (window.location.pathname.includes('purchase.html')) {
        renderCheckoutCart();
      }
    }
  }
}

// Clear cart
function clearCart() {
  cart = [];
  saveCart();
  if (window.location.pathname.includes('purchase.html')) {
    renderCheckoutCart();
  }
}

// Get total count of items (sum of quantities)
function getCartCount() {
  return cart.reduce((total, item) => total + item.quantity, 0);
}

// Get total price
function getCartTotal() {
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// 2. COMMON UI LOGIC

// Update Nav Cart Count Badge
function updateCartBadge() {
  const badges = document.querySelectorAll('.cart-badge');
  const count = getCartCount();
  badges.forEach(badge => {
    badge.textContent = count;
    if (count > 0) {
      badge.classList.remove('hidden');
      badge.classList.add('flex');
    } else {
      badge.classList.add('hidden');
      badge.classList.remove('flex');
    }
  });
}

// Premium Toast Notification System
function showToast(message) {
  let toastContainer = document.getElementById('toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.className = 'fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  toast.className = 'bg-botanical text-white px-5 py-3 rounded-lg shadow-xl flex items-center justify-between gap-3 border border-botanical-dark transform translate-y-10 opacity-0 transition-all duration-300 ease-out';
  
  toast.innerHTML = `
    <div class="flex items-center gap-2">
      <svg class="w-5 h-5 text-earth" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
      </svg>
      <span class="font-sans text-sm font-medium">${message}</span>
    </div>
    <button class="text-white hover:text-earth-light transition-colors focus:outline-none">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
      </svg>
    </button>
  `;

  // Close button functionality
  toast.querySelector('button').addEventListener('click', () => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  });

  toastContainer.appendChild(toast);

  // Trigger animation
  requestAnimationFrame(() => {
    toast.classList.remove('opacity-0', 'translate-y-10');
  });

  // Auto remove after 3.5 seconds
  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// Mobile Menu Toggle
function setupMobileMenu() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
      const isExpanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', !isExpanded);
      const iconOpen = menuBtn.querySelector('.icon-open');
      const iconClose = menuBtn.querySelector('.icon-close');
      if (iconOpen && iconClose) {
        iconOpen.classList.toggle('hidden');
        iconClose.classList.toggle('hidden');
      }
    });
  }
}

// Highlight Active Nav Links
function highlightActiveNav() {
  const currentPath = window.location.pathname;
  const navLinks = document.querySelectorAll('.nav-link');
  
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    const isHome = href === 'index.html' && (currentPath === '/' || currentPath.endsWith('/') || currentPath.endsWith('index.html') || currentPath.endsWith('SOAP'));
    const matchesPath = currentPath.endsWith(href) && href !== 'index.html';
    
    if (isHome || matchesPath) {
      link.classList.remove('text-botanical', 'hover:text-botanical-dark');
      link.classList.add('text-earth-dark', 'font-semibold', 'border-b-2', 'border-earth');
    } else {
      link.classList.add('text-botanical', 'hover:text-botanical-dark');
      link.classList.remove('text-earth-dark', 'font-semibold', 'border-b-2', 'border-earth');
    }
  });
}

// 3. PAGE SPECIFIC RENDERING

// Products page setup
function setupProductsPage() {
  const buyBtns = document.querySelectorAll('.add-to-cart-btn');
  buyBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = btn.getAttribute('data-id');
      const name = btn.getAttribute('data-name');
      const price = btn.getAttribute('data-price');
      const image = btn.getAttribute('data-image');
      addToCart({ id, name, price, image });
    });
  });

  // Filter functionality
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Set active styles
      filterBtns.forEach(b => {
        b.classList.remove('bg-botanical', 'text-white');
        b.classList.add('bg-cream-dark', 'text-botanical-dark');
      });
      btn.classList.remove('bg-cream-dark', 'text-botanical-dark');
      btn.classList.add('bg-botanical', 'text-white');

      const filter = btn.getAttribute('data-filter');
      productCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          card.classList.remove('hidden');
          card.classList.add('animate-fade-in');
        } else {
          card.classList.add('hidden');
          card.classList.remove('animate-fade-in');
        }
      });
    });
  });
}

// Checkout page rendering and logic
function renderCheckoutCart() {
  const cartContainer = document.getElementById('checkout-cart-items');
  const cartSummaryContainer = document.getElementById('checkout-cart-summary');
  const emptyState = document.getElementById('checkout-empty-state');
  const checkoutForm = document.getElementById('checkout-form');
  const placeOrderBtn = document.getElementById('place-order-btn');

  if (!cartContainer) return;

  if (cart.length === 0) {
    emptyState.classList.remove('hidden');
    cartContainer.classList.add('hidden');
    if (cartSummaryContainer) cartSummaryContainer.classList.add('hidden');
    if (checkoutForm) {
      const inputs = checkoutForm.querySelectorAll('input, select, textarea, button');
      inputs.forEach(input => input.setAttribute('disabled', 'true'));
      if (placeOrderBtn) placeOrderBtn.classList.add('opacity-50', 'cursor-not-allowed');
    }
    return;
  }

  emptyState.classList.add('hidden');
  cartContainer.classList.remove('hidden');
  if (cartSummaryContainer) cartSummaryContainer.classList.remove('hidden');
  if (checkoutForm) {
    const inputs = checkoutForm.querySelectorAll('input, select, textarea, button');
    inputs.forEach(input => input.removeAttribute('disabled'));
    if (placeOrderBtn) placeOrderBtn.classList.remove('opacity-50', 'cursor-not-allowed');
  }

  cartContainer.innerHTML = cart.map(item => `
    <div class="flex items-center gap-4 py-4 border-b border-cream-dark">
      <img src="${item.image}" alt="${item.name}" class="w-16 h-16 object-cover rounded-lg border border-cream shadow-sm flex-shrink-0" />
      <div class="flex-grow">
        <h4 class="font-serif text-base font-semibold text-botanical-dark">${item.name}</h4>
        <p class="text-xs text-stone-500">LKR ${item.price.toFixed(2)} each</p>
      </div>
      <div class="flex items-center gap-2">
        <button onclick="updateQuantity('${item.id}', -1)" class="w-7 h-7 flex items-center justify-center rounded bg-cream-dark text-botanical-dark hover:bg-botanical hover:text-white transition-colors text-sm font-semibold">
          &minus;
        </button>
        <span class="w-6 text-center font-sans text-sm font-medium text-botanical-dark">${item.quantity}</span>
        <button onclick="updateQuantity('${item.id}', 1)" class="w-7 h-7 flex items-center justify-center rounded bg-cream-dark text-botanical-dark hover:bg-botanical hover:text-white transition-colors text-sm font-semibold">
          &plus;
        </button>
      </div>
      <div class="text-right pl-2">
        <p class="font-sans text-sm font-semibold text-botanical-dark">LKR ${(item.price * item.quantity).toFixed(2)}</p>
        <button onclick="removeFromCart('${item.id}')" class="text-xs text-red-500 hover:text-red-700 mt-1 transition-colors">
          Remove
        </button>
      </div>
    </div>
  `).join('');

  const subtotal = getCartTotal();
  const shipping = 350.00; // Flat rate shipping in LKR
  const total = subtotal + shipping;

  const summaryHTML = `
    <div class="space-y-3 pt-2">
      <div class="flex justify-between text-sm text-stone-600">
        <span>Subtotal</span>
        <span>LKR ${subtotal.toFixed(2)}</span>
      </div>
      <div class="flex justify-between text-sm text-stone-600">
        <span>Island-wide Delivery</span>
        <span>LKR ${shipping.toFixed(2)}</span>
      </div>
      <div class="border-t border-cream-dark my-2 pt-2"></div>
      <div class="flex justify-between font-serif text-lg font-bold text-botanical-dark">
        <span>Grand Total</span>
        <span>LKR ${total.toFixed(2)}</span>
      </div>
    </div>
  `;

  if (cartSummaryContainer) {
    cartSummaryContainer.innerHTML = summaryHTML;
  }
}

// Setup checkout form submission & custom modal
function setupCheckoutPage() {
  const form = document.getElementById('checkout-form');
  if (!form) return;

  renderCheckoutCart();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const name = document.getElementById('checkout-name').value;
    const email = document.getElementById('checkout-email').value;
    const phone = document.getElementById('checkout-phone').value;
    const address = document.getElementById('checkout-address').value;
    const payment = document.getElementById('checkout-payment').value;

    const orderRef = 'HG-' + Math.floor(100000 + Math.random() * 900000);
    const subtotal = getCartTotal();
    const shipping = 350.00;
    const total = subtotal + shipping;

    const itemsSummaryHTML = cart.map(item => `
      <div class="flex justify-between text-xs py-1 border-b border-dashed border-stone-200">
        <span>${item.name} (${item.quantity}x)</span>
        <span>LKR ${(item.price * item.quantity).toFixed(2)}</span>
      </div>
    `).join('');

    let paymentDetailsHTML = '';
    if (payment === 'bank') {
      paymentDetailsHTML = `
        <div class="bg-earth-light/10 border border-earth/20 rounded-lg p-3 my-3 text-xs text-stone-700">
          <p class="font-semibold text-earth-dark mb-1">Bank Transfer Details:</p>
          <p>Bank: Bank of Ceylon (BOC)</p>
          <p>Account Name: HERBAL GARDEN Soaps</p>
          <p>Account Number: 1009-8765-4321</p>
          <p>Branch: Kandy City Branch</p>
          <p class="mt-2 text-stone-500 italic">Please email your deposit slip to sales@herbalgarden.lk with Order Ref: <strong>${orderRef}</strong>.</p>
        </div>
      `;
    } else {
      paymentDetailsHTML = `
        <div class="bg-botanical-light/20 border border-botanical/20 rounded-lg p-3 my-3 text-xs text-stone-700">
          <p class="font-semibold text-botanical-dark mb-1">Cash on Delivery Info:</p>
          <p>Please prepare the exact amount of <strong>LKR ${total.toFixed(2)}</strong> for the courier upon delivery.</p>
        </div>
      `;
    }

    const modal = document.createElement('div');
    modal.id = 'success-modal';
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in';
    modal.innerHTML = `
      <div class="bg-cream p-6 sm:p-8 rounded-xl shadow-2xl max-w-lg w-full border border-cream-dark max-h-[90vh] overflow-y-auto transform scale-95 transition-transform duration-300 ease-out">
        <div class="flex flex-col items-center text-center">
          <div class="w-16 h-16 bg-botanical-light text-botanical rounded-full flex items-center justify-center mb-4 shadow-inner">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"></path>
            </svg>
          </div>
          <h3 class="font-serif text-2xl font-bold text-botanical-dark mb-1">Order Placed Successfully!</h3>
          <p class="text-xs text-stone-500 font-mono mb-4">Order Reference: ${orderRef}</p>
          <p class="text-sm text-stone-600 mb-6">Thank you, <span class="font-semibold">${name}</span>! Your order has been registered and is being prepared with love.</p>
        </div>

        <div class="space-y-2 mb-4">
          <h4 class="font-serif text-sm font-bold text-botanical-dark uppercase tracking-wider border-b border-cream-dark pb-1">Order Summary</h4>
          <div class="max-h-28 overflow-y-auto mb-2 pr-1">
            ${itemsSummaryHTML}
          </div>
          <div class="space-y-1 text-xs text-stone-600">
            <div class="flex justify-between">
              <span>Subtotal</span>
              <span>LKR ${subtotal.toFixed(2)}</span>
            </div>
            <div class="flex justify-between">
              <span>Delivery Fee</span>
              <span>LKR ${shipping.toFixed(2)}</span>
            </div>
            <div class="flex justify-between font-semibold text-botanical-dark text-sm pt-1 border-t border-cream-dark">
              <span>Total Paid/Due</span>
              <span>LKR ${total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div class="space-y-2 mb-6 text-xs text-stone-600 border-t border-cream-dark pt-3">
          <h4 class="font-semibold text-botanical-dark">Delivery details:</h4>
          <p><strong class="text-stone-700">Address:</strong> ${address}</p>
          <p><strong class="text-stone-700">Phone:</strong> ${phone}</p>
          <p><strong class="text-stone-700">Method:</strong> ${payment === 'bank' ? 'Bank Transfer' : 'Cash on Delivery'}</p>
          ${paymentDetailsHTML}
        </div>

        <button id="close-modal-btn" class="w-full bg-botanical text-white py-3 rounded-lg font-semibold hover:bg-botanical-dark active:translate-y-0.5 transition-all shadow-md">
          Continue Shopping
        </button>
      </div>
    `;

    document.body.appendChild(modal);
    
    setTimeout(() => {
      modal.querySelector('div').classList.remove('scale-95');
      modal.querySelector('div').classList.add('scale-100');
    }, 10);

    document.getElementById('close-modal-btn').addEventListener('click', () => {
      clearCart();
      modal.classList.add('opacity-0');
      modal.querySelector('div').classList.add('scale-95');
      setTimeout(() => {
        modal.remove();
        window.location.href = 'products.html';
      }, 300);
    });
  });
}

// Setup Contact Form Submissions
function setupContactPage() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('contact-name').value;
    showToast(`Thank you, ${name}! Your message has been sent successfully.`);
    form.reset();
  });
}

// 4. INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
  setupMobileMenu();
  updateCartBadge();
  highlightActiveNav();

  const currentPath = window.location.pathname;
  if (currentPath.includes('products.html') || currentPath.includes('index.html') || currentPath.endsWith('/') || currentPath.endsWith('SOAP')) {
    setupProductsPage();
  }
  if (currentPath.includes('purchase.html')) {
    setupCheckoutPage();
  }
  if (currentPath.includes('contact.html')) {
    setupContactPage();
  }
});

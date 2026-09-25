// cart.js - Shopping Cart Frontend Integration connected to Express Backend API
const CART_API_URL = 'http://localhost:5000/api/cart';

let currentCartData = null;

// Fetch Cart Data from Backend API
async function fetchCartAPI() {
    try {
        const response = await fetch(CART_API_URL, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            return {
                success: false,
                message: data.message || 'Failed to fetch cart'
            };
        }

        return {
            success: true,
            cart: data
        };
    } catch (error) {
        console.error('Error fetching cart:', error);
        return {
            success: false,
            message: 'Unable to connect to cart service. Please check if backend server is running.'
        };
    }
}

// Update item quantity via PUT /api/cart/:productId
async function updateQuantityAPI(productId, newQuantity) {
    if (newQuantity < 1) return;

    try {
        const response = await fetch(`${CART_API_URL}/${productId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify({ quantity: newQuantity })
        });

        const data = await response.json();

        if (!response.ok) {
            showAlert('alert-container', data.message || 'Error updating quantity', 'danger');
            return;
        }

        currentCartData = data;
        renderCartUI(data);
    } catch (error) {
        console.error('Error updating quantity:', error);
        showAlert('alert-container', 'Network error while updating quantity', 'danger');
    }
}

// Remove item via DELETE /api/cart/:productId
async function removeItemAPI(productId) {
    try {
        const response = await fetch(`${CART_API_URL}/${productId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            showAlert('alert-container', data.message || 'Error removing item', 'danger');
            return;
        }

        currentCartData = data;
        renderCartUI(data);
    } catch (error) {
        console.error('Error removing item:', error);
        showAlert('alert-container', 'Network error while removing item', 'danger');
    }
}

// Render Cart UI dynamically
function renderCartUI(cartData) {
    const container = document.getElementById('cart-page-content');
    if (!container) return;

    const items = cartData.items || [];
    const total = cartData.total !== undefined ? cartData.total : 0;
    const totalItemCount = items.reduce((acc, item) => acc + item.quantity, 0);

    // Update cart badge in navbar
    const cartBadge = document.querySelector('.cart-badge');
    if (cartBadge) {
        cartBadge.textContent = totalItemCount;
    }

    // Handle empty cart case
    if (items.length === 0) {
        container.innerHTML = `
            <div class="empty-cart-container" style="text-align: center; padding: 50px 20px; background: white; border-radius: var(--border-radius); border: 1px solid var(--border-color); box-shadow: var(--shadow-sm);">
                <div style="font-size: 3.5rem; margin-bottom: 16px;">🛒</div>
                <h3 style="font-size: 1.5rem; margin-bottom: 8px;">Your cart is empty</h3>
                <p style="color: var(--text-muted); margin-bottom: 24px;">Looks like you haven't added any products to your cart yet.</p>
                <a href="products.html" class="btn btn-primary">Continue Shopping</a>
            </div>
        `;
        return;
    }

    // Build Cart items table rows
    const tableRows = items.map(item => {
        const product = item.product || {};
        const productId = product._id || item.product;
        const name = product.name || 'Unknown Product';
        const image = product.image || 'https://via.placeholder.com/60?text=Product';
        const category = product.category || 'General';
        const price = (typeof product.price === 'number') ? product.price : 0;
        const itemSubtotal = (typeof item.itemTotal === 'number') ? item.itemTotal : (price * item.quantity);

        return `
            <tr>
                <td>
                    <div class="cart-item-info">
                        <img src="${image}" alt="${name}" class="cart-item-img" onerror="this.onerror=null;this.src='https://via.placeholder.com/60?text=No+Img';">
                        <div>
                            <strong>${name}</strong>
                            <div style="font-size: 0.85rem; color: var(--text-muted);">${category}</div>
                        </div>
                    </div>
                </td>
                <td>$${price.toFixed(2)}</td>
                <td>
                    <div class="quantity-controls">
                        <button class="qty-btn" onclick="updateQuantityAPI('${productId}', ${item.quantity - 1})" ${item.quantity <= 1 ? 'disabled style="opacity: 0.5; cursor: not-allowed;"' : ''}>-</button>
                        <input type="number" value="${item.quantity}" min="1" onchange="updateQuantityAPI('${productId}', parseInt(this.value, 10))" style="width: 45px; padding: 4px; text-align: center; border: 1px solid var(--border-color); border-radius: 4px;">
                        <button class="qty-btn" onclick="updateQuantityAPI('${productId}', ${item.quantity + 1})">+</button>
                    </div>
                </td>
                <td>$${itemSubtotal.toFixed(2)}</td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="removeItemAPI('${productId}')">Remove</button>
                </td>
            </tr>
        `;
    }).join('');

    // Full Cart Layout
    container.innerHTML = `
        <div class="cart-layout">
            <!-- Cart Items Table -->
            <div class="cart-table-container">
                <table class="cart-table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Price</th>
                            <th>Quantity</th>
                            <th>Subtotal</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tableRows}
                    </tbody>
                </table>
            </div>

            <!-- Cart Summary -->
            <div class="cart-summary">
                <h2>Order Summary</h2>
                <div class="summary-row">
                    <span>Total Items</span>
                    <span>${totalItemCount}</span>
                </div>
                <div class="summary-row total">
                    <span>Total Price</span>
                    <span>$${total.toFixed(2)}</span>
                </div>
                <button id="checkout-btn" class="btn btn-primary btn-block" style="margin-top: 20px;">Proceed to Checkout</button>
                <div style="text-align: center; margin-top: 12px;">
                    <a href="products.html" style="color: var(--text-muted); font-size: 0.9rem; text-decoration: none;">Continue Shopping</a>
                </div>
            </div>
        </div>
    `;

    // Add listener to Proceed to Checkout button
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            window.location.href = 'checkout.html';
        });
    }
}

// Load Cart Page Initialization
async function loadCartPage() {
    const alertContainer = document.getElementById('alert-container');
    const pageContent = document.getElementById('cart-page-content');

    // 1. Check if user is logged in
    if (!isLoggedIn()) {
        if (alertContainer) {
            showAlert('alert-container', `
                🔒 Please log in to view your shopping cart. 
                <a href="login.html" class="btn btn-primary btn-sm" style="margin-left: 10px; color: white;">Sign In Now</a>
            `, 'warning');
        }
        if (pageContent) {
            pageContent.innerHTML = '';
        }
        return;
    }

    if (pageContent) {
        pageContent.innerHTML = '<div class="loading-spinner">Loading your shopping cart...</div>';
    }

    const result = await fetchCartAPI();

    if (!result.success) {
        if (alertContainer) {
            showAlert('alert-container', `⚠️ ${result.message}`, 'danger');
        }
        if (pageContent) {
            pageContent.innerHTML = '';
        }
        return;
    }

    currentCartData = result.cart;
    renderCartUI(result.cart);
}

// Auto-run on DOM Content Loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('cart-page-content')) {
        loadCartPage();
    }
});

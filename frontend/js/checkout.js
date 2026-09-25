// checkout.js - Handles Checkout Summary, Form Validation, and Order Placement API Integration
const API_BASE_URL = 'http://localhost:5000/api';

let cartSummaryData = null;

// Fetch Cart Data for Checkout Summary
async function fetchCartForCheckout() {
    try {
        const response = await fetch(`${API_BASE_URL}/cart`, {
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
                message: data.message || 'Failed to fetch cart for checkout'
            };
        }

        return {
            success: true,
            cart: data
        };
    } catch (error) {
        console.error('Error fetching cart for checkout:', error);
        return {
            success: false,
            message: 'Unable to connect to backend server. Please ensure server is running.'
        };
    }
}

// Render Checkout Page (Form + Order Summary)
function renderCheckoutUI(cart) {
    const checkoutContent = document.getElementById('checkout-content');
    if (!checkoutContent) return;

    const items = cart.items || [];
    const total = cart.total !== undefined ? cart.total : 0;
    const currentUser = getUser() || {};

    if (items.length === 0) {
        checkoutContent.innerHTML = `
            <div style="text-align: center; padding: 50px 20px; background: white; border-radius: var(--border-radius); border: 1px solid var(--border-color); box-shadow: var(--shadow-sm);">
                <div style="font-size: 3.5rem; margin-bottom: 16px;">🛒</div>
                <h3 style="font-size: 1.5rem; margin-bottom: 8px;">Your cart is empty</h3>
                <p style="color: var(--text-muted); margin-bottom: 24px;">Please add items to your cart before proceeding to checkout.</p>
                <a href="products.html" class="btn btn-primary">Continue Shopping</a>
            </div>
        `;
        return;
    }

    // Build items HTML for order summary
    const summaryItemsHTML = items.map(item => {
        const product = item.product || {};
        const name = product.name || 'Product';
        const price = (typeof product.price === 'number') ? product.price : 0;
        const itemTotal = (typeof item.itemTotal === 'number') ? item.itemTotal : (price * item.quantity);

        return `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; font-size: 0.95rem;">
                <div>
                    <strong>${name}</strong>
                    <div style="color: var(--text-muted); font-size: 0.85rem;">Qty: ${item.quantity} × $${price.toFixed(2)}</div>
                </div>
                <span style="font-weight: 600;">$${itemTotal.toFixed(2)}</span>
            </div>
        `;
    }).join('');

    checkoutContent.innerHTML = `
        <div class="cart-layout">
            <!-- Customer Shipping Form -->
            <div style="background: white; padding: 30px; border-radius: var(--border-radius); border: 1px solid var(--border-color); box-shadow: var(--shadow-sm);">
                <h2 style="font-size: 1.4rem; margin-bottom: 20px; border-bottom: 1px solid var(--border-color); padding-bottom: 10px;">Shipping Information</h2>
                <form id="checkout-form">
                    <div class="form-group">
                        <label for="fullname">Full Name *</label>
                        <input type="text" id="fullname" class="form-control" placeholder="John Doe" value="${currentUser.name || ''}" required>
                    </div>
                    <div class="form-group">
                        <label for="email">Email Address *</label>
                        <input type="email" id="email" class="form-control" placeholder="user@example.com" value="${currentUser.email || ''}" required>
                    </div>
                    <div class="form-group">
                        <label for="phone">Phone Number *</label>
                        <input type="tel" id="phone" class="form-control" placeholder="+1 (555) 000-0000" required>
                    </div>
                    <div class="form-group">
                        <label for="address">Street Address *</label>
                        <input type="text" id="address" class="form-control" placeholder="123 Main Street, Apt 4B" required>
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px;">
                        <div class="form-group">
                            <label for="city">City *</label>
                            <input type="text" id="city" class="form-control" placeholder="New York" required>
                        </div>
                        <div class="form-group">
                            <label for="state">State *</label>
                            <input type="text" id="state" class="form-control" placeholder="NY" required>
                        </div>
                        <div class="form-group">
                            <label for="pincode">Pincode / ZIP *</label>
                            <input type="text" id="pincode" class="form-control" placeholder="10001" required>
                        </div>
                    </div>
                    <button type="submit" id="place-order-btn" class="btn btn-primary btn-block" style="margin-top: 10px;">
                        🛍️ Place Order
                    </button>
                </form>
            </div>

            <!-- Order Summary Sidebar -->
            <div class="cart-summary">
                <h2>Checkout Summary</h2>
                <div style="margin-bottom: 20px; max-height: 250px; overflow-y: auto; padding-right: 5px;">
                    ${summaryItemsHTML}
                </div>
                <div class="summary-row total">
                    <span>Total Price</span>
                    <span>$${total.toFixed(2)}</span>
                </div>
            </div>
        </div>
    `;

    // Add submit handler to checkout form
    document.getElementById('checkout-form').addEventListener('submit', handlePlaceOrder);
}

// Handle Order Placement API Call
async function handlePlaceOrder(e) {
    e.preventDefault();

    const fullname = document.getElementById('fullname').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const address = document.getElementById('address').value.trim();
    const city = document.getElementById('city').value.trim();
    const state = document.getElementById('state').value.trim();
    const pincode = document.getElementById('pincode').value.trim();

    if (!fullname || !email || !phone || !address || !city || !state || !pincode) {
        showAlert('alert-container', 'Please fill in all required shipping details.', 'danger');
        return;
    }

    const placeOrderBtn = document.getElementById('place-order-btn');
    placeOrderBtn.disabled = true;
    placeOrderBtn.textContent = 'Processing Order...';

    try {
        const response = await fetch(`${API_BASE_URL}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            placeOrderBtn.disabled = false;
            placeOrderBtn.textContent = '🛍️ Place Order';
            showAlert('alert-container', data.message || 'Failed to create order', 'danger');
            return;
        }

        // Render Order Confirmation
        renderOrderConfirmation(data);
    } catch (error) {
        console.error('Error creating order:', error);
        placeOrderBtn.disabled = false;
        placeOrderBtn.textContent = '🛍️ Place Order';
        showAlert('alert-container', 'Network error during order creation. Please check server connection.', 'danger');
    }
}

// Render Order Confirmation Screen
function renderOrderConfirmation(order) {
    const checkoutContent = document.getElementById('checkout-content');
    if (!checkoutContent) return;

    // Reset navbar cart badge to 0 since cart is cleared
    const cartBadge = document.querySelector('.cart-badge');
    if (cartBadge) {
        cartBadge.textContent = '0';
    }

    const formattedPrice = (typeof order.totalPrice === 'number') ? `$${order.totalPrice.toFixed(2)}` : `$${order.totalPrice}`;

    checkoutContent.innerHTML = `
        <div style="text-align: center; padding: 40px 20px; background: white; border-radius: var(--border-radius); border: 1px solid var(--border-color); box-shadow: var(--shadow-md); max-width: 600px; margin: 0 auto;">
            <div style="font-size: 4rem; margin-bottom: 16px;">🎉</div>
            <h2 style="color: var(--success-color); font-size: 2rem; margin-bottom: 8px;">Order Placed Successfully!</h2>
            <p style="color: var(--text-muted); margin-bottom: 24px;">Thank you for your order. Your purchase has been confirmed.</p>

            <div style="text-align: left; background: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 24px; border: 1px solid var(--border-color);">
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 0.95rem;">
                    <strong>Order ID:</strong>
                    <span style="font-family: monospace; font-size: 0.95rem;">${order._id}</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 0.95rem;">
                    <strong>Total Amount:</strong>
                    <span style="font-weight: 700; color: var(--primary-color); font-size: 1.1rem;">${formattedPrice}</span>
                </div>
                <div style="display: flex; justify-content: space-between; font-size: 0.95rem;">
                    <strong>Order Status:</strong>
                    <span style="background: #fef3c7; color: #92400e; padding: 3px 10px; border-radius: 12px; font-weight: 600; font-size: 0.85rem;">${order.status}</span>
                </div>
            </div>

            <a href="products.html" class="btn btn-primary">Continue Shopping</a>
        </div>
    `;
}

// Initialize Checkout Page
document.addEventListener('DOMContentLoaded', async () => {
    const alertContainer = document.getElementById('alert-container');
    const checkoutContent = document.getElementById('checkout-content');

    if (!isLoggedIn()) {
        if (alertContainer) {
            showAlert('alert-container', `
                🔒 Please log in to proceed with checkout. 
                <a href="login.html" class="btn btn-primary btn-sm" style="margin-left: 10px; color: white;">Sign In Now</a>
            `, 'warning');
        }
        if (checkoutContent) {
            checkoutContent.innerHTML = '';
        }
        return;
    }

    if (checkoutContent) {
        checkoutContent.innerHTML = '<div class="loading-spinner">Loading checkout summary...</div>';
    }

    const result = await fetchCartForCheckout();

    if (!result.success) {
        if (alertContainer) {
            showAlert('alert-container', `⚠️ ${result.message}`, 'danger');
        }
        if (checkoutContent) {
            checkoutContent.innerHTML = '';
        }
        return;
    }

    cartSummaryData = result.cart;
    renderCheckoutUI(result.cart);
});

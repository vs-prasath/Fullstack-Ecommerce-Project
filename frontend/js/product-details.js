// product-details.js - Handles fetching single product details & Add to Cart integration
const API_BASE_URL = 'http://localhost:5000/api';

let currentProduct = null;

// Get product ID from URL search parameters
function getProductIdFromURL() {
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
}

// Fetch product details from backend API
async function fetchProductDetails(productId) {
    try {
        const response = await fetch(`${API_BASE_URL}/products/${productId}`);
        const data = await response.json();

        if (!response.ok) {
            return {
                success: false,
                message: data.message || 'Product not found'
            };
        }

        return {
            success: true,
            product: data
        };
    } catch (error) {
        console.error('Error fetching product details:', error);
        return {
            success: false,
            message: 'Unable to connect to product service. Please check if the server is running.'
        };
    }
}

// Render product details UI
function renderProductDetails(product) {
    currentProduct = product;
    const detailsContainer = document.getElementById('product-details-content');
    if (!detailsContainer) return;

    const imageUrl = product.image || 'https://via.placeholder.com/500x400?text=No+Image';
    const priceFormatted = (typeof product.price === 'number') ? `$${product.price.toFixed(2)}` : `$${product.price}`;
    const stockCount = product.stock !== undefined ? product.stock : 0;
    const isOut = stockCount <= 0;

    detailsContainer.innerHTML = `
        <div class="product-detail-image">
            <img src="${imageUrl}" alt="${product.name}" onerror="this.onerror=null;this.src='https://via.placeholder.com/500x400?text=No+Image';">
        </div>

        <div class="product-detail-content">
            <span class="product-category">${product.category || 'General'}</span>
            <h1>${product.name}</h1>
            <div class="product-stock ${isOut ? 'stock-out' : 'stock-in'}" style="margin-bottom: 12px; font-size: 1rem; font-weight: 600;">
                📦 ${isOut ? 'Out of Stock' : `In Stock (${stockCount} available)`}
            </div>
            <div class="product-detail-price">${priceFormatted}</div>
            
            <p class="product-detail-description">
                ${product.description || 'No description available for this product.'}
            </p>

            <div class="quantity-selector">
                <label for="quantity"><strong>Quantity:</strong></label>
                <input type="number" id="quantity" name="quantity" value="1" min="1" max="${stockCount > 0 ? stockCount : 1}" ${isOut ? 'disabled' : ''}>
            </div>

            <div style="display: flex; gap: 16px; margin-top: 20px;">
                <button id="add-to-cart-btn" class="btn btn-primary" ${isOut ? 'disabled style="opacity: 0.6; cursor: not-allowed;"' : ''}>
                    🛒 ${isOut ? 'Out of Stock' : 'Add to Cart'}
                </button>
            </div>
        </div>
    `;

    // Quantity validation listener
    const quantityInput = document.getElementById('quantity');
    if (quantityInput) {
        quantityInput.addEventListener('input', () => {
            let val = parseInt(quantityInput.value, 10);
            if (isNaN(val) || val < 1) {
                quantityInput.value = 1;
            } else if (stockCount > 0 && val > stockCount) {
                quantityInput.value = stockCount;
            }
        });
    }

    // Add to Cart button click handler
    const addToCartBtn = document.getElementById('add-to-cart-btn');
    if (addToCartBtn && !isOut) {
        addToCartBtn.addEventListener('click', handleAddToCart);
    }
}

// Handle Add to Cart action
async function handleAddToCart() {
    // 1. Check if user is logged in
    if (!isLoggedIn()) {
        showAlert('alert-container', `
            🔒 You must be logged in to add items to your cart. 
            <a href="login.html" class="btn btn-primary btn-sm" style="margin-left: 10px; color: white;">Sign In Now</a>
        `, 'warning');
        return;
    }

    const productId = getProductIdFromURL();
    const quantityInput = document.getElementById('quantity');
    const quantity = quantityInput ? parseInt(quantityInput.value, 10) : 1;

    if (isNaN(quantity) || quantity < 1) {
        showAlert('alert-container', 'Please select a valid quantity (at least 1).', 'danger');
        return;
    }

    const addToCartBtn = document.getElementById('add-to-cart-btn');
    addToCartBtn.disabled = true;
    addToCartBtn.textContent = 'Adding to Cart...';

    try {
        const response = await fetch(`${API_BASE_URL}/cart`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify({
                productId: productId,
                quantity: quantity
            })
        });

        const data = await response.json();

        addToCartBtn.disabled = false;
        addToCartBtn.textContent = '🛒 Add to Cart';

        if (response.ok) {
            showAlert('alert-container', `✅ Successfully added ${quantity} unit(s) of "${currentProduct.name}" to your cart!`, 'success');
        } else {
            showAlert('alert-container', data.message || 'Failed to add item to cart.', 'danger');
        }
    } catch (error) {
        console.error('Error adding to cart:', error);
        addToCartBtn.disabled = false;
        addToCartBtn.textContent = '🛒 Add to Cart';
        showAlert('alert-container', 'Unable to connect to server. Please check your backend connection.', 'danger');
    }
}

// Initialize Product Details Page
document.addEventListener('DOMContentLoaded', async () => {
    const productId = getProductIdFromURL();
    const alertContainer = document.getElementById('alert-container');
    const detailsContainer = document.getElementById('product-details-content');

    if (!productId) {
        if (alertContainer) {
            showAlert('alert-container', 'Invalid request: Product ID is missing in URL parameter. <a href="products.html">Return to Products</a>', 'danger');
        }
        if (detailsContainer) {
            detailsContainer.innerHTML = '';
        }
        return;
    }

    const result = await fetchProductDetails(productId);

    if (!result.success) {
        if (alertContainer) {
            showAlert('alert-container', `⚠️ ${result.message}. <a href="products.html">Return to Products</a>`, 'danger');
        }
        if (detailsContainer) {
            detailsContainer.innerHTML = '';
        }
        return;
    }

    renderProductDetails(result.product);
});

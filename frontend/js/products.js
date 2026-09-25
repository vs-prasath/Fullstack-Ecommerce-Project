// products.js - Connected to Backend MongoDB API with Search and Category Filtering
const PRODUCTS_API_URL = 'http://localhost:5000/api/products';

let allProducts = [];

// Fetch products from backend API
async function fetchProducts() {
    try {
        const response = await fetch(PRODUCTS_API_URL);
        if (!response.ok) {
            throw new Error(`Server returned status ${response.status}`);
        }
        const data = await response.json();
        return { success: true, data };
    } catch (error) {
        console.error('Error fetching products from API:', error);
        return {
            success: false,
            message: 'Unable to connect to product service. Please check if the backend server is running.'
        };
    }
}

// Generate HTML card for a single product
function createProductCardHTML(product) {
    const productId = product._id || product.id || '';
    const imageUrl = product.image || 'https://via.placeholder.com/300x200?text=Product+Image';
    const priceFormatted = (typeof product.price === 'number') ? `$${product.price.toFixed(2)}` : `$${product.price}`;
    const stockCount = (product.stock !== undefined) ? product.stock : 0;
    const stockBadgeClass = stockCount > 0 ? 'stock-in' : 'stock-out';
    const stockText = stockCount > 0 ? `In Stock (${stockCount})` : 'Out of Stock';

    return `
        <div class="product-card" data-id="${productId}">
            <div class="product-image-container">
                <img src="${imageUrl}" alt="${product.name}" onerror="this.onerror=null;this.src='https://via.placeholder.com/300x200?text=No+Image';">
            </div>
            <div class="product-info">
                <span class="product-category">${product.category || 'General'}</span>
                <h3 class="product-title">${product.name}</h3>
                <div class="product-stock ${stockBadgeClass}">
                    📦 ${stockText}
                </div>
                <div class="product-price-action">
                    <span class="product-price">${priceFormatted}</span>
                    <a href="product-details.html?id=${productId}" class="btn btn-primary btn-sm">View Details</a>
                </div>
            </div>
        </div>
    `;
}

// Populate Category Filter dropdown dynamically
function populateCategoryDropdown(products) {
    const categorySelect = document.getElementById('category-filter');
    if (!categorySelect) return;

    const categories = [...new Set(products.map(p => p.category).filter(Boolean))];

    categorySelect.innerHTML = '<option value="all">All Categories</option>' +
        categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
}

// Filter products based on search term and category selection
function filterAndRenderProducts(containerSelector = '.product-grid', limit = null) {
    const container = document.querySelector(containerSelector);
    if (!container) return;

    const searchInput = document.getElementById('search-input');
    const categorySelect = document.getElementById('category-filter');

    const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const selectedCategory = categorySelect ? categorySelect.value.toLowerCase() : 'all';

    let filtered = allProducts.filter(product => {
        const matchesSearch = !searchTerm || product.name.toLowerCase().includes(searchTerm);
        const matchesCategory = selectedCategory === 'all' || 
            (product.category && product.category.toLowerCase() === selectedCategory);
        return matchesSearch && matchesCategory;
    });

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="alert alert-warning" style="grid-column: 1 / -1; width: 100%; text-align: center; padding: 24px;">
                🔍 No products found.
            </div>
        `;
        return;
    }

    if (limit && typeof limit === 'number') {
        filtered = filtered.slice(0, limit);
    }

    container.innerHTML = filtered.map(createProductCardHTML).join('');
}

// Load and render products
async function loadAndRenderProducts(containerSelector = '.product-grid', limit = null) {
    const container = document.querySelector(containerSelector);
    if (!container) return;

    container.innerHTML = '<div class="loading-spinner">Loading products from server...</div>';

    const result = await fetchProducts();

    if (!result.success) {
        container.innerHTML = `
            <div class="alert alert-danger" style="grid-column: 1 / -1; width: 100%;">
                ⚠️ ${result.message}
            </div>
        `;
        return;
    }

    allProducts = result.data || [];

    // Populate category options if dropdown exists
    populateCategoryDropdown(allProducts);

    // Initial render
    filterAndRenderProducts(containerSelector, limit);

    // Setup Event Listeners for Search and Filter controls
    const searchInput = document.getElementById('search-input');
    const categorySelect = document.getElementById('category-filter');

    if (searchInput) {
        searchInput.addEventListener('input', () => filterAndRenderProducts(containerSelector, limit));
    }
    if (categorySelect) {
        categorySelect.addEventListener('change', () => filterAndRenderProducts(containerSelector, limit));
    }
}

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const productGrid = document.querySelector('.product-grid');
    if (productGrid) {
        const isHomePage = window.location.pathname.endsWith('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/');
        loadAndRenderProducts('.product-grid', isHomePage ? 4 : null);
    }
});

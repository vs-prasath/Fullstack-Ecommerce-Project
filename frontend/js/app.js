// app.js - Common website functionality

// Function to initialize common UI behavior on DOM load
document.addEventListener('DOMContentLoaded', function () {
    console.log('ShopEasy E-Commerce App Initialized');
    highlightActiveNavLink();
});

// Helper function to highlight current active page in navigation
function highlightActiveNavLink() {
    const currentPath = window.location.pathname.split('/').pop();
    const navLinks = document.querySelectorAll('.nav-links a');

    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPath || (currentPath === '' && href === 'index.html')) {
            link.classList.add('active');
        }
    });
}

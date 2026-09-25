// auth.js - Frontend Authentication & Global Navigation Integration
const API_BASE_URL = 'http://localhost:5000/api';

// Retrieve stored token
function getToken() {
    return localStorage.getItem('token');
}

// Retrieve stored user details
function getUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
}

// Check if user is logged in
function isLoggedIn() {
    return !!getToken();
}

// Handle User Registration
async function registerUser(userData) {
    try {
        const response = await fetch(`${API_BASE_URL}/users/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });

        const data = await response.json();

        if (!response.ok) {
            return {
                success: false,
                message: data.message || 'Registration failed'
            };
        }

        return {
            success: true,
            message: 'Registration successful! You can now log in.',
            user: data
        };
    } catch (error) {
        console.error('Registration network/server error:', error);
        return {
            success: false,
            message: 'Unable to connect to the backend server. Please check if server is running.'
        };
    }
}

// Handle User Login
async function loginUser(email, password) {
    try {
        const response = await fetch(`${API_BASE_URL}/users/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            return {
                success: false,
                message: data.message || 'Invalid email or password'
            };
        }

        // Store JWT token and user info in localStorage
        if (data.token) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify({
                id: data.id,
                name: data.name,
                email: data.email,
                isAdmin: data.isAdmin
            }));
        }

        return {
            success: true,
            message: 'Login successful!',
            user: data
        };
    } catch (error) {
        console.error('Login network/server error:', error);
        return {
            success: false,
            message: 'Unable to connect to the backend server. Please check if server is running.'
        };
    }
}

// Handle User Logout
function logoutUser() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    updateNavState();
    window.location.href = 'login.html';
}

// Show alert message in designated container
function showAlert(containerId, message, type = 'danger') {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
        <div class="alert alert-${type}">
            ${message}
        </div>
    `;
}

// Update cart badge dynamically across all pages
async function updateCartBadge() {
    const badge = document.querySelector('.cart-badge');
    if (!badge) return;

    if (!isLoggedIn()) {
        badge.textContent = '0';
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/cart`, {
            headers: { 'Authorization': `Bearer ${getToken()}` }
        });
        if (response.ok) {
            const data = await response.json();
            const count = (data.items || []).reduce((acc, item) => acc + item.quantity, 0);
            badge.textContent = count;
        } else {
            badge.textContent = '0';
        }
    } catch (e) {
        // Silent catch for background badge updates
    }
}

// Update navbar depending on authentication status
function updateNavState() {
    const navLinks = document.querySelector('.nav-links');
    if (!navLinks) return;

    const loggedIn = isLoggedIn();
    const user = getUser();

    const loginLink = navLinks.querySelector('a[href="login.html"]');
    const registerLink = navLinks.querySelector('a[href="register.html"]');

    if (loggedIn && user) {
        if (loginLink && loginLink.parentElement) {
            loginLink.parentElement.remove();
        }
        if (registerLink && registerLink.parentElement) {
            registerLink.parentElement.remove();
        }

        if (!document.getElementById('nav-user-greeting')) {
            const userLi = document.createElement('li');
            userLi.id = 'nav-user-greeting';
            userLi.innerHTML = `<span class="nav-user-text">👤 ${user.name}</span>`;
            navLinks.appendChild(userLi);
        }

        if (!document.getElementById('nav-logout-item')) {
            const logoutLi = document.createElement('li');
            logoutLi.id = 'nav-logout-item';
            logoutLi.innerHTML = `<a href="#" id="logout-btn" class="nav-logout-btn">Logout</a>`;
            navLinks.appendChild(logoutLi);

            document.getElementById('logout-btn').addEventListener('click', (e) => {
                e.preventDefault();
                logoutUser();
            });
        }
    }
}

// Automatically update navbar state and cart badge when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    updateNavState();
    updateCartBadge();
});

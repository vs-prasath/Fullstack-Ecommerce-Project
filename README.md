# E-Commerce Full-Stack Project

## 1. Project Overview
This is a full-stack e-commerce web application developed to learn and demonstrate core full-stack web development concepts using standard technologies. 

The application allows users to:
- Register a new user account
- Log in and manage authentication state via JWT
- Browse catalog products with real-time search and category filtering
- View detailed product specifications
- Add items to a persistent shopping cart
- Update item quantities and remove items from the cart
- Fill customer shipping information during checkout
- Place orders that are saved in MongoDB while automatically clearing the user's cart

---

## 2. Technologies Used

### Frontend
- **HTML5**: Page structure and semantic elements
- **CSS3**: Custom vanilla CSS styling and responsive layout
- **JavaScript (ES6+)**: Client-side logic, DOM manipulation, and asynchronous `fetch` API requests

### Backend
- **Node.js**: JavaScript runtime environment
- **Express.js**: Backend web framework for REST API route handling

### Database
- **MongoDB**: NoSQL database for storing users, products, carts, and orders
- **Mongoose**: Object Data Modeling (ODM) library for MongoDB schema definition

### Authentication & Security
- **JWT (JSON Web Token)**: Stateless authentication tokens stored in browser `localStorage`
- **bcryptjs**: Password hashing hook before storing user passwords in database

### Development Tools
- **VS Code / Antigravity IDE**: Development environment
- **MongoDB Compass**: GUI for local database collection inspection

---

## 3. Project Structure

```
ecommerce-project/
├── backend/
│   ├── config/
│   ├── controllers/
│   │   ├── cartController.js
│   │   ├── orderController.js
│   │   ├── productController.js
│   │   └── userController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── Cart.js
│   │   ├── Order.js
│   │   ├── Product.js
│   │   └── User.js
│   ├── routes/
│   │   ├── cartRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── productRoutes.js
│   │   └── userRoutes.js
│   ├── .env
│   ├── .gitignore
│   └── server.js
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── app.js
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── product-details.js
│   │   ├── cart.js
│   │   └── checkout.js
│   ├── index.html
│   ├── products.html
│   ├── product-details.html
│   ├── cart.html
│   ├── checkout.html
│   ├── login.html
│   └── register.html
├── .gitignore
├── package.json
└── package-lock.json
```

---

## 4. Main Features

- **User Registration**: Create new accounts with name, email, and password.
- **User Login**: Secure password authentication returning a signed JWT token.
- **JWT Authentication**: Protected API routes validated using custom HTTP header middleware.
- **Product Listing**: Dynamic rendering of products fetched from MongoDB.
- **Product Search & Filtering**: Real-time case-insensitive keyword search combined with dynamic category filter dropdowns.
- **Product Details**: Single product page displaying image, price, description, category, and stock status with quantity selection.
- **Shopping Cart**: Persistent cart per user in MongoDB allowing quantity updates (`+` / `-`) and item deletion.
- **Checkout & Customer Information**: Form for shipping details and order summary review.
- **Order Creation**: Instant order placement snapshotting product details and resetting cart items.
- **MongoDB Storage**: Fully backed by MongoDB collections (`users`, `products`, `carts`, `orders`).

---

## 5. Application Flow

```
   Register / Login
          ↓
   Browse Products & Filter
          ↓
   View Product Details
          ↓
   Add to Cart
          ↓
   Shopping Cart UI
          ↓
   Checkout Form
          ↓
   Place Order
          ↓
   Order stored in MongoDB & Cart Cleared
```

---

## 6. Backend API Endpoints

### Products
- `GET /api/products` — Fetch all products
- `GET /api/products/:id` — Fetch single product details by ID
- `POST /api/products` — Create a new product

### Users
- `POST /api/users/register` — Register a new account
- `POST /api/users/login` — Authenticate user and return JWT token

### Shopping Cart *(Protected - Authorization: Bearer TOKEN)*
- `GET /api/cart` — Fetch logged-in user's cart
- `POST /api/cart` — Add product to cart (or increment quantity)
- `PUT /api/cart/:productId` — Update cart item quantity
- `DELETE /api/cart/:productId` — Remove product item from cart

### Orders *(Protected - Authorization: Bearer TOKEN)*
- `POST /api/orders` — Create an order from current cart and clear cart
- `GET /api/orders/myorders` — Fetch logged-in user's orders
- `GET /api/orders/:id` — Fetch single order by ID (User restricted)

---

## 7. How to Run (Windows)

### Prerequisites
1. Install [Node.js](https://nodejs.org/) (v16+ recommended).
2. Install and start [MongoDB Community Server](https://www.mongodb.com/try/download/community) locally on port `27017`.

### Backend Setup
1. Open terminal and navigate to the backend directory:
   ```cmd
   cd backend
   ```
2. Install backend dependencies:
   ```cmd
   npm install
   ```
3. Start the Node.js Express server:
   ```cmd
   node server.js
   ```
   *The server will run on `http://localhost:5000` and display "MongoDB Connected Successfully".*

### Frontend Setup
Open `frontend/index.html` directly in any web browser, or serve it using a local live server extension.

---

## 8. Environment Variables

Create a `.env` file inside the `backend/` directory with the following keys:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ecommerce
JWT_SECRET=your_secure_jwt_secret
```

> **Note**: Do not commit the `.env` file to Git repository. Ensure `.env` is listed in `.gitignore`.

---

## 9. Testing & Verification

The entire full-stack application flow has been verified end-to-end:

- **Backend API**: PASS
- **Frontend Integration**: PASS
- **MongoDB Database**: PASS
- **User Registration / Login**: PASS
- **Products Catalog & Details**: PASS
- **Shopping Cart Management**: PASS
- **Checkout & Order Creation**: PASS

---

## 10. Future Improvements

Possible future enhancements for a production deployment:
- Payment gateway integration (e.g., Stripe or Razorpay)
- Admin dashboard for product management and order fulfillment
- Cloud deployment and hosting (AWS / Vercel / Render)

---

## 11. Author

**Prasath VS**

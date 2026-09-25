const express = require('express');
const router = express.Router();
const {
    createOrder,
    getMyOrders,
    getOrderById
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');

// All order routes require JWT authentication
router.use(protect);

// POST /api/orders - Create new order
router.post('/', createOrder);

// GET /api/orders/myorders - Get logged in user orders
router.get('/myorders', getMyOrders);

// GET /api/orders/:id - Get order by ID
router.get('/:id', getOrderById);

module.exports = router;

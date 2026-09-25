const mongoose = require('mongoose');
const Order = require('../models/Order');
const Cart = require('../models/Cart');

// @desc    Create new order from user's cart
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
    try {
        // 1. Fetch user's cart with product details populated
        const cart = await Cart.findOne({ user: req.user._id }).populate({
            path: 'items.product',
            select: 'name price'
        });

        // 2. Check if cart exists and contains items
        if (!cart || !cart.items || cart.items.length === 0) {
            return res.status(400).json({ message: 'Cart is empty' });
        }

        // 3. Map cart items to order items saving snapshot of name & price
        let totalPrice = 0;
        const orderItems = cart.items.map((item) => {
            if (!item.product) {
                throw new Error('Associated product no longer exists');
            }

            const itemPrice = item.product.price;
            const itemTotal = itemPrice * item.quantity;
            totalPrice += itemTotal;

            return {
                product: item.product._id,
                name: item.product.name,
                price: itemPrice,
                quantity: item.quantity
            };
        });

        // Round totalPrice to 2 decimal places to avoid floating point precision issues
        totalPrice = Math.round(totalPrice * 100) / 100;

        // 4. Create Order
        const order = new Order({
            user: req.user._id,
            items: orderItems,
            totalPrice,
            status: 'Pending'
        });

        const createdOrder = await order.save();

        // 5. Clear user's cart after successful order creation
        cart.items = [];
        await cart.save();

        res.status(201).json(createdOrder);
    } catch (error) {
        console.error('Error creating order:', error.message);
        res.status(500).json({
            message: 'Error creating order',
            error: error.message
        });
    }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.status(200).json(orders);
    } catch (error) {
        console.error('Error fetching user orders:', error.message);
        res.status(500).json({
            message: 'Error fetching orders',
            error: error.message
        });
    }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(404).json({ message: 'Order not found' });
        }

        const order = await Order.findById(id);

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Verify that the order belongs to the logged-in user
        if (order.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to access this order' });
        }

        res.status(200).json(order);
    } catch (error) {
        console.error('Error fetching order by ID:', error.message);
        res.status(500).json({
            message: 'Error fetching order',
            error: error.message
        });
    }
};

module.exports = {
    createOrder,
    getMyOrders,
    getOrderById
};

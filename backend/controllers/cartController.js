const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Helper function to format cart response with calculated total and clean product details
const formatCartResponse = (cart) => {
    if (!cart || !cart.items || cart.items.length === 0) {
        return {
            _id: cart ? cart._id : null,
            user: cart ? cart.user : null,
            items: [],
            total: 0
        };
    }

    let total = 0;
    const formattedItems = cart.items.map((item) => {
        const itemTotal = (item.product ? item.product.price : 0) * item.quantity;
        total += itemTotal;
        return {
            _id: item._id,
            product: item.product,
            quantity: item.quantity,
            itemTotal
        };
    });

    return {
        _id: cart._id,
        user: cart.user,
        items: formattedItems,
        total
    };
};

// @desc    Get logged in user's cart
// @route   GET /api/cart
// @access  Private
const getCart = async (req, res) => {
    try {
        let cart = await Cart.findOne({ user: req.user._id }).populate({
            path: 'items.product',
            select: 'name price image category description stock'
        });

        if (!cart) {
            return res.status(200).json({
                user: req.user._id,
                items: [],
                total: 0
            });
        }

        res.status(200).json(formatCartResponse(cart));
    } catch (error) {
        res.status(500).json({
            message: 'Error fetching cart',
            error: error.message
        });
    }
};

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
const addToCart = async (req, res) => {
    try {
        const { productId, quantity } = req.body;

        // Validation
        if (!productId) {
            return res.status(400).json({ message: 'Product ID is required' });
        }

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({ message: 'Invalid product ID format' });
        }

        const qty = quantity !== undefined ? parseInt(quantity, 10) : 1;
        if (isNaN(qty) || qty <= 0) {
            return res.status(400).json({ message: 'Quantity must be a number greater than 0' });
        }

        // Verify product exists
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        let cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            // Create new cart for user
            cart = new Cart({
                user: req.user._id,
                items: [{ product: productId, quantity: qty }]
            });
        } else {
            // Check if product already exists in cart
            const itemIndex = cart.items.findIndex(
                (item) => item.product.toString() === productId
            );

            if (itemIndex > -1) {
                // Increase quantity
                cart.items[itemIndex].quantity += qty;
            } else {
                // Add new item
                cart.items.push({ product: productId, quantity: qty });
            }
        }

        await cart.save();

        // Populate product details for response
        cart = await Cart.findById(cart._id).populate({
            path: 'items.product',
            select: 'name price image category description stock'
        });

        res.status(200).json(formatCartResponse(cart));
    } catch (error) {
        res.status(500).json({
            message: 'Error adding to cart',
            error: error.message
        });
    }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/:productId
// @access  Private
const updateCartItem = async (req, res) => {
    try {
        const { productId } = req.params;
        const { quantity } = req.body;

        if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({ message: 'Invalid or missing product ID' });
        }

        if (quantity === undefined || quantity === null) {
            return res.status(400).json({ message: 'Quantity is required' });
        }

        const qty = parseInt(quantity, 10);
        if (isNaN(qty) || qty <= 0) {
            return res.status(400).json({ message: 'Quantity must be a number greater than 0' });
        }

        let cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        const itemIndex = cart.items.findIndex(
            (item) => item.product.toString() === productId
        );

        if (itemIndex === -1) {
            return res.status(404).json({ message: 'Product not found in cart' });
        }

        cart.items[itemIndex].quantity = qty;
        await cart.save();

        cart = await Cart.findById(cart._id).populate({
            path: 'items.product',
            select: 'name price image category description stock'
        });

        res.status(200).json(formatCartResponse(cart));
    } catch (error) {
        res.status(500).json({
            message: 'Error updating cart item',
            error: error.message
        });
    }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:productId
// @access  Private
const removeFromCart = async (req, res) => {
    try {
        const { productId } = req.params;

        if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({ message: 'Invalid or missing product ID' });
        }

        let cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        const initialLength = cart.items.length;
        cart.items = cart.items.filter(
            (item) => item.product.toString() !== productId
        );

        if (cart.items.length === initialLength) {
            return res.status(404).json({ message: 'Product not found in cart' });
        }

        await cart.save();

        cart = await Cart.findById(cart._id).populate({
            path: 'items.product',
            select: 'name price image category description stock'
        });

        res.status(200).json(formatCartResponse(cart));
    } catch (error) {
        res.status(500).json({
            message: 'Error removing item from cart',
            error: error.message
        });
    }
};

module.exports = {
    getCart,
    addToCart,
    updateCartItem,
    removeFromCart
};

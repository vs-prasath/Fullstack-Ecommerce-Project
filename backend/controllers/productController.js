const mongoose = require('mongoose');
const Product = require('../models/Product');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
    try {
        const products = await Product.find({});
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({
            message: 'Server error while fetching products',
            error: error.message
        });
    }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(404).json({ message: 'Product not found' });
        }

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.status(200).json(product);
    } catch (error) {
        res.status(500).json({
            message: 'Server error while fetching product',
            error: error.message
        });
    }
};

// @desc    Create a new product
// @route   POST /api/products
// @access  Public
const createProduct = async (req, res) => {
    try {
        const { name, price, description, category, image, stock } = req.body;

        const product = await Product.create({
            name,
            price,
            description,
            category,
            image,
            stock
        });

        res.status(201).json(product);
    } catch (error) {
        res.status(400).json({
            message: 'Failed to create product',
            error: error.message
        });
    }
};

module.exports = {
    getProducts,
    getProductById,
    createProduct
};

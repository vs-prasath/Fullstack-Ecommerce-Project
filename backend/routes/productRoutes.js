const express = require('express');
const router = express.Router();
const {
    getProducts,
    getProductById,
    createProduct
} = require('../controllers/productController');

// GET /api/products & POST /api/products
router.route('/')
    .get(getProducts)
    .post(createProduct);

// GET /api/products/:id
router.route('/:id')
    .get(getProductById);

module.exports = router;

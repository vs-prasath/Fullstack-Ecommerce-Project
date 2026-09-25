const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Product name is required']
        },
        price: {
            type: Number,
            required: [true, 'Product price is required']
        },
        description: {
            type: String,
            required: [true, 'Product description is required']
        },
        category: {
            type: String,
            required: [true, 'Product category is required']
        },
        image: {
            type: String,
            required: [true, 'Product image URL is required']
        },
        stock: {
            type: Number,
            required: [true, 'Product stock is required'],
            default: 0
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Product', productSchema, 'products');

import express from 'express';
import mongoose from 'mongoose';
import { verifyToken, verifyAdmin } from '../middleware/auth.js';
import {
    createProduct,
    updateProduct,
    deleteProduct,
    getProductDetails,
    listProducts,
    getCategories
} from '../controllers/productController.js';

const router = express.Router();

// Runs before every route below that has :id, so a badly formed id never reaches the database
router.param('id', (req, res, next, id) => {
    if (!mongoose.isObjectIdOrHexString(id)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid product id'
        });
    }
    next();
});

// ?includeHidden=true needs an admin token; without it the request stays public
const adminForHidden = [verifyToken, verifyAdmin].map((check) => (req, res, next) =>
    req.query.includeHidden === 'true' ? check(req, res, next) : next()
);

// Public routes
router.get('/products', adminForHidden, listProducts);
router.get('/products/categories', getCategories);
router.get('/products/:id', adminForHidden, getProductDetails);

// Protected routes (Admin only)
router.post('/products', verifyToken, verifyAdmin, createProduct);
router.put('/products/:id', verifyToken, verifyAdmin, updateProduct);
router.delete('/products/:id', verifyToken, verifyAdmin, deleteProduct);

export default router;

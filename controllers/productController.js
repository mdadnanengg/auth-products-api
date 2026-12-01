import Product from '../models/Product.js';

// The only fields an admin can change with PUT /products/:id
const editableFields = ['name', 'description', 'price', 'category', 'brand', 'stock', 'images', 'isActive'];

// Create a new product (Admin only)
export const createProduct = async (req, res) => {
    try {
        const { name, description, price, category, brand, stock, images } = req.body;

        // Validation (a price of 0 is allowed, so price is checked for "missing", not "falsy")
        if (!name || !description || price === undefined || !category) {
            return res.status(400).json({
                success: false,
                message: 'Name, description, price, and category are required'
            });
        }

        const product = new Product({
            name,
            description,
            price,
            category,
            brand,
            stock: stock || 0,
            images: images || [],
            createdBy: req.user._id
        });

        await product.save();

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            product
        });
    } catch (error) {
        // The schema rejected a value, for example a negative price
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error('Create product error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while creating product'
        });
    }
};

// Update a product (Admin only)
export const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Copy only the allowed fields, so rating, numReviews and createdBy cannot be overwritten
        for (const field of editableFields) {
            if (req.body[field] !== undefined) {
                product[field] = req.body[field];
            }
        }

        await product.save();

        res.status(200).json({
            success: true,
            message: 'Product updated successfully',
            product
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error('Update product error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating product'
        });
    }
};

// Delete a product (Admin only)
export const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const product = await Product.findByIdAndDelete(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Product deleted successfully'
        });
    } catch (error) {
        console.error('Delete product error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting product'
        });
    }
};

// Get single product details
export const getProductDetails = async (req, res) => {
    try {
        const { id } = req.params;

        // The route lets includeHidden=true through only for admins
        const filter = req.query.includeHidden === 'true' ? { _id: id } : { _id: id, isActive: true };

        const product = await Product.findOne(filter)
            .populate('createdBy', 'username email');

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.status(200).json({
            success: true,
            product
        });
    } catch (error) {
        console.error('Get product details error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching product details'
        });
    }
};

// List products with pagination, search, and filters
export const listProducts = async (req, res) => {
    try {
        const {
            search = '',
            category = '',
            minPrice = 0,
            maxPrice = Number.MAX_VALUE,
            sortBy = 'createdAt',
            sortOrder = 'desc',
            inStock = ''
        } = req.query;

        // Keep page and limit inside safe bounds, whatever the client sends
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));

        if (Number.isNaN(Number(minPrice)) || Number.isNaN(Number(maxPrice))) {
            return res.status(400).json({
                success: false,
                message: 'minPrice and maxPrice must be numbers'
            });
        }

        // Build query (the route lets includeHidden=true through only for admins)
        const query = req.query.includeHidden === 'true' ? {} : { isActive: true };

        // Search by name, description, or category
        if (search) {
            query.$text = { $search: String(search) };
        }

        // Filter by category (the exact name, as returned by /products/categories)
        if (category) {
            query.category = String(category);
        }

        // Filter by price range
        query.price = { $gte: Number(minPrice), $lte: Number(maxPrice) };

        // Filter by stock availability
        if (inStock === 'true') {
            query.stock = { $gt: 0 };
        } else if (inStock === 'false') {
            query.stock = 0;
        }

        // Calculate pagination
        const skip = (page - 1) * limit;

        // Sort only by known fields
        const sortField = ['createdAt', 'price', 'name', 'rating'].includes(sortBy) ? sortBy : 'createdAt';
        const sortOptions = {};
        sortOptions[sortField] = sortOrder === 'asc' ? 1 : -1;

        // Execute query
        const products = await Product.find(query)
            .sort(sortOptions)
            .skip(skip)
            .limit(limit)
            .populate('createdBy', 'username');

        // Get total count
        const total = await Product.countDocuments(query);

        res.status(200).json({
            success: true,
            products,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalProducts: total,
                productsPerPage: limit,
                hasNextPage: skip + products.length < total,
                hasPrevPage: page > 1
            }
        });
    } catch (error) {
        console.error('List products error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching products'
        });
    }
};

// Get all unique categories
export const getCategories = async (req, res) => {
    try {
        const categories = await Product.distinct('category', { isActive: true });

        res.status(200).json({
            success: true,
            categories
        });
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching categories'
        });
    }
};

import asyncHandler from 'express-async-handler';
import Product from '../models/product.model.js';
import Shop from '../models/shop.model.js';
import User from '../models/user.model.js';
import mongoose from 'mongoose';

// Create a new product
export const createProduct = asyncHandler(async (req, res) => {
    const { name, description, price, category, tags, stock } = req.body;
    const sellerId = req.user._id; // From auth middleware
    const image = req.file ? req.file.path : ''; // From upload middleware

    // Check if user has a shop
    let shop = await Shop.findOne({ owner: sellerId });
    if (!shop) {
      res.status(400);
      throw new Error('User must have a shop to create products');
    }

    const product = new Product({
      name,
      description,
      price,
      image,
      category,
      tags: tags || [],
      seller: sellerId,
      shop: shop._id,
      stock: stock || 1
    });

    await product.save();

    // Atomically update shop totalProducts
    await Shop.findByIdAndUpdate(shop._id, { $inc: { totalProducts: 1 } });

    res.status(201).json({ message: 'Product created successfully', product });
});

// Get all products (with optional filters)
export const getAllProducts = asyncHandler(async (req, res) => {
    const { category, search, page = 1, limit = 12, shopId } = req.query;
    const query = {};

    if (category) query.category = category;
    if (shopId) query.shop = shopId;
    if (search) {
      query.$text = { $search: search };
    }

    const products = await Product.find(query)
      .populate('seller', 'name username avatar')
      .populate('shop', 'name logo')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Product.countDocuments(query);

    // Efficiently update views for all fetched products in a single operation
    const productIds = products.map(p => p._id);
    await Product.updateMany({ _id: { $in: productIds } }, { $inc: { views: 1 } });

    res.json({
      products,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
});

// Get single product by ID
export const getProductById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    // Use findByIdAndUpdate to atomically increment views and get the document
    const product = await Product.findByIdAndUpdate(id, { $inc: { views: 1 } }, { new: true })
      .populate('seller', 'name username avatar bio')
      .populate('shop', 'name description logo banner contactInfo')
      .populate('ratings.user', 'name avatar');

    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    res.json({ product });
});

// Update product
export const updateProduct = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    if (req.file) updates.image = req.file.path;

    const product = await Product.findById(id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (product.seller.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to update this product');
    }

    const updatedProduct = await Product.findByIdAndUpdate(id, updates, { new: true })
      .populate('seller', 'name username avatar')
      .populate('shop', 'name logo');

    res.json({ message: 'Product updated successfully', product: updatedProduct });
});

// Delete product
export const deleteProduct = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (product.seller.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to delete this product');
    }

    await Product.findByIdAndDelete(id);

    // Atomically update shop totalProducts
    await Shop.findByIdAndUpdate(product.shop, { $inc: { totalProducts: -1 } });

    res.json({ message: 'Product deleted successfully' });
});

// Add rating/review
export const addRating = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { rating, review } = req.body;
    const userId = req.user._id;

    const product = await Product.findById(id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    // Check if user already rated
    const existingRating = product.ratings.find(r => r.user.toString() === userId.toString());
    if (existingRating) {
      res.status(400);
      throw new Error('You have already rated this product');
    }

    product.ratings.push({ user: userId, rating, review });
    
    // Calculate average rating
    const avgRating = product.ratings.reduce((sum, r) => sum + r.rating, 0) / product.ratings.length;
    product.averageRating = Math.round(avgRating * 10) / 10;

    await product.save();

    // TODO: This logic is incorrect. It should recalculate the average rating
    // based on ALL products in the shop, not just this one.
    const shop = await Shop.findById(product.shop);
    if (shop) {
      // This is a complex operation and should be handled carefully.
      // For now, we'll just increment the review count.
      shop.reviewCount = (shop.reviewCount || 0) + 1;
      await shop.save();
    }

    res.json({ message: 'Rating added successfully', product });
});

// Get products by shop
export const getProductsByShop = asyncHandler(async (req, res) => {
    const { shopId } = req.params;
    const { page = 1, limit = 12 } = req.query;

    const products = await Product.find({ shop: shopId, isActive: true })
      .populate('seller', 'name username avatar')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Product.countDocuments({ shop: shopId, isActive: true });

    res.json({
      products,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
});

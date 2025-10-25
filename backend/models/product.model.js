import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: String, required: true }, // Image URL
    category: { type: String, default: 'General' },
    tags: [{ type: String }],
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    shop: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop' }, // Optional, if product belongs to a shop
    stock: { type: Number, default: 1 }, // Quantity available
    isActive: { type: Boolean, default: true },
    ratings: [{
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      rating: { type: Number, min: 1, max: 5 },
      review: { type: String }
    }],
    averageRating: { type: Number, default: 0 },
    // SEO fields
    seoTitle: { type: String },
    seoDescription: { type: String },
    // Analytics
    views: { type: Number, default: 0 },
    sales: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Index for search
productSchema.index({ name: 'text', description: 'text', tags: 'text' });

const Product = mongoose.model("Product", productSchema);

export default Product;

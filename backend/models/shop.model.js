import mongoose from "mongoose";

const shopSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    logo: { type: String }, // Logo image URL
    banner: { type: String }, // Banner image URL
    category: { type: String, default: 'General' },
    isActive: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: false },
    contactInfo: {
      phone: { type: String },
      email: { type: String },
      address: { type: String }
    },
    socialLinks: {
      website: { type: String },
      instagram: { type: String },
      twitter: { type: String },
      facebook: { type: String }
    },
    policies: {
      returnPolicy: { type: String },
      shippingPolicy: { type: String },
      termsOfService: { type: String }
    },
    // Analytics
    totalProducts: { type: Number, default: 0 },
    totalSales: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    // SEO
    seoTitle: { type: String },
    seoDescription: { type: String },
    customDomain: { type: String } // For future custom domain feature
  },
  { timestamps: true }
);

// Index for search
shopSchema.index({ name: 'text', description: 'text' });

const Shop = mongoose.model("Shop", shopSchema);

export default Shop;

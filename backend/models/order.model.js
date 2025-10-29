import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    products: [{
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
      quantity: { type: Number, required: true, min: 1 },
      price: { type: Number, required: true } // Price at time of order
    }],
    totalAmount: { type: Number, required: true },
    currency: { type: String, default: 'KES' },
    status: {
      type: String,
      enum: ['pending', 'paid', 'shipped', 'delivered', 'cancelled', 'refunded'],
      default: 'pending'
    },
    paymentMethod: { type: String, default: 'mpesa' },
    paymentId: { type: String }, // M-Pesa transaction ID
    shippingAddress: {
      name: { type: String },
      phone: { type: String },
      address: { type: String },
      city: { type: String },
      country: { type: String }
    },
    trackingNumber: { type: String },
    notes: { type: String },
    // Analytics
    source: { type: String, enum: ['shop', 'moment', 'direct'], default: 'shop' }, // How the order was placed
  },
  { timestamps: true }
);

// Index for efficient queries
orderSchema.index({ buyer: 1, status: 1 });
orderSchema.index({ seller: 1, status: 1 });
orderSchema.index({ createdAt: -1 });

const Order = mongoose.model("Order", orderSchema);

export default Order;

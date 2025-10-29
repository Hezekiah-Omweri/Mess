import mongoose from 'mongoose';

const withdrawalSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['group', 'gift'],
      default: 'group',
    },
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CommunityGroup',
      required: function() {
        return this.type === 'group';
      },
    },
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    requestedAmount: {
      type: Number,
      min: 0,
    },
    semachatLevy: {
      type: Number,
      default: 0,
    },
    vatAmount: {
      type: Number,
      default: 0,
    },
    netAmount: {
      type: Number,
      min: 0,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'suspended'],
      default: 'pending',
    },
    requestedAt: {
      type: Date,
      default: Date.now,
    },
    processedAt: {
      type: Date,
    },
    // Admin control fields
    isSuspended: { type: Boolean, default: false },
    suspensionReason: { type: String, default: '' },
    suspendedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    suspendedAt: { type: Date },
    suspensionExpiresAt: { type: Date },
  },
  {
    timestamps: true,
  }
);

const Withdrawal = mongoose.model('Withdrawal', withdrawalSchema);

export default Withdrawal;
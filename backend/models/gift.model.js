import mongoose from 'mongoose';

const giftSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    creator: { // New field to link gifts to the creator who receives them
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    moment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Moment',
      required: false, // A gift might be sent to a user directly, not tied to a specific moment
    },
    giftType: {
      type: String,
      required: true,
      trim: true,
    },
    value: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Gift = mongoose.model('Gift', giftSchema);

export default Gift;
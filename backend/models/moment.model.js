import mongoose from 'mongoose';

const productSchema = mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  image: {
    type: String,
    required: true,
  },
}, {
  timestamps: true,
});

const momentSchema = mongoose.Schema(
  {
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    media: {
      type: {
        type: String,
        enum: ['video', 'image', 'youtube', 'live'],
        required: true,
      },
      url: {
        type: String,
        required: true,
      },
    },
    caption: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    hashtags: [{
      type: String,
      trim: true,
    }],
    likes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    likesCount: { // Add this for performance
      type: Number,
      default: 0,
    },
    commentsCount: { // Add this for performance
      type: Number,
      default: 0,
    },
    products: [productSchema],
    comments: [{ // This field was missing
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Comment'
    }],
    pinnedCommentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Comment', default: null },
  },
  {
    timestamps: true,
  }
);

const Moment = mongoose.model('Moment', momentSchema);

export default Moment;
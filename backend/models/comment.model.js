import mongoose from 'mongoose';

const commentSchema = mongoose.Schema(
  {
    commenter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    moment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Moment',
      required: true,
    },
    content: {
      type: String,
      trim: true,
      required: true,
      maxlength: 250,
    },
    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Comment',
      default: null,
    },
    likes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
  },
  {
    timestamps: true,
  }
);

const Comment = mongoose.model('Comment', commentSchema);

export default Comment;
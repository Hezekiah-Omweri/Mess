import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    moment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Moment',
      required: true,
    },
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reason: {
      type: String,
      required: true,
      enum: [
        'Spam or Misleading',
        'Nudity or Sexual Content',
        'Hate Speech or Symbols',
        'Violence or Dangerous Content',
        'Harassment or Bullying',
        'Intellectual Property Violation',
        'Other',
      ],
    },
    status: {
      type: String,
      required: true,
      enum: ['pending', 'resolved'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

const Report = mongoose.model('Report', reportSchema);

export default Report;
import mongoose from 'mongoose';

const membershipSchema = mongoose.Schema(
  {
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CommunityGroup',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

// Ensure that a user can only be a member of a group once
membershipSchema.index({ group: 1, user: 1 }, { unique: true });

const Membership = mongoose.model('Membership', membershipSchema);

export default Membership;
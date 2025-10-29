import mongoose from 'mongoose';

const communityGroupSchema = mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    phoneNumber: { type: String, required: true, unique: true, trim: true },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    totalAmountCollected: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const CommunityGroup = mongoose.model('CommunityGroup', communityGroupSchema);

export default CommunityGroup;
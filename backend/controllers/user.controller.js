import asyncHandler from 'express-async-handler';
import User from '../models/user.model.js';
import Moment from '../models/moment.model.js';
import cloudinary from '../config/cloudinary.js'; // Import cloudinary config
import Gift from '../models/gift.model.js'; // Import Gift model
import { transformMomentForClient } from './moment.controller.js'; // Import the helper
import multer from 'multer'; // Keep multer for processing the upload
const upload = multer({ storage: multer.memoryStorage() }); // Use memory storage

export const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).select('-password').lean();
  res.json(users);
});

// --- Helper function to assemble profile data ---
const _getProfileData = async (user, currentUserId) => {
  console.log(`_getProfileData: Fetching moments for user ID: ${user._id}`);
  // 1. Fetch moments created by this user
  const moments = await Moment.find({ creator: user._id })
    .populate('creator', 'name username avatar verified') // <-- ADD THIS LINE
    .sort({ createdAt: -1 })
    .lean();

  console.log(`_getProfileData: Found ${moments.length} moments for user ID: ${user._id}`);


  // 2. Efficiently calculate stats using aggregation
  const [likesAggregation, giftsAggregation] = await Promise.all([
    Moment.aggregate([
      { $match: { creator: user._id } },
      // Use the pre-calculated likesCount for much better performance
      { $group: { _id: null, totalLikes: { $sum: '$likesCount' } } },
    ]),
    Gift.aggregate([
      { $match: { creator: user._id } },
      { $group: { _id: null, totalGifts: { $sum: '$value' } } },
    ]),
  ]);

  const totalLikes = likesAggregation[0]?.totalLikes || 0;
  const totalGifts = giftsAggregation[0]?.totalGifts || 0;

  // 3. Transform moments to the consistent structure the frontend expects
  const transformedMoments = moments.map(m => {
    const transformed = transformMomentForClient(m, currentUserId);
    return transformed;
  });

  console.log(`_getProfileData: Transformed ${transformedMoments.length} moments.`);

  // 4. Assemble the final profile object
  return {
    ...user,
    moments: transformedMoments,
    stats: {
      followers: user.followers.length,
      following: user.following.length,
      likes: totalLikes,
      gifts: totalGifts,
    },
  };
};

// @desc    Get the logged-in user's own full profile
// @route   GET /api/users/my-profile
// @access  Private
export const getMyProfile = asyncHandler(async (req, res) => {
  const currentUserId = req.user._id;

  const user = await User.findById(currentUserId).select('-password').lean();

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Use the helper to get profile data
  const userProfileData = await _getProfileData(user, currentUserId);

  // Add private data specific to the 'my-profile' route
  const fullProfile = {
    ...userProfileData,
    balance: user.balance,
  };

  res.json(fullProfile);
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
export const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    // Check if the new username is already taken by another user
    // Use a case-insensitive regex for a more robust check
    if (req.body.username && req.body.username !== user.username) {
      const userExists = await User.findOne({ 
        username: { $regex: `^${req.body.username}$`, $options: 'i' },
        _id: { $ne: user._id } // Make sure we're not checking against the user themselves
      });
      if (userExists) { 
        res.status(400);
        throw new Error('Username is already taken');
      }
    }
    user.username = req.body.username || user.username;

    user.name = req.body.name || user.name;

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      username: updatedUser.username,
      email: updatedUser.email,
      phone: updatedUser.phone,
      role: updatedUser.role,
      avatar: updatedUser.avatar,
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

// @desc    Update user role (Admin only)
// @route   PUT /api/users/:id/role
// @access  Private/Admin
export const updateUserRole = asyncHandler(async (req, res) => {
  const userId = req.params.id;
  const { role } = req.body;

  const user = await User.findById(userId);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (!['user', 'creator', 'admin'].includes(role)) {
    res.status(400);
    throw new Error('Invalid role specified');
  }

  user.role = role;
  await user.save();

  res.json({ message: `User ${user.name}'s role updated to ${user.role}` });
});

// @desc    Get user profile by username
// @route   GET /api/users/profile/:username
// @access  Private
export const getUserProfileByUsername = asyncHandler(async (req, res) => {
  const username = req.params.username.startsWith('@')
    ? req.params.username.substring(1)
    : req.params.username;

  // Use .lean() for better performance as we are just reading data
  const user = await User.findOne({ username }).select('-password').lean();

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const currentUserId = req.user?._id;
  // Use the new helper function to get all profile data
  const userProfile = await _getProfileData(user, currentUserId);

  res.json(userProfile);
});
// @desc    Get moments created by a specific user
// @route   GET /api/users/:id/moments
// @access  Private
export const getUserMoments = asyncHandler(async (req, res) => {
  const moments = await Moment.find({ creator: req.params.id })
    .populate('creator', 'name avatar')
    .sort({ createdAt: -1 });

  res.json(moments);
});

// @desc    Follow a user
// @route   PUT /api/users/:id/follow
// @access  Private
export const followUser = asyncHandler(async (req, res) => {
  const userToFollowId = req.params.id;
  const currentUserId = req.user._id;

  if (userToFollowId === currentUserId.toString()) {
    res.status(400);
    throw new Error('You cannot follow yourself');
  }

  // Atomically add the userToFollowId to the currentUser's following list
  // and the currentUserId to the userToFollow's followers list.
  // Using $addToSet prevents duplicate entries.
  const currentUserUpdate = await User.findByIdAndUpdate(
    currentUserId,
    { $addToSet: { following: userToFollowId } },
    { new: true }
  );

  const userToFollowUpdate = await User.findByIdAndUpdate(
    userToFollowId,
    { $addToSet: { followers: currentUserId } },
    { new: true }
  );

  if (!currentUserUpdate || !userToFollowUpdate) {
    res.status(404);
    throw new Error('User not found');
  }

  res.json({ message: `You are now following ${userToFollowUpdate.name}` });
});

// @desc    Unfollow a user
// @route   PUT /api/users/:id/unfollow
// @access  Private
export const unfollowUser = asyncHandler(async (req, res) => {
  const userToUnfollowId = req.params.id;
  const currentUserId = req.user._id;

  if (userToUnfollowId === currentUserId.toString()) {
    res.status(400);
    throw new Error('You cannot unfollow yourself');
  }

  // Atomically remove the userToUnfollowId from the currentUser's following list
  // and the currentUserId from the userToUnfollow's followers list.
  // Using $pull removes the specified ID from the array.
  const currentUserUpdate = await User.findByIdAndUpdate(
    currentUserId,
    { $pull: { following: userToUnfollowId } },
    { new: true }
  );

  const userToUnfollowUpdate = await User.findByIdAndUpdate(
    userToUnfollowId,
    { $pull: { followers: currentUserId } },
    { new: true }
  );

  if (!currentUserUpdate || !userToUnfollowUpdate) {
    res.status(404);
    throw new Error('User not found');
  }

  res.json({ message: `You have unfollowed ${userToUnfollowUpdate.name}` });
});

// @desc    Get user's earnings
// @route   GET /api/users/:id/earnings
// @access  Private (only user can view their own earnings)
export const getUserEarnings = asyncHandler(async (req, res) => {
  const userId = req.params.id;

  const user = await User.findById(userId);

  if (user) {
    res.json({ earnings: user.balance });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

// @desc    Purchase virtual currency
// @route   PUT /api/users/:id/purchase-currency
// @access  Private (user purchases for themselves)
export const purchaseVirtualCurrency = asyncHandler(async (req, res) => {
  const userId = req.params.id;
  const { amount } = req.body; // Amount of virtual currency to purchase

  if (!amount || amount <= 0) {
    res.status(400);
    throw new Error('Invalid amount for purchase');
  }

  const user = await User.findById(userId);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // In a real application, you would integrate with a payment gateway here
  // and only update the balance upon successful payment confirmation.
  // For this simulation, we'll directly update the balance.

  user.balance += amount;
  await user.save();

  res.json({ message: `Successfully purchased ${amount} virtual currency. New balance: ${user.balance}` });
});

// --- Helper function for image uploads ---
const _handleImageUpload = async (user, file, options) => {
  const { field, folder, width, height } = options;

  if (!file) {
    throw new Error('No file uploaded');
  }

  try {
    const b64 = Buffer.from(file.buffer).toString("base64");
    const dataURI = "data:" + file.mimetype + ";base64," + b64;
    const cloudinaryResponse = await cloudinary.uploader.upload(dataURI, {
      resource_type: 'image',
      folder,
      width,
      height,
      crop: 'fill',
      gravity: 'face',
    });

    user[field] = cloudinaryResponse.secure_url;
    await user.save();
    return user[field];
  } catch (error) {
    console.error(`Cloudinary upload error for ${field}:`, error);
    throw new Error(`Failed to upload ${field}`);
  }
};

// @desc    Update user avatar
// @route   PUT /api/users/avatar
// @access  Private
export const updateAvatar = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const file = req.file;

  const user = await User.findById(userId);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const avatarUrl = await _handleImageUpload(user, file, {
    field: 'avatar',
    folder: 'avatars',
    width: 400,
    height: 400,
  });

  res.json({ message: 'Avatar updated successfully', avatar: user.avatar });
});

// @desc    Get creator earnings analytics
// @route   GET /api/users/creator/earnings-analytics
// @access  Private (creator or admin)
export const getCreatorEarningsAnalytics = asyncHandler(async (req, res) => {
  const creatorId = req.user._id; // Analytics for the logged-in creator

  // Get earnings from the last 30 days, grouped by day
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const earningsData = await Gift.aggregate([
    {
      $match: {
        creator: creatorId,
        createdAt: { $gte: thirtyDaysAgo },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        earnings: { $sum: '$value' },
      },
    },
    {
      $sort: { _id: 1 }, // Sort by date ascending
    },
    {
      $project: { _id: 0, name: '$_id', earnings: '$earnings' }, // Rename _id to name for chart compatibility
    },
  ]);

  res.json({ earningsData });
});

// @desc    Check if a username is available
// @route   GET /api/users/check-username/:username
// @access  Public
export const checkUsername = asyncHandler(async (req, res) => {
  const user = await User.findOne({ username: req.params.username });
  res.json({ available: !user });
});

// @desc    Search for users (for admin dashboard)
// @route   GET /api/users/search?q=...
// @access  Private/Admin
export const searchUsers = asyncHandler(async (req, res) => {
  const keyword = req.query.q
    ? {
        $or: [
          { name: { $regex: req.query.q, $options: 'i' } },
          { username: { $regex: req.query.q, $options: 'i' } },
          { email: { $regex: req.query.q, $options: 'i' } },
        ],
      }
    : {};

  const users = await User.find(keyword).select('-password');
  res.json(users);
});

// @desc    Update user privacy settings
// @route   PUT /api/users/settings/privacy
// @access  Private
export const updatePrivacySettings = asyncHandler(async (req, res) => {
  const { profileVisibility, allowDirectMessages, showActivityStatus } = req.body;

  // You would first need to add these fields to your `user.model.js` schema:
  // profileVisibility: { type: String, enum: ['public', 'private'], default: 'public' },
  // allowDirectMessages: { type: String, enum: ['everyone', 'following'], default: 'everyone' },
  // showActivityStatus: { type: Boolean, default: true },

  const user = await User.findById(req.user._id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Selectively update fields if they are provided in the request
  if (profileVisibility) user.profileVisibility = profileVisibility;
  if (allowDirectMessages) user.allowDirectMessages = allowDirectMessages;
  if (showActivityStatus !== undefined) user.showActivityStatus = showActivityStatus;

  const updatedUser = await user.save();

  res.json({
    message: 'Privacy settings updated successfully.',
    privacySettings: {
      profileVisibility: updatedUser.profileVisibility,
      allowDirectMessages: updatedUser.allowDirectMessages,
      showActivityStatus: updatedUser.showActivityStatus,
    },
  });
});

// @desc    Update user notification settings
// @route   PUT /api/users/settings/notifications
// @access  Private
export const updateNotificationSettings = asyncHandler(async (req, res) => {
  // You would first need to add this nested object to your `user.model.js` schema:
  // notificationSettings: {
  //   email: {
  //     newFollowers: { type: Boolean, default: true },
  //     directMessages: { type: Boolean, default: true },
  //   },
  //   push: {
  //     likes: { type: Boolean, default: true },
  //     comments: { type: Boolean, default: true },
  //   }
  // }
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { notificationSettings: req.body } },
    { new: true, runValidators: true }
  ).select('notificationSettings');

  res.json({ message: 'Notification settings updated.', settings: user.notificationSettings });
});

export { upload };

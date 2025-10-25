import asyncHandler from 'express-async-handler';
import User from '../models/user.model.js';
import Withdrawal from '../models/withdrawal.model.js';
import CommunityGroup from '../models/communityGroup.model.js';
import { default as Moment } from '../models/moment.model.js';
import { default as Comment } from '../models/comment.model.js';
import Chat from '../models/chat.model.js';
import mongoose from 'mongoose';
import Message from '../models/message.model.js'; // Import Message model

// Get all users with pagination and filters
export const getAllUsers = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.isSuspended) filter.isSuspended = req.query.isSuspended === 'true';
    if (req.query.isBanned) filter.isBanned = req.query.isBanned === 'true';
    if (req.query.search) {
      filter.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('followers', 'name')
      .populate('following', 'name');

    const total = await User.countDocuments(filter);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
});

// Get user by ID
export const getUserById = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('followers', 'name email')
      .populate('following', 'name email');

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    res.json({
      success: true,
      data: user
    });
});

// --- Refactored User Status Management ---
const _updateUserStatus = (updates, message) => asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  res.json({ success: true, message, data: user });
});

export const suspendUser = _updateUserStatus(
  (req) => ({
    isSuspended: true,
    suspensionReason: req.body.reason || 'Violation of terms',
    suspensionExpiresAt: req.body.duration ? new Date(Date.now() + req.body.duration * 86400000) : null,
  }),
  'User suspended successfully'
);

export const unsuspendUser = _updateUserStatus(
  { isSuspended: false, suspensionReason: '', suspensionExpiresAt: null },
  'User unsuspended successfully'
);

export const banUser = _updateUserStatus(
  (req) => ({
    isBanned: true,
    banReason: req.body.reason || 'Violation of terms',
    bannedAt: new Date(),
  }),
  'User banned successfully'
);

export const unbanUser = _updateUserStatus(
  { isBanned: false, banReason: '', bannedAt: null },
  'User unbanned successfully'
);

export const suspendUserWithdrawals = _updateUserStatus(
  (req) => ({
    withdrawalsSuspended: true,
    withdrawalSuspensionReason: req.body.reason || 'Suspicious activity',
    withdrawalSuspensionExpiresAt: req.body.duration ? new Date(Date.now() + req.body.duration * 86400000) : null,
  }),
  'User withdrawals suspended successfully'
);

export const unsuspendUserWithdrawals = _updateUserStatus(
  { withdrawalsSuspended: false, withdrawalSuspensionReason: '', withdrawalSuspensionExpiresAt: null },
  'User withdrawals unsuspended successfully'
);

// Update user role
export const updateUserRole = asyncHandler(async (req, res) => {
    const { role } = req.body;
    const allowedRoles = ['user', 'creator', 'admin'];

    if (!allowedRoles.includes(role)) {
      res.status(400);
      throw new Error('Invalid role');
    }
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.role = role;
    await user.save();

    res.json({
      success: true,
      message: 'User role updated successfully',
      data: user
    });
});

// Delete a user and their associated data
export const deleteUser = asyncHandler(async (req, res) => {
    const userId = req.params.id;
    const user = await User.findById(userId);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    // --- Perform cascading deletes within a transaction for atomicity ---
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      // 1. Delete user's moments
      await Moment.deleteMany({ creator: userId }, { session });
      // 2. Delete user's comments
      await Comment.deleteMany({ commenter: userId }, { session });
      // 3. Remove user's likes from all moments and comments
      await Moment.updateMany({ likes: userId }, { $pull: { likes: userId }, $inc: { likesCount: -1 } }, { session });
      await Comment.updateMany({ likes: userId }, { $pull: { likes: userId } }, { session });
      // 4. Remove user from all chat groups
      await Chat.updateMany({ users: userId }, { $pull: { users: userId } }, { session });
      // 5. Finally, delete the user document
      await user.deleteOne({ session });

      await session.commitTransaction();
    } catch (error) {
      await session.abortTransaction();
      throw error; // Re-throw the error to be handled by express-async-handler
    } finally {
      session.endSession();
    }

    res.json({
      success: true,
      message: 'User and all associated data deleted successfully'
    });
});

// Get all withdrawals
export const getAllWithdrawals = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.type) filter.type = req.query.type;
    if (req.query.isSuspended) filter.isSuspended = req.query.isSuspended === 'true';

    const withdrawals = await Withdrawal.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('requester', 'name email')
      .populate('group', 'name')
      .populate('suspendedBy', 'name');

    const total = await Withdrawal.countDocuments(filter);

    res.json({
      success: true,
      data: {
        withdrawals,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
});

// Suspend withdrawal
export const suspendWithdrawal = asyncHandler(async (req, res) => {
    const { reason, duration } = req.body;
    const withdrawal = await Withdrawal.findById(req.params.id);
    if (!withdrawal) {
      res.status(404);
      throw new Error('Withdrawal not found');
    }

    withdrawal.isSuspended = true;
    withdrawal.suspensionReason = reason || 'Suspicious activity';
    withdrawal.suspendedBy = req.user._id;
    withdrawal.suspendedAt = new Date();
    withdrawal.status = 'suspended';
    withdrawal.suspensionExpiresAt = duration ? new Date(Date.now() + duration * 24 * 60 * 60 * 1000) : null;

    await withdrawal.save();

    res.json({
      success: true,
      message: 'Withdrawal suspended successfully',
      data: withdrawal
    });
});

// Unsuspend withdrawal
export const unsuspendWithdrawal = asyncHandler(async (req, res) => {
    const withdrawal = await Withdrawal.findById(req.params.id);
    if (!withdrawal) {
      res.status(404);
      throw new Error('Withdrawal not found');
    }

    withdrawal.isSuspended = false;
    withdrawal.suspensionReason = '';
    withdrawal.suspendedBy = null;
    withdrawal.suspendedAt = null;
    withdrawal.status = 'pending';
    withdrawal.suspensionExpiresAt = null;

    await withdrawal.save();

    res.json({
      success: true,
      message: 'Withdrawal unsuspended successfully',
      data: withdrawal
    });
});

// Approve withdrawal
export const approveWithdrawal = asyncHandler(async (req, res) => {
    const withdrawal = await Withdrawal.findById(req.params.id);
    if (!withdrawal) {
      res.status(404);
      throw new Error('Withdrawal not found');
    }

    withdrawal.status = 'approved';
    withdrawal.processedAt = new Date();

    await withdrawal.save();

    res.json({
      success: true,
      message: 'Withdrawal approved successfully',
      data: withdrawal
    });
});

// Reject withdrawal
export const rejectWithdrawal = asyncHandler(async (req, res) => {
    const withdrawal = await Withdrawal.findById(req.params.id);
    if (!withdrawal) {
      res.status(404);
      throw new Error('Withdrawal not found');
    }

    withdrawal.status = 'rejected';
    withdrawal.processedAt = new Date();

    await withdrawal.save();

    res.json({
      success: true,
      message: 'Withdrawal rejected successfully',
      data: withdrawal
    });
});

// Get admin statistics
export const getAdminStats = asyncHandler(async (req, res) => {
    // Use a single aggregation query for better performance
    const [stats] = await User.aggregate([
      {
        $facet: {
          users: [
            { $group: { _id: null, total: { $sum: 1 }, creators: { $sum: { $cond: [{ $eq: ['$role', 'creator'] }, 1, 0] } }, admins: { $sum: { $cond: [{ $eq: ['$role', 'admin'] }, 1, 0] } }, suspended: { $sum: { $cond: ['$isSuspended', 1, 0] } }, banned: { $sum: { $cond: ['$isBanned', 1, 0] } } } }
          ],
          withdrawals: [
            { $lookup: { from: 'withdrawals', pipeline: [], as: 'allWithdrawals' } },
            { $unwind: '$allWithdrawals' },
            { $group: { _id: null, total: { $sum: 1 }, pending: { $sum: { $cond: [{ $eq: ['$allWithdrawals.status', 'pending'] }, 1, 0] } }, approved: { $sum: { $cond: [{ $eq: ['$allWithdrawals.status', 'approved'] }, 1, 0] } }, rejected: { $sum: { $cond: [{ $eq: ['$allWithdrawals.status', 'rejected'] }, 1, 0] } }, suspended: { $sum: { $cond: [{ $eq: ['$allWithdrawals.status', 'suspended'] }, 1, 0] } } } }
          ],
          content: [
            { $lookup: { from: 'communitygroups', pipeline: [], as: 'groups' } },
            { $lookup: { from: 'moments', pipeline: [], as: 'moments' } },
            { $project: { groups: { $size: '$groups' }, moments: { $size: '$moments' } } }
          ]
        }
      }
    ]);

    const userStats = stats.users[0] || {};
    const withdrawalStats = stats.withdrawals[0] || {};
    const contentStats = stats.content[0] || {};

    res.json({
      success: true,
      data: {
        users: {
          total: userStats.total || 0,
          creators: userStats.creators || 0,
          admins: userStats.admins || 0,
          suspended: userStats.suspended || 0,
          banned: userStats.banned || 0
        },
        withdrawals: {
          total: withdrawalStats.total || 0,
          pending: withdrawalStats.pending || 0,
          approved: withdrawalStats.approved || 0,
          rejected: withdrawalStats.rejected || 0,
          suspended: withdrawalStats.suspended || 0
        },
        content: {
          groups: contentStats.groups || 0,
          moments: contentStats.moments || 0
        }
      }
    });
});
    
export const sendBroadcastMessage = asyncHandler(async (req, res) => {
    const { message, audience } = req.body; // audience can be 'all' or 'creators'
  
    if (!message) {
      res.status(400);
      throw new Error('Broadcast message cannot be empty.');
    }
  
    // 1. Find or create the special "SemaChat" user
    const semaChatUser = await User.findOneAndUpdate(
      { username: 'SemaChat' },
      { $setOnInsert: {
          name: 'SemaChat Official',
          username: 'SemaChat',
          email: 'semachat@example.com',
          password: 'a_very_secure_and_random_password_for_semachat_bot_12345',
          role: 'admin',
          isVerified: true,
          avatar: 'https://res.cloudinary.com/dpkrcq04f/image/upload/v1717658533/SemaChat/logo.png',
      }},
      { upsert: true, new: true, runValidators: true }
    );
  
    // 2. Determine target users
    const audienceFilter = audience === 'creators' ? { role: 'creator' } : {};
    const targetUsers = await User.find({ ...audienceFilter, _id: { $ne: semaChatUser._id } }).select('_id').lean();
  
    const io = req.app.get('io');
    const bulkMessageOps = [];
    const bulkChatOps = [];
  
    // 3. Efficiently find all existing chats
    const userIds = targetUsers.map(u => u._id);
    const existingChats = await Chat.find({
      isGroupChat: false,
      users: { $all: [semaChatUser._id, { $in: userIds }] }
    }).lean();
    const existingChatsMap = new Map(existingChats.map(c => [c.users.find(u => !u.equals(semaChatUser._id)).toString(), c]));
  
    // 4. Prepare bulk operations
    for (const user of targetUsers) {
      let chat = existingChatsMap.get(user._id.toString());
      if (!chat) {
        // This part is less efficient but necessary for new chats.
        // A more advanced solution might involve a separate script to ensure chats exist.
        chat = await Chat.create({
          chatName: 'SemaChat',
          isGroupChat: true, // Ensure it's created as a group chat
          groupAdmin: semaChatUser._id,
          users: [semaChatUser._id, user._id]
        });
      }
  
      const newMessage = new Message({
        sender: semaChatUser._id,
        content: message,
        chat: chat._id,
      });
      bulkMessageOps.push({ insertOne: { document: newMessage.toObject() } });
      bulkChatOps.push({ updateOne: { filter: { _id: chat._id }, update: { $set: { latestMessage: newMessage._id } } } });
    }
  
    // 5. Execute bulk operations
    if (bulkMessageOps.length > 0) {
      const messageResult = await Message.bulkWrite(bulkMessageOps, { ordered: false });
      await Chat.bulkWrite(bulkChatOps, { ordered: false });
  
      // 6. Emit socket events (still needs a loop, but DB work is done)
      // A more optimized way would be to fetch created messages and then emit.
      // For simplicity, we'll re-fetch the last message for each chat.
      for (const user of targetUsers) {
        const chat = existingChatsMap.get(user._id.toString());
        if (chat) {
          const latestMsg = await Message.findOne({ chat: chat._id }).sort({ createdAt: -1 }).populate('sender', 'name avatar').populate('chat');
          io.to(user._id.toString()).emit('message received', latestMsg);
        }
      }
    }
  
    res.status(200).json({
      success: true,
      message: `Broadcast message sent to ${targetUsers.length} users.`,
      messagesSentCount: bulkMessageOps.length,
    });
});

import asyncHandler from 'express-async-handler';
import Withdrawal from '../models/withdrawal.model.js';
import mongoose from 'mongoose';
import User from '../models/user.model.js';
import CommunityGroup from '../models/communityGroup.model.js';

// @desc    Request a withdrawal
// @route   POST /api/withdrawals
// @access  Private/Creator
const requestWithdrawal = asyncHandler(async (req, res) => {
  const { amount, groupId, type = 'group' } = req.body;
  const requesterId = req.user._id;

  if (!amount || amount <= 0) {
    res.status(400);
    throw new Error('Invalid withdrawal amount');
  }

  const requester = await User.findById(requesterId);
  if (!requester) {
    res.status(404);
    throw new Error('Requester not found');
  }

  let withdrawalData = {
    type,
    requester: requesterId,
    requestedAmount: amount,
    status: 'pending',
  };

  if (type === 'group') {
    if (!groupId) {
      res.status(400);
      throw new Error('Group ID is required for group withdrawal request');
    }

    const communityGroup = await CommunityGroup.findById(groupId);
    if (!communityGroup) {
      res.status(404);
      throw new Error('Community group not found');
    }

    // Only the creator of the group can request a withdrawal
    if (communityGroup.creator.toString() !== requesterId.toString()) {
      res.status(403);
      throw new Error('Not authorized to request withdrawal for this group');
    }

    if (communityGroup.totalAmountCollected < amount) {
      res.status(400);
      throw new Error('Insufficient funds in community group for withdrawal');
    }

    withdrawalData.group = groupId;
    withdrawalData.amount = amount;
    withdrawalData.netAmount = amount;
  } else if (type === 'gift') {
    // Calculate deductions for gift withdrawals
    const semachatLevy = amount * 0.30; // 30% Semachat levy
    const vatAmount = amount * 0.16; // 16% VAT
    const netAmount = amount - semachatLevy - vatAmount;

    // Check if user has sufficient gift balance
    // For now, we'll assume the balance check is handled elsewhere
    // In a real implementation, you'd check the user's gift earnings balance

    withdrawalData.amount = netAmount;
    withdrawalData.semachatLevy = semachatLevy;
    withdrawalData.vatAmount = vatAmount;
    withdrawalData.netAmount = netAmount;
  } else {
    res.status(400);
    throw new Error('Invalid withdrawal type');
  }

  const withdrawal = await Withdrawal.create(withdrawalData);

  res.status(201).json(withdrawal);
});

// @desc    Get all withdrawal requests (Admin only) or creator's own requests
// @route   GET /api/withdrawals
// @access  Private/Admin or Private/Creator
const getWithdrawalRequests = asyncHandler(async (req, res) => {
  const { groupId } = req.query; // Allow filtering by groupId

  let query = {};
  if (groupId) {
    query.group = groupId;
  }

  if (req.user.role !== 'admin') {
    // For non-admin users, only show their own requests or requests from groups they created
    const userCreatedGroups = await CommunityGroup.find({ creator: req.user._id }).distinct('_id');
    query.$or = [
      { requester: req.user._id },
      { group: { $in: userCreatedGroups } }
    ];
  }

  // Simplified query for both admin and non-admin
  // Admin will have an empty query.$or, fetching all.
  // Non-admin will have the query.$or, fetching only their relevant requests.
    const withdrawals = await Withdrawal.find(query)
      .populate('requester', 'name email')
      .populate('group', 'name phoneNumber');
    res.json(withdrawals);
});

// @desc    Get the logged-in creator's own withdrawal requests
// @route   GET /api/withdrawals/my-requests
// @access  Private/Creator
const getMyWithdrawalRequests = asyncHandler(async (req, res) => {
  const withdrawals = await Withdrawal.find({ requester: req.user._id })
    .populate('group', 'name')
    .sort({ requestedAt: -1 });

  if (!withdrawals) {
    return res.json([]); // Return empty array if no requests found
  }
  res.json(withdrawals);
});

// @desc    Update withdrawal request status (Admin only)
// @route   PUT /api/withdrawals/:id
// @access  Private/Admin
const updateWithdrawalStatus = asyncHandler(async (req, res) => {
  const withdrawalId = req.params.id;
  const { status } = req.body;

  if (req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to update withdrawal status');
  }

  const withdrawal = await Withdrawal.findById(withdrawalId);

  if (!withdrawal) {
    res.status(404);
    throw new Error('Withdrawal request not found');
  }

  if (!['approved', 'rejected'].includes(status)) {
    res.status(400);
    throw new Error('Invalid status specified');
  }

  if (withdrawal.status !== 'pending') {
    res.status(400);
    throw new Error(`Withdrawal request already ${withdrawal.status}`);
  }

  withdrawal.status = status;
  withdrawal.processedAt = Date.now();

  // Use a transaction to ensure atomicity when approving
  if (status === 'approved' && withdrawal.group) {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const group = await CommunityGroup.findById(withdrawal.group).session(session);
      if (!group) {
        throw new Error('Community group for this withdrawal not found.');
      }
      if (group.totalAmountCollected < withdrawal.amount) {
        throw new Error('Insufficient funds in community group for this withdrawal.');
      }
      group.totalAmountCollected -= withdrawal.amount;
      await group.save({ session });
      await withdrawal.save({ session });
      await session.commitTransaction();
    } catch (error) {
      await session.abortTransaction();
      res.status(400);
      throw error; // Re-throw the error to be handled
    } finally {
      session.endSession();
    }
  } else {
    await withdrawal.save();
  }

  res.json({ message: `Withdrawal request ${withdrawal._id} ${status}` });
});

// @desc    Get all withdrawal requests for a specific group
// @route   GET /api/groups/:id/withdrawals
// @access  Private
const getGroupWithdrawalRequests = asyncHandler(async (req, res) => {
  const { id: groupId } = req.params;

  const communityGroup = await CommunityGroup.findById(groupId);
  if (!communityGroup) {
    res.status(404);
    throw new Error('Community group not found');
  }

  // Check if the user is either the creator or a member of the group
  const isCreatorOrMember =
    communityGroup.creator.toString() === req.user._id.toString() ||
    communityGroup.members.some(
      (member) => member._id.toString() === req.user._id.toString()
    );

  if (!isCreatorOrMember) {
    res.status(403);
    throw new Error('Not authorized to view withdrawal requests for this community group');
  }

  const withdrawals = await Withdrawal.find({ group: groupId })
    .populate('requester', 'name email')
    .sort({ requestedAt: -1 });

  res.status(200).json(withdrawals);
});

export {
  requestWithdrawal,
  getMyWithdrawalRequests,
  getWithdrawalRequests,
  updateWithdrawalStatus,
  getGroupWithdrawalRequests,
};
import asyncHandler from 'express-async-handler';
import CommunityGroup from '../models/communityGroup.model.js';
import mongoose from 'mongoose';
import User from '../models/user.model.js';
import Chat from '../models/chat.model.js'; // Import Chat model
import parsePhoneNumberFromString from 'libphonenumber-js';
import Membership from '../models/membership.model.js'; // Import Membership model

// @desc    Create a new community group
// @route   POST /api/groups
// @access  Private
const createCommunityGroup = asyncHandler(async (req, res) => {
  const { name, description, phoneNumber } = req.body;
  let { users } = req.body;

  // Ensure `users` is an array. It might be passed as a JSON string from form-data.
  if (typeof users === 'string') {
    users = JSON.parse(users);
  }

  console.log('Attempting to create community group with:', { name, description, phoneNumber, creator: req.user._id });
  if (!name || !phoneNumber) {
    console.error('Validation Error: Community name or phone number missing.');
    return res.status(400).json({ message: 'Please enter all the required fields' });
  }

  // --- Phone Number Standardization ---
  // Assume a default country if the number is not in international format.
  // Let's use 'KE' for Kenya as an example, since the number starts with '07'.
  const parsedNumber = parsePhoneNumberFromString(phoneNumber, 'KE');

  if (!parsedNumber || !parsedNumber.isValid()) {
    return res.status(400).json({ message: 'Invalid phone number provided.' });
  }

  const e164PhoneNumber = parsedNumber.format('E.164'); // e.g., +254740210237

  // --- Use a transaction to handle creation atomically ---
  const session = await mongoose.startSession();
  let fullChat;
  try {
    await session.withTransaction(async () => {
      // Check for existing group inside the transaction to prevent race conditions
      const groupExists = await CommunityGroup.findOne({ phoneNumber: e164PhoneNumber }).session(session);
      if (groupExists) {
        // If the group exists, we must abort the transaction.
        // We throw a custom error to be caught outside.
        const error = new Error('This phone number is already registered to another community.');
        error.name = 'DuplicateGroupError';
        throw error;
      }

      // --- If the group does not exist, proceed with creation ---
  const [communityGroup] = await CommunityGroup.create([{
    name,
    description,
    phoneNumber: e164PhoneNumber, // Save the standardized phone number
    creator: req.user._id, // Assuming req.user is populated by auth middleware
    members: [req.user._id, ...users], // Add creator and selected users
  }], { session });

  if (!communityGroup) {
    console.error('Database Error: Failed to create the community group.');
    return res.status(400).json({ message: 'Failed to create the community group' });
  }

  // Also create a corresponding Chat for the community group
  const [groupChat] = await Chat.create([{
    chatName: name,
    isGroupChat: true,
    isCommunityGroup: true, // Add a flag to distinguish from regular group chats
    users: [req.user._id, ...users], // Add creator and selected users to the chat
    groupAdmin: req.user._id,
    communityGroup: communityGroup._id, // Link to the community group
  }], { session });

  if (!groupChat) {
    // If chat creation fails, we should ideally roll back the community group creation
    await CommunityGroup.findByIdAndDelete(communityGroup._id);
    throw new Error('Failed to create the associated group chat');
  }

      fullChat = await Chat.findById(groupChat._id)
    .populate('users', '-password')
        .populate('groupAdmin', '-password')
        .session(session);
    });
  } catch (error) {
    // If it's our custom error, send a 400. Otherwise, it's a server error.
    if (error.name === 'DuplicateGroupError') {
      res.status(400);
    }
    throw error; // Re-throw for asyncHandler to handle
  } finally {
    session.endSession();
  }

  res.status(201).json(fullChat);
});

// @desc    Get all community groups for the logged-in user
// @route   GET /api/groups
// @access  Private
const getCommunityGroups = asyncHandler(async (req, res) => {
  const communityGroups = await CommunityGroup.find({
    $or: [{ creator: req.user._id }, { members: req.user._id }],
  })
    .populate('creator', 'name email')
    .populate('members', 'name email');

  res.status(200).json(communityGroups);
});

// @desc    Get a single community group by ID
// @route   GET /api/groups/:id
// @access  Private
const getCommunityGroupById = asyncHandler(async (req, res) => {
  const communityGroup = await CommunityGroup.findById(req.params.id)
    .populate('creator', 'name email')
    .populate('members', 'name email');

  if (!communityGroup) {
    return res.status(404).json({ message: 'Community group not found' });
  }

  // Check if the user is either the creator or a member of the group
  const isCreatorOrMember =
    communityGroup.creator._id.toString() === req.user._id.toString() ||
    communityGroup.members.some(
      (member) => member._id.toString() === req.user._id.toString()
    );

  if (!isCreatorOrMember) {
    return res.status(403).json({ message: 'Not authorized to access this community group' });
  }

  res.status(200).json(communityGroup);
});

// @desc    Update community group details
// @route   PUT /api/groups/:id
// @access  Private (Creator only)
const updateCommunityGroup = asyncHandler(async (req, res) => {
  const { name, description } = req.body;

  const communityGroup = await CommunityGroup.findById(req.params.id);

  if (!communityGroup) {
    return res.status(404).json({ message: 'Community group not found' });
  }

  // Check if the logged-in user is the creator of the group
  if (communityGroup.creator.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not authorized to update this community group' });
  }

  communityGroup.name = name || communityGroup.name;
  communityGroup.description = description || communityGroup.description;

  const updatedCommunityGroup = await communityGroup.save();

  res.status(200).json({
    _id: updatedCommunityGroup._id,
    name: updatedCommunityGroup.name,
    description: updatedCommunityGroup.description,
    phoneNumber: updatedCommunityGroup.phoneNumber,
    creator: updatedCommunityGroup.creator,
    members: updatedCommunityGroup.members,
    totalAmountCollected: updatedCommunityGroup.totalAmountCollected,
  });
});

// @desc    Delete a community group
// @route   DELETE /api/groups/:id
// @access  Private (Creator only)
const deleteCommunityGroup = asyncHandler(async (req, res) => {
  const communityGroup = await CommunityGroup.findById(req.params.id);

  if (!communityGroup) {
    return res.status(404).json({ message: 'Community group not found' });
  }

  // Check if the logged-in user is the creator of the group
  if (communityGroup.creator.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not authorized to delete this community group' });
  }

  await communityGroup.deleteOne(); // Use deleteOne() instead of remove()

  res.status(200).json({ message: 'Community group removed' });
});

// @desc    Add a member to a community group
// @route   POST /api/groups/:id/members
// @access  Private (Creator only)
const addMemberToGroup = asyncHandler(async (req, res) => {
  const { userId } = req.body;
  const { id: groupId } = req.params;

  if (!userId) {
    return res.status(400).json({ message: 'Please provide a user ID to add' });
  }

  const communityGroup = await CommunityGroup.findById(groupId);

  if (!communityGroup) {
    return res.status(404).json({ message: 'Community group not found' });
  }

  // Check if the logged-in user is the creator of the group
  if (communityGroup.creator.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not authorized to add members to this community group' });
  }

  const userToAdd = await User.findById(userId);
  if (!userToAdd) {
    return res.status(404).json({ message: 'User to add not found' });
  }

  // Check if user is already a member
  if (communityGroup.members.includes(userId)) {
    return res.status(400).json({ message: 'User is already a member of this group' });
  }

  communityGroup.members.push(userId);
  await communityGroup.save();

  // Also add the user to the corresponding Chat
  const groupChat = await Chat.findOne({ communityGroup: groupId });
  if (groupChat) {
    groupChat.users.push(userId);
    await groupChat.save();
  }

  // Create a membership record
  await Membership.create({
    group: groupId,
    user: userId,
  });

  res.status(200).json({ message: 'Member added successfully', group: communityGroup });
});

// @desc    Remove a member from a community group
// @route   DELETE /api/groups/:groupId/members/:userId
// @access  Private (Creator only)
const removeMemberFromGroup = asyncHandler(async (req, res) => {
  const { groupId, userId } = req.params;

  const communityGroup = await CommunityGroup.findById(groupId);

  if (!communityGroup) {
    return res.status(404).json({ message: 'Community group not found' });
  }

  // Check if the logged-in user is the creator of the group
  if (communityGroup.creator.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not authorized to remove members from this community group' });
  }

  // Check if user is a member
  if (!communityGroup.members.includes(userId)) {
    return res.status(400).json({ message: 'User is not a member of this group' });
  }
  
  communityGroup.members = communityGroup.members.filter(
    (member) => member.toString() !== userId
  );
  await communityGroup.save();

  // Also remove the user from the corresponding Chat
  const groupChat = await Chat.findOne({ communityGroup: groupId });
  if (groupChat) {
    groupChat.users = groupChat.users.filter((user) => user.toString() !== userId);
    await groupChat.save();
  }

  // Remove the membership record
  await Membership.deleteOne({ group: groupId, user: userId });

  res.status(200).json({ message: 'Member removed successfully', group: communityGroup });
});

// @desc    Get total amount collected across all community groups for a creator
// @route   GET /api/communityGroup/creator/:id/totals
// @access  Private
const getCreatorCommunityGroupTotals = asyncHandler(async (req, res) => {
  const creatorId = req.params.id;

  const communityGroups = await CommunityGroup.find({ creator: creatorId });

  const total = communityGroups.reduce((acc, group) => acc + group.totalAmountCollected, 0);

  res.status(200).json({ total });
});

export {
  createCommunityGroup,
  getCommunityGroups,
  getCommunityGroupById,
  updateCommunityGroup,
  deleteCommunityGroup,
  addMemberToGroup,
  removeMemberFromGroup,
  getCreatorCommunityGroupTotals,
};

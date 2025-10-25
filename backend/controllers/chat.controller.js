import asyncHandler from 'express-async-handler';
import Chat from '../models/chat.model.js';
import CommunityGroup from '../models/communityGroup.model.js';
import User from '../models/user.model.js';
// @desc    Create or fetch one-on-one chat
// @route   POST /api/chats
// @access  Private
const accessChat = asyncHandler(async (req, res) => {
  const { userId } = req.body;
  if (!userId) {
    console.log("UserId param not sent with request");
    res.status(400);
    throw new Error("UserId param not sent with request");
  }

  // Use findOne for efficiency, and $all for a more correct query
  let chat = await Chat.findOne({
    isGroupChat: false,
    users: { $all: [req.user._id, userId] },
  })
    .populate("users", "-password")
    .populate("latestMessage");

  // Populate the sender details only if a latestMessage exists
  if (chat && chat.latestMessage) {
    chat = await User.populate(chat, {
      path: "latestMessage.sender",
      select: "name username avatar",
    });
  }

  if (chat) {
    res.send(chat);
  } else {
    // If no chat exists, create a new one
    const chatData = {
      chatName: "sender",
      isGroupChat: false,
      users: [req.user._id, userId],
    };

    // Create the chat and then fetch it again to populate user details,
    // ensuring a consistent response structure.
    const newChat = await Chat.create(chatData);
    const fullChat = await Chat.findById(newChat._id)
      .populate("users", "-password");
    res.status(200).json(fullChat);
  }
});

// @desc    Create a new group chat
// @route   POST /api/chats/group
// @access  Private
const createGroupChat = asyncHandler(async (req, res) => {
  const { name, users } = req.body;

  if (!name || !users || !Array.isArray(users)) {
    return res.status(400).send({ message: 'Please provide a group name and a list of users' });
  }

  if (users.length < 2) {
    return res.status(400).send({ message: 'More than 2 users are required to form a group chat' });
  }

  // Add the current user to the list of users
  users.push(req.user._id);

  try {
    const groupChat = await Chat.create({
      chatName: name,
      users: users,
      isGroupChat: true,
      groupAdmin: req.user,
    });

    const fullGroupChat = await Chat.findById(groupChat._id)
      .populate('users', '-password')
      .populate('groupAdmin', '-password');

    res.status(200).json(fullGroupChat);
  } catch (error) {
    console.error(error); // Add detailed logging
    res.status(400).send({ message: 'Failed to create the group chat', error: error.message });
  }
});


// @desc    Fetch all chats for a user
// @route   GET /api/chats
// @access  Private
const fetchChats = asyncHandler(async (req, res) => {
  // Fetch all chats (including community group chats) where the user is a member.
  const userChats = await Chat.find({
    users: { $elemMatch: { $eq: req.user._id } },
    latestMessage: { $exists: true, $ne: null }, // Only return chats that have messages
    chatName: { $ne: "SemaChat" }, // Exclude the SemaChat from the main list
  })
    .populate("users", "-password")
    .populate("groupAdmin", "-password")
    .populate("latestMessage")
    .sort({ updatedAt: -1 });

  // Filter out chats that don't have a latestMessage to prevent population errors
  const chatsToPopulate = userChats.filter(chat => chat.latestMessage);
  await User.populate(chatsToPopulate, {
      path: "latestMessage.sender",
      select: "name username avatar",
  });

  res.status(200).send(userChats);
});

// @desc    Get the special "SemaChat" chat for the current user
// @route   GET /api/chats/semachat
// @access  Private
const getSemaChat = asyncHandler(async (req, res) => {
  const currentUserId = req.user._id;

  // 1. Find or create the SemaChat user in one go.
  const semaChatUser = await User.findOneAndUpdate(
    { username: 'SemaChat' },
    {
      $setOnInsert: {
        name: 'SemaChat Official',
        username: 'SemaChat',
        email: 'semachat@example.com',
        password: 'a_very_secure_and_random_password_for_semachat_bot_12345',
        role: 'admin',
        phone: '0000000000',
        country: 'Sema',
        isVerified: true,
        avatar: 'https://res.cloudinary.com/dpkrcq04f/image/upload/v1717658533/SemaChat/logo.png',
      },
    },
    { upsert: true, new: true, runValidators: true }
  );

  // 2. Find or create a chat between SemaChat and the current user.
  let semaChat = await Chat.findOne({
    chatName: "SemaChat", // Use the unique name to find the chat
    users: { $all: [semaChatUser._id, currentUserId] }
  })
    .populate("users", "-password")
    .populate("latestMessage");

  if (!semaChat) {
    const chatData = {
      chatName: "SemaChat", // This was missing, causing duplicates
      isGroupChat: true, // Ensures it's treated as a group for UI consistency
      groupAdmin: semaChatUser._id, // Set SemaChat as the admin
      users: [semaChatUser._id, currentUserId],
    };
    const newChat = await Chat.create(chatData);
    semaChat = await Chat.findById(newChat._id).populate("users", "-password");
  }

  // 3. Safely populate the latest message sender only if it exists.
  if (semaChat && semaChat.latestMessage) {
    semaChat = await User.populate(semaChat, {
      path: "latestMessage.sender",
      select: "name username avatar",
    });
  }

  res.status(200).json(semaChat);
});

export { accessChat, fetchChats, createGroupChat, getSemaChat };
import asyncHandler from 'express-async-handler';
import Message from '../models/message.model.js';
import Chat from '../models/chat.model.js';
import User from '../models/user.model.js';
import { uploadToCloudinary } from '../middleware/upload.middleware.js';

// @desc    Send a new message
// @route   POST /api/messages
// @access  Private
export const sendMessage = asyncHandler(async (req, res) => {
  const { content, chatId, replyTo } = req.body;
  const file = req.file;

  if (!chatId || (!content && !file)) {
    console.log("Invalid data passed into request: Missing chatId or content/file");
    res.status(400);
    throw new Error("Invalid data passed into request: Missing chatId or content/file");
  }

  // --- Security Check: Prevent users from sending messages to SemaChat ---
  const chatInfo = await Chat.findById(chatId);
  if (chatInfo && chatInfo.chatName === 'SemaChat') {
    // Allow only the 'SemaChat' user (which is an admin) to send messages here.
    const semaChatUser = await User.findOne({ username: 'SemaChat' });
    if (!semaChatUser || req.user._id.toString() !== semaChatUser._id.toString()) {
      res.status(403);
      throw new Error('You cannot send messages to this channel.');
    }
  }
  // --- End Security Check ---

  let fileUrl = null;
  let fileType = null;

  if (file) {
    try {
      const result = await uploadToCloudinary(file);
      fileUrl = result.secure_url;
      fileType = file.mimetype.split('/')[0]; // e.g., 'image', 'video', 'application'
    } catch (error) {
      console.error("Error uploading file to Cloudinary:", error);
      res.status(500);
      throw new Error("File upload failed");
    }
  }

  const newMessageData = {
    sender: req.user._id,
    content: content,
    chat: chatId,
    fileUrl: fileUrl,
    fileType: fileType,
    replyTo: replyTo || undefined,
  };

  // Create the message and populate all required fields in a single, more efficient query.
  let message = await (await Message.create(newMessageData)).populate(
    'sender',
    'name username avatar'
  );
  message = await Chat.populate(message, {
    path: 'chat',
    populate: { path: 'users', select: 'name username avatar' },
  });

  await Chat.findByIdAndUpdate(req.body.chatId, {
    latestMessage: message,
  });

  // Emit real-time message to chat room
  const io = req.app.get('io');
  io.to(chatId).emit('message received', message);

  res.json(message);
});

// @desc    Get all messages for a chat
// @route   GET /api/messages/:chatId
// @access  Private
export const allMessages = asyncHandler(async (req, res) => {
  const messages = await Message.find({ chat: req.params.chatId })
    .populate("sender", "name username avatar")
    .populate("chat");
  res.json(messages);
});

/**
 * Handles updating message statuses (e.g., to 'delivered' or 'read').
 * This function is designed to be called from your main socket.io connection handler.
 * @param {object} io - The Socket.IO server instance.
 * @param {object} socket - The specific user's socket connection.
 */
export const handleMessageStatusUpdate = (io, socket) => {
  socket.on('update_message_status', async ({ chatId, status }) => {
    if (!chatId || !status) return;

    try {
      // Update all messages in the chat that were sent by OTHERS and are not yet 'read'
      await Message.updateMany(
        {
          chat: chatId,
          sender: { $ne: socket.user._id }, // Don't update status of your own messages
          status: { $ne: 'read' } // Avoid redundant updates
        },
        { $set: { status: status } }
      );

      // Find the chat to notify the other user(s)
      const chat = await Chat.findById(chatId).populate('users');
      if (!chat) return;

      // Emit the update to all other users in the chat
      chat.users.forEach(user => {
        if (user._id.toString() !== socket.user._id.toString()) {
          io.to(user._id.toString()).emit('message_status_updated', { chatId, status });
        }
      });
    } catch (error) {
      console.error('Error updating message status:', error);
    }
  });
};

// @desc    Delete a message
// @route   DELETE /api/messages/:id
// @access  Private
export const deleteMessage = asyncHandler(async (req, res) => {
  const messageId = req.params.id;

  const message = await Message.findById(messageId);

  if (!message) {
    res.status(404);
    throw new Error('Message not found');
  }

  // Authorization: Only the sender can delete the message
  // Or an admin, which you can add later: || req.user.role === 'admin'
  if (message.sender.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('User not authorized to delete this message');
  }

  await message.deleteOne();

  // Emit a socket event to inform other clients to remove the message
  const io = req.app.get('io');
  io.to(message.chat.toString()).emit('message deleted', { messageId });

  res.status(200).json({ message: 'Message deleted successfully' });
});

// @desc    Forward a message
// @route   POST /api/messages/forward
// @access  Private
export const forwardMessage = asyncHandler(async (req, res) => {
  const { messageId, chatIds } = req.body;
  const io = req.app.get('io');

  if (!messageId || !chatIds || !Array.isArray(chatIds) || chatIds.length === 0) {
    res.status(400);
    throw new Error('Message ID and at least one Chat ID are required.');
  }

  const originalMessage = await Message.findById(messageId).lean();

  if (!originalMessage) {
    res.status(404);
    throw new Error('Original message not found');
  }

  // Create a new message for each target chat
  const forwardPromises = chatIds.map(async (chatId) => {
    const newMessageData = {
      sender: req.user._id,
      content: originalMessage.content,
      chat: chatId,
      fileUrl: originalMessage.fileUrl,
      fileType: originalMessage.fileType,
      isForwarded: true,
    };
    const message = await Message.create(newMessageData);
    const populatedMessage = await message.populate('sender', 'name username avatar');
    io.to(chatId).emit('message received', populatedMessage);
  });

  await Promise.all(forwardPromises);

  res.status(200).json({ message: 'Message forwarded successfully' });
});

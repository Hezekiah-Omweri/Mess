import mongoose from 'mongoose';

const chatSchema = new mongoose.Schema({
    chatName: { type: String, trim: true },
    isCommunityGroup: { type: Boolean, default: false }, // Flag for community group chats
    isGroupChat: { type: Boolean, default: false },
    users: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    latestMessage: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Message'
    },
    groupAdmin: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    communityGroup: { // Link to the CommunityGroup model
        type: mongoose.Schema.Types.ObjectId,
        ref: 'CommunityGroup',
        unique: true,
        sparse: true // Allows null values for non-community chats
    },
}, { timestamps: true });

const Chat = mongoose.model('Chat', chatSchema);

export default Chat;
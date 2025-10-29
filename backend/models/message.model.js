import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    content: {
        type: String,
        trim: true
    },
    fileUrl: {
        type: String,
    },
    fileType: {
        type: String,
    },
    mimeType: { // Add this new field
        type: String,
    },
    status: {
        type: String,
        enum: ['sending', 'sent', 'delivered', 'read'],
        default: 'sending',
    },
    chat: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Chat'
    }
}, { timestamps: true });

const Message = mongoose.model('Message', messageSchema);

export default Message;
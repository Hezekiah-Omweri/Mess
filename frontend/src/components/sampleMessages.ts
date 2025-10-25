import { Message } from '../types';

export const sampleMessages: Omit<Message, 'chat'>[] = [
  {
    _id: 'msg-1',
    content: 'Hey! How are you doing today?',
    sender: { _id: 'user-1', name: 'Alice Johnson', avatar: 'https://i.pravatar.cc/150?u=user-1' },
    createdAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
    status: 'read',
  },
  {
    _id: 'msg-2',
    content: "Hi Alice! I'm doing great, thanks for asking. How about you?",
    sender: { _id: 'current_user', name: 'Current User', avatar: 'https://i.pravatar.cc/150?u=current_user' },
    createdAt: new Date(Date.now() - 3300000).toISOString(), // 55 minutes ago
    status: 'read',
  },
  {
    _id: 'msg-3',
    content: "I'm good too! Just working on some exciting projects. Have you seen the new features?",
    sender: { _id: 'user-1', name: 'Alice Johnson', avatar: 'https://i.pravatar.cc/150?u=user-1' },
    createdAt: new Date(Date.now() - 3000000).toISOString(), // 50 minutes ago
    status: 'read',
  },
  {
    _id: 'msg-4',
    content: 'Yes! The real-time messaging is amazing. The message bubbles look great with the ticks showing delivery status.',
    sender: { _id: 'current_user', name: 'Current User', avatar: 'https://i.pravatar.cc/150?u=current_user' },
    createdAt: new Date(Date.now() - 2700000).toISOString(), // 45 minutes ago
    status: 'delivered',
  },
  {
    _id: 'msg-5',
    content: 'Check out this cool picture!',
    sender: { _id: 'user-1', name: 'Alice Johnson', avatar: 'https://i.pravatar.cc/150?u=user-1' },
    mediaUrl: 'https://picsum.photos/seed/picsum/400/300', // Added a sample image URL
    createdAt: new Date(Date.now() - 2400000).toISOString(), // 40 minutes ago
    status: 'delivered',
  },
  {
    _id: 'msg-6',
    content: 'Just sent you a longer message to test how the bubbles handle more content and word wrapping properly.',
    sender: { _id: 'current_user', name: 'Current User', avatar: 'https://i.pravatar.cc/150?u=current_user' },
    createdAt: new Date(Date.now() - 1800000).toISOString(), // 30 minutes ago
    status: 'sent',
  },
  {
    _id: 'msg-7',
    content: 'Perfect! The bubbles adapt well to different message lengths and maintain proper spacing and alignment.',
    sender: { _id: 'user-1', name: 'Alice Johnson', avatar: 'https://i.pravatar.cc/150?u=user-1' },
    createdAt: new Date(Date.now() - 1200000).toISOString(), // 20 minutes ago
    status: 'sent',
  },
];
import { User, Chat, Message } from '../types';

// Let's define a base current user for consistency in our mock data.
// In the real app, this will be replaced by the logged-in user's data.
export const mockCurrentUser: User = {
  _id: 'current_user',
  name: 'You',
  email: 'dev@semachat.com',
  role: 'creator',
  avatar: 'https://i.pravatar.cc/150?u=current_user',
  balance: 1000,
  createdAt: new Date().toISOString(),
};

export const mockUsers: User[] = [
  { _id: 'user_1', name: 'Alice Johnson', username: 'alicej', email: 'alice@example.com', role: 'user', avatar: 'https://i.pravatar.cc/150?u=alice', balance: 0, createdAt: new Date().toISOString(), status: 'online', lastActive: new Date().toISOString() },
  { _id: 'user_2', name: 'Bob Williams', username: 'bobw', email: 'bob@example.com', role: 'user', avatar: 'https://i.pravatar.cc/150?u=bob', balance: 0, createdAt: new Date().toISOString(), status: 'offline', lastActive: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString() }, // 2 hours ago
  { _id: 'user_3', name: 'Charlie Brown', username: 'charlieb', email: 'charlie@example.com', role: 'creator', avatar: 'https://i.pravatar.cc/150?u=charlie', balance: 0, createdAt: new Date().toISOString(), status: 'away', lastActive: new Date(Date.now() - 1000 * 60 * 7).toISOString() }, // 7 minutes ago
  { _id: 'user_4', name: 'Diana Prince', username: 'dianap', email: 'diana@example.com', role: 'user', avatar: 'https://i.pravatar.cc/150?u=diana', balance: 0, createdAt: new Date().toISOString(), status: 'online', lastActive: new Date().toISOString() },
  { _id: 'user_5', name: 'Ethan Hunt', username: 'ethanh', email: 'ethan@example.com', role: 'creator', avatar: 'https://i.pravatar.cc/150?u=ethan', balance: 0, createdAt: new Date().toISOString(), status: 'offline', lastActive: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString() }, // 3 days ago
];

const generateMockMessages = (chatId: string, user1: User, user2: User): Message[] => {
  return [
    {
      _id: `${chatId}_msg1`,
      sender: user2,
      content: `Hey! How are you doing?`,
      chat: { _id: chatId, users: [user1, user2], isGroupChat: false, chatName: '' },
      createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
      status: 'read',
    },
    {
      _id: `${chatId}_msg2`,
      sender: user1,
      content: `I'm doing great, thanks for asking, ${user2.name.split(' ')[0]}! Just working on this cool new app. How about you?`,
      chat: { _id: chatId, users: [user1, user2], isGroupChat: false, chatName: '' },
      createdAt: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
      status: 'read',
    },
    {
      _id: `${chatId}_msg3`,
      sender: user2,
      content: `That sounds awesome! I'm just chilling. Did you see that new moment from Charlie? It was hilarious.`,
      chat: { _id: chatId, users: [user1, user2], isGroupChat: false, chatName: '' },
      createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
      status: 'delivered',
    },
  ];
};

const generateMockChats = (currentUser: User): Chat[] => {
  return mockUsers.map((mockUser, index) => {
    const now = Date.now();
    const chatId = `chat_${index + 1}`;
    
    // Create more varied timestamps for the latest message
    let latestMessageTime;
    switch (index) {
      case 0: // A few minutes ago
        latestMessageTime = new Date(now - 1000 * 60 * 5);
        break;
      case 1: // A few hours ago
        latestMessageTime = new Date(now - 1000 * 60 * 60 * 3);
        break;
      case 2: // Yesterday
        latestMessageTime = new Date(now - 1000 * 60 * 60 * 25);
        break;
      case 3: // A few days ago (this week)
        latestMessageTime = new Date(now - 1000 * 60 * 60 * 24 * 3);
        break;
      default: // More than a week ago
        latestMessageTime = new Date(now - 1000 * 60 * 60 * 24 * 8);
        break;
    }

    // --- Add mock unread counts for demonstration ---
    let unreadCount = 0;
    switch (index) {
      case 0: // Alice
        unreadCount = 2;
        break;
      case 2: // Charlie
        unreadCount = 5;
        break;
      case 4: // Ethan
        unreadCount = 1;
        break;
    }

    return {
      _id: chatId,
      isGroupChat: false,
      users: [currentUser, mockUser],
      chatName: mockUser.name,
      unreadCount: unreadCount,
      latestMessage: { ...generateMockMessages(chatId, currentUser, mockUser)[2], createdAt: latestMessageTime.toISOString() },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * (index + 1)).toISOString(),
      updatedAt: new Date().toISOString(),
    };
  });
};

const mockMessages: Record<string, Message[]> = generateMockChats(mockCurrentUser).reduce((acc, chat) => {
    const otherUser = chat.users.find(u => u._id !== mockCurrentUser._id);
    if (otherUser) {
      acc[chat._id] = generateMockMessages(chat._id, mockCurrentUser, otherUser);
    }
    return acc;
  }, {} as Record<string, Message[]>);


// --- Mock API Functions ---

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

/**
 * Simulates fetching all chats for the current user.
 */
export const fetchMockChats = async (currentUser: User) => {
  console.log("DEV: Using fetchMockChats()");
  await delay(500); // Simulate network latency
  return generateMockChats(currentUser);
};

/**
 * Simulates fetching messages for a specific chat.
 * @param chatId The ID of the chat to fetch messages for.
 */
export const fetchMockMessagesForChat = async (chatId: string) => {
  console.log(`DEV: Using fetchMockMessagesForChat() for chatId: ${chatId}`);
  await delay(300);
  const messages = mockMessages[chatId] || [];
  return messages;
};
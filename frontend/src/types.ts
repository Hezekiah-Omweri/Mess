export interface User {
  _id: string;
  name: string;
  username?: string;
  email: string;
  phone?: string;
  role: 'user' | 'creator' | 'admin';
  avatar?: string;
  coverPhoto?: string;
  bio?: string;
  verified?: boolean;
  balance: number;
  moments?: Moment[];
  stats?: { followers: number; following: number; likes: number; };
  following?: string[];
  isSuspended?: boolean;
  isBanned?: boolean;
  createdAt: string;
  lastActive?: string; // Add lastActive timestamp
  status?: 'online' | 'offline' | 'away'; // Presence status
}

export interface Message {
  _id: string;
  sender: User;
  content: string;
  chat: Chat;
  createdAt: string;
  status?: 'sending' | 'sent' | 'delivered' | 'read';
  // other message properties
}

export interface Chat {
  _id: string;
  chatName: string;
  isGroupChat: boolean;
  users: User[];
  latestMessage?: Message;
  groupAdmin?: User;
  unreadCount?: number;
  chatAvatar?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Moment {
  _id: string;
  creator: User;
  caption: string;
  media: {
    type: 'image' | 'video' | 'live' | 'youtube';
    url: string;
    thumbnailUrl?: string;
  };
  stats?: {
    likes: number;
    comments: number;
    shares: number;
    views?: number;
    gifts?: number;
  };
  products?: Product[];
  likes: string[];
  comments: Comment[];
  createdAt: string;
  updatedAt: string;
  originalAudio?: string;
  pinnedCommentId?: string; // Add this line
}

export interface Comment {
  _id: string;
  momentId: string;
  commenter: User;
  content: string;
  parent?: string | { _id: string; commenter: User; content: string; };
  replies?: Comment[]; // Make replies optional as it's built client-side
  likes: string[];
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Contribution {
  _id: string;
  contributor: User;
  group: string; // Assuming group ID for simplicity, can be populated Group object
  amount: number;
  createdAt: string;
}

export interface Group {
  _id: string;
  chatName: string; // Reusing chatName for group name
  description?: string;
  users: User[];
  groupAdmin: User;
  contributions: number; // Total contributions count
  totalBalance: number; // Total money in the group
  createdAt: string;
  updatedAt: string;
}

export interface WithdrawalRequest {
  _id: string;
  user: User;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  type: 'group' | 'gift';
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  _id?: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category?: string;
  stock?: number;
  creator?: User;
}

export interface TwoFactorCredentials {
  userId: string;
  token: string;
}

export interface LoginCredentials {
  email: string;
  password?: string;
}

export interface SignupData extends LoginCredentials {
  name: string;
}
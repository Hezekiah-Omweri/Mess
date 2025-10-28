import axios from 'axios';
import { User } from '../types'; // Standardize User import
import { Chat, Message, Moment, Contribution, Group, WithdrawalRequest, SignupData, LoginCredentials, TwoFactorCredentials } from '../types';

export const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Add a request interceptor to include the token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const searchUsers = async (query: string): Promise<User[]> => {
  const { data } = await api.get(`/users/search?q=${query}`);
  return data;
};

export const updateUserRole = async (payload: { userId: string; role: string }) => {
  const { data } = await api.put(`/users/${payload.userId}/role`, { role: payload.role });
  return data;
};

export const suspendUser = async (payload: { userId: string; reason?: string; duration?: number }) => {
  const { data } = await api.put(`/admin/users/${payload.userId}/suspend`, {
    reason: payload.reason,
    duration: payload.duration,
  });
  return data;
};

export const banUser = async (payload: { userId: string; reason?: string }) => {
  const { data } = await api.put(`/admin/users/${payload.userId}/ban`, { reason: payload.reason });
  return data;
};

export const deleteUser = async (userId: string) => {
  const { data } = await api.delete(`/admin/users/${userId}`);
  return data;
};

export const suspendUserWithdrawals = async (payload: { userId: string; reason?: string; duration?: number }) => {
  const { data } = await api.put(`/admin/users/${payload.userId}/suspend-withdrawals`, {
    reason: payload.reason,
    duration: payload.duration,
  });
  return data;
};

export const unsuspendUserWithdrawals = async (userId: string) => {
  const { data } = await api.put(`/admin/users/${userId}/unsuspend-withdrawals`);
  return data;
};

export const sendBroadcastMessage = async (payload: { message: string; audience: string }) => {
  // This endpoint doesn't exist yet, so this is a placeholder.
  // You would need to create a route and controller for this on the backend.
  console.log('Broadcasting message:', payload);
  // const { data } = await api.post('/admin/broadcast', payload);
  // return data;
  return new Promise(resolve => setTimeout(() => resolve({ success: true }), 500));
};

export const getReports = async () => {
  const { data } = await api.get('/admin/reports');
  return data;
};

export const resolveReport = async (reportId: string) => {
  const { data } = await api.put(`/admin/reports/${reportId}/resolve`);
  return data;
};

// You might have other api functions here, I've added the ones
// relevant to the AdminDashboard based on the code.

// Example of another potential API function
export const getDashboardStats = async () => {
  // const { data } = await api.get('/admin/stats');
  // return data;
  return new Promise(resolve => setTimeout(() => resolve({
    totalRevenue: 12500,
    pendingWithdrawals: 3400,
    // totalUsers and activeUsers are calculated on the frontend for now
  }), 500));
};

export const getUsers = async (): Promise<User[]> => {
    const { data } = await api.get('/users');
    return data;
};

export const getMe = async (config?: { signal: AbortSignal }): Promise<User> => {
  const { data } = await api.get('/auth/me', config);
  return data;
};

export const getMyProfile = async (): Promise<User> => {
    const { data } = await api.get('/users/my-profile');
    return data;
};

export const updateUserProfile = async (profileData: Partial<User>): Promise<User> => {
    const { data } = await api.put('/users/profile', profileData);
    return data;
};

export const updateAvatar = async (formData: FormData): Promise<{ avatar: string }> => {
    const { data } = await api.put('/users/avatar', formData);
    return data;
};

export const fetchChats = async (): Promise<Chat[]> => {
  const { data } = await api.get('/chats');
  return data;
};

export const loginUser = async (credentials: LoginCredentials) => {
  try {
    const response = await api.post('/auth/login', credentials);
    console.log('loginUser API response:', response.data);
    return response.data;
  } catch (error) {
    console.error('loginUser API error:', error);
    throw error; // Re-throw the error so useAuthForm can catch it
  }
};

export const verify2FA = async (twoFactorData: TwoFactorCredentials) => {
  const { data } = await api.post('/auth/verify-2fa', twoFactorData);
  return data;
};

export const signupUser = async (signupData: SignupData) => {
  const { data } = await api.post('/auth/register', signupData);
  return data;
};

export const checkUsernameAvailability = async (username: string) => {
  const { data } = await api.get(`/users/check-username/${username}`);
  return data;
};

export const getOrCreateChat = async (payload: { userId: string }) => {
  const { data } = await api.post('/chats', payload);
  // The actual chat data is nested under a `data` property in the response
  // for this specific endpoint, so we return it.
  return data;
};

export const fetchCreatorProfile = async (username: string): Promise<User> => {
  const { data } = await api.get(`/users/profile/${username.startsWith('@') ? username.substring(1) : username}`);
  return data;
};

export const followUser = async (userId: string) => {
  // The API returns a message, but the hook expects the followed user's ID.
  // We pass it through for the onSuccess handler in ProfilePage.
  await api.put(`/users/${userId}/follow`);
  return userId;
};

export const unfollowUser = async (userId: string) => {
  // The API returns a message, but the hook expects the unfollowed user's ID.
  // We pass it through for the onSuccess handler.
  await api.put(`/users/${userId}/unfollow`);
  return userId;
};

export const createGroupChat = async (payload: {
  name: string;
  description?: string;
  users: string[];
  phoneNumber?: string; // Add optional phoneNumber
  isCommunity?: boolean; // Add optional isCommunity flag
}): Promise<Chat> => {
  const { data } = await api.post('/chats/group', payload);
  return data;
};

export const createCommunityGroup = async (payload: { name: string; description?: string; phoneNumber: string; users: string[] }): Promise<Chat> => {
  const { data } = await api.post('/chats/community', payload);
  return data;
};

export const getGroupDetails = async (groupId: string): Promise<{ data: Group }> => {
  const { data } = await api.get(`/chats/group/${groupId}/details`);
  return data;
};

export const getGroupContributions = async (groupId: string): Promise<{ data: Contribution[] }> => {
  const { data } = await api.get(`/chats/group/${groupId}/contributions`);
  return data;
};

export const downloadContributionsCSV = async (groupId: string): Promise<Blob> => {
  const response = await api.get(`/chats/group/${groupId}/contributions/download`, {
    responseType: 'blob',
  });
  return response.data;
};

// This is likely defined in your types file, but I'm adding it here to satisfy the compiler
// based on GroupContributionsList.tsx
export interface WithdrawalData {
  amount: number;
  reason: string;
}

export const requestWithdrawal = async (payload: { amount: number; groupId: string }): Promise<any> => {
  const { data } = await api.post('/withdrawals', { ...payload, type: 'group' });
  return data;
};

export const requestCreatorWithdrawal = async (payload: { amount: number }): Promise<any> => {
  const { data } = await api.post('/withdrawals', { ...payload, type: 'gift' });
  return data;
};

export const getCreatorTotalGifts = async (userId: string): Promise<{ data: { totalGifts: number } }> => {
  // This endpoint doesn't exist, so I'm creating a mock response.
  // You would need to create a GET /api/users/:id/gifts/total endpoint.
  return new Promise(resolve => setTimeout(() => resolve({ data: { totalGifts: 1250 } }), 500));
};

export const getCreatorGiftsReceived = async (userId: string): Promise<{ data: any[] }> => {
  // This endpoint doesn't exist, so I'm creating a mock response.
  // You would need to create a GET /api/users/:id/gifts endpoint.
  return new Promise(resolve => setTimeout(() => resolve({ data: [] }), 500));
};

export const getMyWithdrawalRequests = async (): Promise<{ data: WithdrawalRequest[] }> => {
  const { data } = await api.get<{ data: WithdrawalRequest[] }>('/withdrawals/my-requests');
  return data;
};

export const getCreatorEarningsAnalytics = async (): Promise<{ data: { earningsData: any[] } }> => {
  const { data } = await api.get('/users/creator/earnings-analytics');
  return { data }; // The hook expects data to be nested
};

export const getCreatorCommunityTotals = async (userId: string): Promise<{ data: any[] }> => {
  // This endpoint doesn't exist, so I'm creating a mock response.
  return new Promise(resolve => setTimeout(() => resolve({ data: [] }), 500));
};

/**
 * Step 1: Upload the file to the server and get its URL.
 */
export const uploadFile = async (file: File): Promise<{ fileUrl: string; fileType: string; mimeType: string }> => {
  const formData = new FormData();
  formData.append('file', file);

  const { data } = await api.post('/files/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return data;
};

/**
 * Step 2: Send the message with the file URL obtained from uploadFile.
 * This function is now simplified and reuses the existing sendMessage endpoint.
 */
export const sendMessage = async (payload: { content: string; chatId: string; fileUrl?: string; fileType?: string; mimeType?: string; fileSize?: number; duration?: number; replyTo?: string }): Promise<Message> => {
  // This now calls the same endpoint as a regular text message.
  const { data } = await api.post('/messages', payload);
  return data;
};

export const fetchMessages = async (chatId: string): Promise<Message[]> => {
  const { data } = await api.get(`/messages/${chatId}`);
  return data;
};

export const getMomentById = async (momentId: string): Promise<Moment> => {
  const { data } = await api.get(`/moments/${momentId}`);
  return data;
};

export const initiateMpesaPayment = async (payload: { groupId: string; phoneNumber: string; amount: number; }) => {
  const { groupId, ...rest } = payload;
  const { data } = await api.post(`/groups/${groupId}/contribute`, rest);
  return data;
};

export const initiateSTKPush = async (payload: { phoneNumber: string; amount: number; receiver?: string; }) => {
  // This seems to be for buying airtime. The backend doesn't have a dedicated route for this yet.
  // We'll use a placeholder that simulates the M-Pesa STK push process.
  console.log('Initiating STK push for airtime:', payload);
  return new Promise(resolve => setTimeout(() => {
    console.log(`STK push sent to ${payload.phoneNumber}`);
    resolve({ success: true, message: 'STK Push initiated for airtime purchase.' });
  }, 1500));
};

export const getMoments = async (page: number, limit: number, filter?: string, search?: string, creatorId?: string) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (filter) params.append('filter', filter);
  if (search) params.append('search', search);
  if (creatorId) params.append('creatorId', creatorId);

  const { data } = await api.get(`/moments?${params.toString()}`);
  return data;
};

export const createMoment = async (formData: FormData) => {
  // Return the entire response object so useApiRequest can handle it consistently
  return await api.post('/moments', formData);
};

export const likeMoment = async (momentId: string): Promise<{ likes: string[] }> => {
  const { data } = await api.put(`/moments/${momentId}/like`);
  return data;
};

export const unlikeMoment = async (momentId: string): Promise<{ likes: string[] }> => {
  const { data } = await api.put(`/moments/${momentId}/unlike`);
  return data;
};

export const addProductToMoment = async (formData: FormData): Promise<any> => {
  const momentId = formData.get('momentId');
  if (!momentId) {
    throw new Error('momentId is required in formData');
  }
  formData.delete('momentId'); // Remove it from the body as it's part of the URL
  const { data } = await api.post(`/moments/${momentId}/product`, formData);
  return data;
};

export const addToCart = async (payload: { productId: string, quantity: number }): Promise<any> => {
  const { data } = await api.post('/products/cart', payload);
  return data;
};

export const toggleFavorite = async (productId: string): Promise<any> => {
  const { data } = await api.put(`/products/${productId}/favorite`);
  return data;
};

export const reportMoment = async (payload: { momentId: string; reason: string }): Promise<any> => {
  const { momentId, reason } = payload;
  const { data } = await api.post(`/moments/${momentId}/report`, { reason });
  return data;
};

export const addCommentToMoment = async (payload: { momentId: string; text: string; parentId?: string }): Promise<any> => {
  const { momentId, text, parentId } = payload;
  const { data } = await api.post(`/moments/${momentId}/comments`, { text, parentId });
  return data;
};

export const fetchCommentsForMoment = async (momentId: string): Promise<any[]> => {
  const { data } = await api.get(`/moments/${momentId}/comments`);
  return data;
};

export const likeComment = async (payload: { momentId: string; commentId: string }): Promise<any> => {
  const { momentId, commentId } = payload;
  const { data } = await api.put(`/moments/${momentId}/comments/${commentId}/like`);
  return data;
};

export const unlikeComment = async (payload: { momentId: string; commentId: string }): Promise<any> => {
  const { momentId, commentId } = payload;
  const { data } = await api.put(`/moments/${momentId}/comments/${commentId}/unlike`);
  return data;
};

export const pinComment = async (payload: { momentId: string; commentId: string }): Promise<any> => {
  const { momentId, commentId } = payload;
  const { data } = await api.put(`/moments/${momentId}/comments/${commentId}/pin`);
  return data;
};

export const unpinComment = async (payload: { momentId: string; commentId: string }): Promise<any> => {
  const { momentId, commentId } = payload;
  const { data } = await api.put(`/moments/${momentId}/comments/${commentId}/unpin`);
  return data;
};

export const deleteComment = async (payload: { momentId: string; commentId: string }): Promise<any> => {
  const { momentId, commentId } = payload;
  const { data } = await api.delete(`/moments/${momentId}/comments/${commentId}`);
  return data;
};

export const updateComment = async (payload: { momentId: string; commentId: string; text: string }): Promise<any> => {
  const { momentId, commentId, text } = payload;
  const { data } = await api.put(`/moments/${momentId}/comments/${commentId}`, { text });
  return data;
};

export const forgotPassword = async (payload: { email: string }): Promise<any> => {
  const { data } = await api.post('/auth/forgot-password', payload);
  return data;
};

export const resetPassword = async (payload: { token: string; password: string }): Promise<any> => {
  const { token, password } = payload;
  const { data } = await api.post(`/auth/reset-password/${token}`, { password });
  return data;
};

export const markChatAsRead = async (chatId: string): Promise<any> => {
  const { data } = await api.put(`/chats/${chatId}/read`);
  return data;
};
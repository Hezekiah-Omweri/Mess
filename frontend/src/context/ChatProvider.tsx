import React, { createContext, useContext, ReactNode, useState, useEffect, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { Chat, User, Message } from "../types";
import { fetchChats as apiFetchChats, markChatAsRead } from "../services/api";
import { useAuth } from "../hooks/useAuth"; // Removed Moment and sampleMoments imports for cleaning moments page
 
interface ChatContextType {
  selectedChat: Chat | null;
  setSelectedChat: (chat: Chat | null) => void;
  chats: Chat[];
  setChats: React.Dispatch<React.SetStateAction<Chat[]>>;
  fetchAgain: boolean;
  setFetchAgain: React.Dispatch<React.SetStateAction<boolean>>;
  socket: Socket | null;
  fetchChats: () => Promise<void>;
  updateMessageStatus: (chatId: string, status: 'delivered' | 'read') => void;
  openMomentsMessenger: () => void; // Add this line
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

const ChatProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth(); // Get user from AuthContext
  const [selectedChat, setSelectedChatState] = useState<Chat | null>(null);
  const [chats, setChats] = useState<Chat[]>([]);
  const [fetchAgain, setFetchAgain] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isMomentsMessengerOpen, setIsMomentsMessengerOpen] = useState(false);

  const fetchChats = useCallback(async () => {
    try {
      const userChats = await apiFetchChats();
      setChats(userChats);
    } catch (error) {
      console.error("Failed to fetch chats in ChatProvider", error);
      setChats([]); // Ensure chats is an array even on error
    }
  }, []);

  // const [moments, setMoments] = useState<Moment[]>(sampleMoments);
  // The user state is now managed by AuthContext.tsx

  useEffect(() => {
    const ENDPOINT = (import.meta as any).env.VITE_BACKEND_URL || "http://localhost:5000";
    const newSocket = io(ENDPOINT);
    setSocket(newSocket);

    // Setup user on the socket once authenticated
    if (user) {
      newSocket.emit('setup', user);
      newSocket.on('connected', () => console.log('Socket connected!'));
      newSocket.on('get-online-users', (users: string[]) => {
        setOnlineUsers(users);
      });

      // --- Real-time Feature: Listen for user status updates ---
      newSocket.on('user-status-updated', ({ userId, status, lastActive }) => {
        setChats(prevChats =>
          prevChats.map(chat => ({
            ...chat,
            users: chat.users.map(u =>
              u._id === userId ? { ...u, status, lastActive } : u
            ),
          }))
        );
      });

      // --- Real-time Feature: Listen for new messages to update unread count ---
      newSocket.on('message received', (newMessage: Message) => {
        setChats(prevChats => {
          const isChatVisible = selectedChat?._id === newMessage.chat._id;
          let chatExists = false;
          const updatedChats = prevChats.map(chat => {
            if (chat._id === newMessage.chat._id) {
              chatExists = true;
              return { ...chat, latestMessage: newMessage, unreadCount: isChatVisible ? 0 : (chat.unreadCount || 0) + 1 };
            }
            return chat;
          });
          if (!chatExists) {
            return [{ ...newMessage.chat, latestMessage: newMessage, unreadCount: 1 }, ...prevChats];
          }
          return updatedChats.sort((a, b) => new Date(b.latestMessage?.createdAt || 0).getTime() - new Date(a.latestMessage?.createdAt || 0).getTime());
        });
        // Additional logic for notifications can be added here if needed
      });

      // Listen for message status updates from the server
      newSocket.on('message_status_updated', ({ chatId, status }) => {
        setChats(prevChats =>
          prevChats.map(chat =>
            chat._id === chatId ? { ...chat, latestMessage: { ...chat.latestMessage!, status } } : chat
          )
        );
        setFetchAgain(prev => !prev); // Trigger re-fetch in ChatBox
      });
    }

    // Cleanup function to close the socket when the user logs out or the component unmounts.
    return () => {
      newSocket.close();
    };
  }, [user]);

  // Effect for managing user presence (online, away)
  useEffect(() => {
    if (!socket || !user) return;

    let activityTimer: ReturnType<typeof setTimeout>;
    const INACTIVITY_TIMEOUT = 6 * 60 * 1000; // 6 minutes

    const resetTimer = () => {
      clearTimeout(activityTimer);
      // If user was away, set them back to online
      if (user.status !== 'online') {
        socket.emit('user-status-change', { status: 'online' });
      }
      activityTimer = setTimeout(() => {
        // User is now idle
        socket.emit('user-status-change', { status: 'away' });
      }, INACTIVITY_TIMEOUT);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        clearTimeout(activityTimer);
        socket.emit('user-status-change', { status: 'away' });
      } else {
        resetTimer();
      }
    };

    const activityEvents = ['mousemove', 'keydown', 'scroll', 'click'];
    activityEvents.forEach(event => window.addEventListener(event, resetTimer));
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Initial timer reset
    resetTimer();

    return () => {
      clearTimeout(activityTimer);
      activityEvents.forEach(event => window.removeEventListener(event, resetTimer));
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [socket, user]);

  // Update user statuses in chats when onlineUsers list changes
  useEffect(() => {
    setChats(prevChats =>
      prevChats.map(chat => ({
        ...chat,
        users: chat.users.map(u => ({
          ...u,
          // If user is in onlineUsers list, they are 'online', otherwise 'offline'.
          // This is a simulation; a real app might have 'away' status too.
          status: onlineUsers.includes(u._id) ? 'online' : 'offline',
        })),
      }))
    );
  }, [onlineUsers, setChats]);

  // --- Real-time Feature: Wrap setSelectedChat to reset unread count ---
  const setSelectedChat = useCallback((chat: Chat | null) => {
    setSelectedChatState(chat);
    if (chat?._id && (chat.unreadCount || 0) > 0) {
      // Optimistically update the UI
      setChats(prev => prev.map(c => c._id === chat._id ? { ...c, unreadCount: 0 } : c));
      // Inform the backend
      markChatAsRead(chat._id).catch(err => {
        console.error("Failed to mark chat as read on server", err);
        // Optionally revert optimistic update on error
      });
      if (socket) {
        socket.emit('mark-chat-as-read', { chatId: chat._id });
      }
    }
  }, [socket, setChats]);

  const updateMessageStatus = useCallback((chatId: string, status: 'delivered' | 'read') => {
    if (socket) {
      socket.emit('update_message_status', { chatId, status });
    }
  }, [socket]);


  const openMomentsMessenger = useCallback(() => setIsMomentsMessengerOpen(true), []);
  const closeMomentsMessenger = useCallback(() => setIsMomentsMessengerOpen(false), []);

  const value = {
    selectedChat,
    setSelectedChat,
    chats,
    setChats,
    fetchAgain,
    setFetchAgain,
    socket,
    fetchChats,
    updateMessageStatus,
    isMomentsMessengerOpen,
    openMomentsMessenger,
    closeMomentsMessenger,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export const useChatState = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error("useChatState must be used within a ChatProvider");
  }
  return context;
};

export default ChatProvider;

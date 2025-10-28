import { useState, useEffect, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { Chat, Message, User } from '../types';
import { fetchChats as apiFetchChats, markChatAsRead } from '../services/api';

export const useChatManager = (user: User | null) => {
  const [selectedChat, setSelectedChatState] = useState<Chat | null>(null);
  const [chats, setChats] = useState<Chat[]>([]);
  const [fetchAgain, setFetchAgain] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isMomentsMessengerOpen, setIsMomentsMessengerOpen] = useState(false);

  const fetchChats = useCallback(async () => {
    if (!user) return;
    try {
      const userChats = await apiFetchChats();
      setChats(userChats);
    } catch (error) {
      console.error("Failed to fetch chats in useChatManager", error);
      setChats([]);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchChats();
    }
  }, [user, fetchChats]);

  useEffect(() => {
    if (!user) return;

    const ENDPOINT = (import.meta as any).env.VITE_BACKEND_URL || "http://localhost:5000";
    const newSocket = io(ENDPOINT);
    setSocket(newSocket);

    newSocket.emit("setup", user);
    newSocket.on("connected", () => console.log("Socket connected!"));
    newSocket.on("get-online-users", (users: string[]) => setOnlineUsers(users));

    return () => {
      newSocket.close();
    };
  }, [user]);

  useEffect(() => {
    if (!socket) return;

    const userStatusHandler = ({ userId, status, lastActive }) => {
      setChats(prevChats =>
        prevChats.map(chat => ({
          ...chat,
          users: chat.users.map(u => (u._id === userId ? { ...u, status, lastActive } : u)),
        }))
      );
    };

    const messageReceivedHandler = (newMessage: Message) => {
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
    };

    const messageStatusHandler = ({ chatId, status }) => {
      setChats(prevChats =>
        prevChats.map(chat =>
          chat._id === chatId ? { ...chat, latestMessage: { ...chat.latestMessage!, status } } : chat
        )
      );
      setFetchAgain(prev => !prev);
    };

    socket.on('user-status-updated', userStatusHandler);
    socket.on('message received', messageReceivedHandler);
    socket.on('message_status_updated', messageStatusHandler);

    return () => {
      socket.off('user-status-updated', userStatusHandler);
      socket.off('message received', messageReceivedHandler);
      socket.off('message_status_updated', messageStatusHandler);
    };
  }, [socket, selectedChat?._id]);

  const setSelectedChat = useCallback((chat: Chat | null) => {
    setSelectedChatState(chat);
    if (chat?._id && (chat.unreadCount || 0) > 0) {
      setChats(prev => prev.map(c => (c._id === chat._id ? { ...c, unreadCount: 0 } : c)));
      markChatAsRead(chat._id).catch(err => console.error("Failed to mark chat as read on server", err));
      if (socket) {
        socket.emit('mark-chat-as-read', { chatId: chat._id });
      }
    }
  }, [socket]);

  const updateMessageStatus = useCallback((chatId: string, status: 'delivered' | 'read') => {
    if (socket) {
      socket.emit('update_message_status', { chatId, status });
    }
  }, [socket]);

  const openMomentsMessenger = useCallback(() => setIsMomentsMessengerOpen(true), []);
  const closeMomentsMessenger = useCallback(() => setIsMomentsMessengerOpen(false), []);

  return {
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
};
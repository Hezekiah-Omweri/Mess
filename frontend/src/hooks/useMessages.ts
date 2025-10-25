import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@chakra-ui/react';
import { useChatState } from '../context/ChatProvider';
import { Message, Chat } from '../types';
import { sendMessage as apiSendMessage, fetchMessages } from '../services/api';

export const useMessages = (chatId?: string) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const { socket, setFetchAgain, fetchAgain } = useChatState();
  const toast = useToast();

  const loadMessages = useCallback(async () => {
    if (!chatId) return;
    setLoading(true);
    try {
      const messagesData = await fetchMessages(chatId);
      setMessages(messagesData);
    } catch (error) {
      console.error('Failed to fetch messages.', error);
      toast({ title: 'Error fetching messages', status: 'error' });
    } finally {
      setLoading(false);
    }
  }, [chatId, toast]); // This was correct, but let's double-check the logic. The previous analysis was slightly off.

  useEffect(() => {
    loadMessages();
  }, [chatId, fetchAgain, loadMessages]);

  useEffect(() => {
    if (!socket) return;

    const messageReceivedHandler = (newMessage: Message) => {
      if (newMessage.chat._id === chatId) {
        setMessages((prev) => [...prev, newMessage]);
      }
    };

    socket.on('message received', messageReceivedHandler);
    return () => {
      socket.off('message received', messageReceivedHandler);
    };
  }, [socket, chatId]);

  useEffect(() => {
    if (!socket) return;

    const messageStatusUpdateHandler = ({ chatId: updatedChatId, status }: { chatId: string; status: Message['status'] }) => {
      if (updatedChatId === chatId) {
        setMessages((prevMessages) =>
          prevMessages.map((msg) =>
            msg.chat._id === updatedChatId && msg.status !== 'read'
              ? { ...msg, status: status }
              : msg
          )
        );
      }
    };

    socket.on('message_status_updated', messageStatusUpdateHandler);
    return () => {
      socket.off('message_status_updated', messageStatusUpdateHandler);
    };
  }, [socket, chatId]);

  const sendMessage = async (data: any, isFormData = false) => {
    setSending(true);
    try {
      const newMessage = await apiSendMessage(data);
      socket?.emit('new message', newMessage);
      setMessages((prev) => [...prev, newMessage]);
      setFetchAgain(prev => !prev); // Trigger a refetch in ChatList to update latestMessage
    } catch (error) {
      toast({ title: 'Error sending message', status: 'error' });
    } finally {
      setSending(false);
    }
  };

  return { messages, loading, sending, sendMessage };
};
import { useState, useEffect, useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Message } from '../types';
import { fetchMessages, sendMessage as apiSendMessage } from '../services/api'; // This line should already be correct
import { useChatState } from '../context/ChatProvider';
import { useAuth } from './useAuth';

export const useMessages = (chatId: string | undefined) => {
  const { user } = useAuth();
  const { socket } = useChatState();
  const queryClient = useQueryClient();

  const { data: messages = [], isLoading: loading, refetch } = useQuery<Message[]>({
    queryKey: ['messages', chatId],
    queryFn: () => fetchMessages(chatId!),
    enabled: !!chatId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const setMessages = (updater: React.SetStateAction<Message[]>) => {
    queryClient.setQueryData<Message[]>(['messages', chatId], (oldData) => {
      const currentData = oldData || [];
      if (typeof updater === 'function') {
        return updater(currentData);
      }
      return updater;
    });
  };

  type SendMessagePayload = Parameters<typeof apiSendMessage>[0];
  type OptimisticContext = { previousMessages: Message[], optimisticMessageId: string } | undefined;

  const { mutateAsync: sendMessage, isPending: sending } = useMutation<
    Message,
    Error,
    SendMessagePayload,
    OptimisticContext
  >({
    mutationFn: apiSendMessage,
    onMutate: async (newMessagePayload: SendMessagePayload) => {
      if (!chatId) return;

      await queryClient.cancelQueries({ queryKey: ['messages', chatId] });
      const previousMessages = queryClient.getQueryData<Message[]>(['messages', chatId]) || [];

      const optimisticMessage: Message = {
        _id: `temp-${Date.now()}`,
        sender: { _id: user!._id, name: user!.name, avatar: user!.avatar },
        chat: { _id: chatId, users: [], isGroupChat: false, chatName: '' }, // Simplified chat object
        createdAt: new Date().toISOString(),
        status: 'sending',
        ...newMessagePayload,
      };

      setMessages([...previousMessages, optimisticMessage]);

      return { previousMessages, optimisticMessageId: optimisticMessage._id };
    },
    onSuccess: (sentMessage, _variables, context) => {
      if (socket) {
        socket.emit('new message', sentMessage);
      }
      // Replace optimistic message with the real one from the server
      setMessages(prev =>
        prev.map(msg => (msg._id === context?.optimisticMessageId ? sentMessage : msg))
      );
      queryClient.invalidateQueries({ queryKey: ['chats'] }); // To update latestMessage in chat list
    },
    onError: (err, _variables, context) => {
      console.error("Failed to send message:", err);
      // Revert to the previous state on error
      if (context?.previousMessages) {
        setMessages(context.previousMessages);
      }
      // Optionally show a toast
    },
    onSettled: () => {
      // Refetch messages to ensure consistency, though optimistic updates handle most of it.
      // queryClient.invalidateQueries({ queryKey: ['messages', chatId] });
    },
  });

  useEffect(() => {
    if (!socket || !chatId) return;

    const handleMessageDeleted = ({ messageId }: { messageId: string }) => {
      setMessages(prev => prev.filter(m => m._id !== messageId));
    };

    socket.on('message deleted', handleMessageDeleted);

    return () => {
      socket.off('message deleted', handleMessageDeleted);
    };
  }, [socket, chatId]);

  useEffect(() => {
    if (!socket) return;

    const messageReceivedHandler = (newMessage: Message) => {
      if (newMessage.chat._id === chatId) {
        // The mutation's onSuccess handles updating our own optimistic message.
        // This handler should only add messages from other users.
        if (newMessage.sender._id === user?._id) {
          return;
        }
        setMessages((prev) => {
          // Otherwise, if it's a message from another user and not already present, add it.
          if (prev.some(msg => msg._id === newMessage._id)) return prev;
          return [...prev, newMessage];
        });
      }
    };

    socket.on('message received', messageReceivedHandler);
    return () => {
      socket.off('message received', messageReceivedHandler);
    };
  }, [socket, chatId, user?._id, setMessages]);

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

  return { messages, setMessages, loading, sending, sendMessage, refetchMessages: refetch };
};
import React, { useEffect, useRef, useState } from 'react';
import { Box, Flex, Text, useToast, CloseButton, HStack } from '@chakra-ui/react';
import { useChatState } from '../context/ChatProvider';
import ChatInput from './chat/ChatInput';
import GroupContributionsList from './GroupContributionsList';
import SingleChatHeader from './SingleChatHeader';
import MessageList from './MessageList';
import { useMessages } from '../hooks/useMessages';
import { Message } from '../types';
import { useApiRequest } from '../hooks/useApiRequest';
import * as api from '../services/api';
import ForwardMessageModal from './ForwardMessageModal';

const SingleChat = () => {
  const { selectedChat, updateMessageStatus, user } = useChatState();
  const { messages, loading, sending, sendMessage, setMessages } = useMessages(selectedChat?._id);
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [forwardingMessage, setForwardingMessage] = useState<Message | null>(null);
  const [isForwardModalOpen, setIsForwardModalOpen] = useState(false);

  const toast = useToast();
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Immediately scroll to the bottom when messages load or the chat changes.
    // Using a timeout ensures the DOM has updated before we try to scroll.
    const timer = setTimeout(() => {
      if (messagesContainerRef.current) {
        messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [messages, selectedChat]);

  // Mark messages as read when the chat is opened
  useEffect(() => {
    if (selectedChat?._id) {
      updateMessageStatus(selectedChat._id, 'read');
    }
  }, [selectedChat, updateMessageStatus]);

  // --- START: Sample messages for demonstration ---
  const sampleMessages = [
    {
      _id: 'sample-1',
      sender: { _id: 'other_user', name: 'Jane Doe', avatar: 'https://bit.ly/dan-abramov' },
      content: 'Hey, how are you?',
      createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    },
    {
      _id: 'sample-2',
      sender: { _id: 'current_user', name: 'You' },
      content: 'I am good, thanks! How about you?',
      createdAt: new Date(Date.now() - 1000 * 60 * 4).toISOString(),
      status: 'sent',
    },
    {
      _id: 'sample-3',
      sender: { _id: 'current_user', name: 'You' },
      content: 'This message is delivered.',
      createdAt: new Date(Date.now() - 1000 * 60 * 3).toISOString(),
      status: 'delivered',
    },
    {
      _id: 'sample-4',
      sender: { _id: 'current_user', name: 'You' },
      content: 'And this one has been read!',
      createdAt: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
      status: 'read',
      reactions: [
        { emoji: '👍', user: { _id: 'other_user', name: 'Jane Doe' } },
        { emoji: '❤️', user: { _id: 'current_user', name: 'You' } },
        { emoji: '❤️', user: { _id: 'another_user', name: 'Charlie' } },
      ]
    },
  ];

  const handleAddReaction = (messageId: string, emoji: string) => {
    // TODO: API call to add reaction and emit socket event
    console.log(`Adding reaction ${emoji} to message ${messageId}`);
    // For demonstration, you could update local state here
  };

  const handleCopy = (messageId: string, content: string) => {
    navigator.clipboard.writeText(content);
    toast({
      title: 'Copied to clipboard',
      status: 'success',
      duration: 2000,
      isClosable: true,
    });
  };

  const handleReply = (messageId: string) => {
    const messageToReply = messages.find(m => m._id === messageId);
    if (messageToReply) {
      setReplyingTo(messageToReply);
    }
  };

  const handleForward = (messageId: string) => {
    const msg = messages.find((m) => m._id === messageId);
    if (msg) setForwardingMessage(msg);
    setIsForwardModalOpen(true);
  };

  const { execute: executeDeleteMessage } = useApiRequest<string, void>(api.deleteMessage, {
    // Optimistic update is handled in handleDelete, so no onSuccess needed.
    onError: (error, params) => {
      const messageId = params;
      toast({ title: 'Failed to delete message.', status: 'error' });
      // Re-fetch messages to revert optimistic deletion
      if (selectedChat?._id) {
        // This is a simplified way to refetch. A more robust solution might involve
        // a dedicated refetch function from the useMessages hook.
        const { refetch } = useMessages(selectedChat._id);
        refetch();
      }
    },
  });

  const handleDelete = (messageId: string) => {
    const messageToDelete = messages.find(m => m._id === messageId);
    if (!messageToDelete) return; // Message not found

    // Optimistically remove the message from the UI.
    setMessages(prevMessages => prevMessages.filter(m => m._id !== messageId));

    const isOwn = messageToDelete.sender._id === user?._id || messageToDelete.sender._id === 'current_user';
    if (isOwn) {
      // If it's your own message, attempt to delete it from the server for everyone.
      executeDeleteMessage(messageId);
    } else {
      // For received messages, just show a confirmation.
      // In a full implementation, you might save this state locally so it remains deleted on refresh.
      toast({ title: 'Message deleted for you.', status: 'info', duration: 2000, isClosable: true });
    }
  };

  const handleForwardMessage = async (chatIds: string[]) => {
    if (!forwardingMessage) return;

    try {
      await api.forwardMessage({
        messageId: forwardingMessage._id,
        chatIds,
      });
      toast({ title: 'Message forwarded', status: 'success', duration: 2000, isClosable: true });
    } catch (error) {
      toast({ title: 'Failed to forward message', status: 'error', duration: 3000, isClosable: true });
    } finally {
      setIsForwardModalOpen(false);
      setForwardingMessage(null);
    }
  };

  if (!selectedChat) {
    return (
      <Flex direction="column" h="100%" w="100%">
        <Box flex="1" overflowY="auto" p={{ base: 2, md: 4 }} bg="#ece5dd">
          <MessageList messages={sampleMessages} loading={false} onAddReaction={handleAddReaction} />
          {/* This is a sample view, but for consistency, overflow should be handled here too if it were a real chat view */}
        </Box>
        <Box p={4} bg="gray.100" textAlign="center">
          <Text fontSize="sm" color="gray.600">Select a chat to start messaging</Text>
        </Box>
      </Flex>
    );
  }
  // --- END: Sample messages for demonstration ---

  const handleSendMessage = async (messageText: string, file?: File) => {
    if (!selectedChat) return;

    try {
      const messageData: { chatId: string; content: string; replyTo?: string } = {
        chatId: selectedChat._id,
        content: messageText,
        replyTo: replyingTo?._id,
      };

      if (file) {
        const formData = new FormData();
        Object.entries(messageData).forEach(([key, value]) => {
          if (value) formData.append(key, String(value));
        });
        formData.append('file', file);
        await sendMessage(formData, true);
      } else {
        await sendMessage(messageData);
      }
      setReplyingTo(null); // Clear reply context after sending
    } catch (error) {
      console.error('Failed to send message', error);
    }
  };

  const isCommunityGroup = selectedChat?.isGroupChat && selectedChat?.chatName.toLowerCase().includes('community');
  const isSemaChat = selectedChat?.chatName === 'SemaChat';

  return (
    <Flex direction="column" h="100%" w="100%">
      {selectedChat && <SingleChatHeader chat={selectedChat} />}

      {isCommunityGroup ? (
        <Flex flex="1" overflow="hidden">
          {/* Messages Section */}
          <Box ref={messagesContainerRef}
            flex="1"
            display="flex"
            flexDirection="column"
            overflowY="auto"
            overflowX="hidden"
            p={{ base: 2, md: 4 }}
            bg="#ece5dd"
            css={{
              '&::-webkit-scrollbar': { display: 'none' },
              msOverflowStyle: 'none',
              scrollbarWidth: 'none',
            }}>
            <MessageList
              messages={messages}
              loading={loading}
              onAddReaction={handleAddReaction}
              onCopy={handleCopy}
              onReply={handleReply}
              onForward={handleForward}
              onDelete={handleDelete} />
          </Box>

          {/* Contributions Sidebar */}
          <Box
            w="350px"
            bg="white"
            borderLeft="1px solid"
            borderColor="#e9edef"
            overflowY="auto"
            css={{
              '&::-webkit-scrollbar': { display: 'none' },
              msOverflowStyle: 'none',
              scrollbarWidth: 'none',
            }}>
            {selectedChat && <GroupContributionsList groupId={selectedChat._id} />}
          </Box>
        </Flex>
      ) : (
        <Box ref={messagesContainerRef}
          flex="1"
          overflowY="auto"
          overflowX="hidden"
          p={{ base: 2, md: 4 }}
          bg="#ece5dd"
          css={{
            '&::-webkit-scrollbar': { display: 'none' },
            msOverflowStyle: 'none',
            scrollbarWidth: 'none',
          }}>
          <MessageList
            messages={messages}
            loading={loading}
            onAddReaction={handleAddReaction}
            onCopy={handleCopy}
            onReply={handleReply}
            onForward={handleForward}
            onDelete={handleDelete} />
        </Box>
      )}

      {!isSemaChat && (
        <Box p={2} borderTopWidth="1px" bg="#f0f2f5" _dark={{ bg: 'gray.800' }}>
          {replyingTo && (
            <Box p={2} bg="gray.200" _dark={{ bg: 'gray.700' }} borderRadius="md" mb={2} position="relative">
              <HStack>
                <Box borderLeft="2px" borderColor="purple.500" pl={2}>
                  <Text fontWeight="bold" fontSize="sm">{replyingTo.sender.name}</Text>
                  <Text fontSize="sm" noOfLines={1} color="gray.600" _dark={{ color: 'gray.400' }}>
                    {replyingTo.content}
                  </Text>
                </Box>
              </HStack>
              <CloseButton
                size="sm"
                position="absolute"
                top="4px"
                right="4px"
                onClick={() => setReplyingTo(null)}
              />
            </Box>
          )}
          <ChatInput
            onSendMessage={handleSendMessage}
            isSending={sending}
            showAttachButton={true}
            limitedEmojis={false}
            replyingTo={replyingTo?._id}
            onCancelReply={() => setReplyingTo(null)}
          />
        </Box>
      )}
      {forwardingMessage && (
        <ForwardMessageModal
          isOpen={isForwardModalOpen}
          onClose={() => setIsForwardModalOpen(false)}
          onForward={handleForwardMessage}
        />
      )}
    </Flex>
  );
};

export default SingleChat;

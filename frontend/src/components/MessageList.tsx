import React from 'react';
import { Box, Spinner, Text, VStack, Flex, Avatar, HStack } from '@chakra-ui/react';
import MessageBubble from './MessageBubble';
import { useAuth } from '../hooks/useAuth';
import { Message } from '../types';
import { format, isToday, isYesterday, isSameDay, differenceInCalendarDays } from 'date-fns';

interface MessageListProps {
  messages: Message[];
  loading: boolean;
  onAddReaction: (messageId: string, emoji: string) => void;
  onReply: (messageId: string) => void;
  onForward: (messageId: string) => void;
  onCopy: (messageId: string, content: string) => void;
  onDelete: (messageId: string) => void;
}

const MessageList: React.FC<MessageListProps> = ({
  messages,
  loading,
  onAddReaction,
  onCopy,
  onReply,
  onForward,
  onDelete,
}) => {
  const getMessageDate = (date: Date): string => {
    if (isToday(date)) {
      return 'Today';
    }
    if (isYesterday(date)) {
      return 'Yesterday';
    }
    // Within the last 7 days
    if (differenceInCalendarDays(new Date(), date) < 7) {
      return format(date, 'EEEE'); // e.g., 'Tuesday'
    }
    return format(date, 'MM/dd/yyyy');
  };

  const { user } = useAuth();

  if (loading) {
    return (
      <Box flex="1" display="flex" justifyContent="center" alignItems="center">
        <Spinner size="xl" />
      </Box>
    );
  }

  if (!Array.isArray(messages) || messages.length === 0) {
    return (
      <Box flex="1" display="flex" justifyContent="center" alignItems="center">
        <Text textAlign="center" py={4} color="gray.500">
          No messages yet. Start the conversation!
        </Text>
      </Box>
    );
  }

  const elements: JSX.Element[] = [];
  let lastMessageDate: Date | null = null;

  messages.forEach((msg, i) => {
    const messageDate = new Date(msg.createdAt);

    if (!lastMessageDate || !isSameDay(messageDate, lastMessageDate)) {
      elements.push(
        <Box key={`divider-${msg.createdAt}`} alignSelf="center" py={2}>
          <Text
            fontSize="xs"
            color="gray.500"
            bg="gray.100"
            _dark={{ bg: 'gray.700', color: 'gray.400' }}
            px={3}
            py={1}
            borderRadius="full"
          >
            {getMessageDate(messageDate)}
          </Text>
        </Box>
      );
    }

    const isOwnMessage = (user && msg.sender._id === user._id) || msg.sender._id === 'current_user';
    elements.push(
      <Box key={msg._id} w="100%" pb={4}>
        <MessageBubble
          {...msg}
          isOwnMessage={isOwnMessage}
          onAddReaction={onAddReaction}
          onCopy={onCopy}
          onReply={onReply}
          onForward={onForward}
          onDelete={onDelete}
        />
      </Box>
    );

    lastMessageDate = messageDate;
  });

  return (
    <VStack spacing={3} align="stretch" w="100%">{elements}</VStack>
  );
};

export default MessageList;
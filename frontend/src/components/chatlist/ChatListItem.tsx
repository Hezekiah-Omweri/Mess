import React, { useMemo } from 'react';
import { Box, HStack, VStack, Avatar, Text, Circle, useColorModeValue, AvatarBadge } from '@chakra-ui/react';
import { useChatState } from '../../context/ChatProvider';
import { getSender } from '../../utils/helpers';
import { useAuth } from '../../hooks/useAuth';
import { Chat } from '../../types';

interface ChatListItemProps {
  chat: Chat;
  isSelected: boolean;
  onSelectChat: (chat: Chat) => void;
}

const formatTimestamp = (dateString: string): string => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());

  const diffSeconds = (now.getTime() - date.getTime()) / 1000;

  if (diffSeconds < 60) {
    return 'Just now';
  }
  if (diffSeconds < 3600) {
    return `${Math.floor(diffSeconds / 60)}m ago`;
  }

  // If the message was sent today, show the time
  if (date >= startOfToday) {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
  // If it was yesterday
  if (date >= startOfYesterday) {
    return 'Yesterday';
  }
  // If it was this week
  if (date >= startOfWeek) {
    return date.toLocaleDateString([], { weekday: 'long' });
  }
  // Otherwise, show the full date
  return date.toLocaleDateString('en-US', {
    year: 'numeric', month: '2-digit', day: '2-digit'
  });
};

const ChatListItem: React.FC<ChatListItemProps> = ({ chat, isSelected, onSelectChat }) => {
  const { user } = useAuth();
  // Centralize getting the other user to avoid inconsistencies.
  const otherUser = useMemo(() => !chat.isGroupChat && user ? getSender(user, chat.users) : null, [chat, user]);

  // If this is a 1-on-1 chat but we couldn't find the other user, don't render it.
  if (!chat.isGroupChat && !otherUser) {
    return null;
  }

  const chatName = otherUser ? otherUser.name : chat.chatName;
  const lastMessageContent = chat.latestMessage?.content || 'No messages yet.';
  const lastMessageSender = chat.isGroupChat && chat.latestMessage?.sender ? chat.latestMessage.sender.name.split(' ')[0] : null;
  const lastMessage = lastMessageSender ? `${lastMessageSender}: ${lastMessageContent}` : lastMessageContent;
  const defaultGroupAvatar = 'https://res.cloudinary.com/dh0zz9blx/image/upload/v1759663274/group-avatar_sfkso3.png';
  const timestamp = chat.latestMessage ? formatTimestamp(chat.latestMessage.createdAt) : '';

  const getStatusColor = (status?: 'online' | 'offline' | 'away') => {
    switch (status) {
      case 'online': return 'green.500';
      case 'away': return 'orange.500';
      default: return 'gray.400';
    }
  };


  const unreadCount = chat.unreadCount || 0;
  const selectedBg = useColorModeValue('brand.50', 'brand.900');

  return (
    <Box
      as="button"
      key={chat._id}
      onClick={() => onSelectChat(chat)}
      bg={isSelected ? selectedBg : 'transparent'}
      textAlign="left"
      px={3}
      py={3}
      position="relative"
      _before={isSelected ? {
        content: `""`,
        position: "absolute",
        top: "50%",
        left: "0",
        transform: "translateY(-50%)",
        width: "4px",
        height: "70%",
        bg: "brand.500",
        borderRadius: "full",
      } : {}}
      _hover={{ bg: useColorModeValue('gray.50', 'gray.700') }}
      transition="background-color 0.1s ease-in-out"
      w="100%"
    >
      <HStack spacing={3} align="center">
        <Avatar
          size="md"
          name={chatName} // Use otherUser for individual chats
          src={otherUser ? otherUser.avatar : (chat.chatAvatar || defaultGroupAvatar)}
        >
          {otherUser && <AvatarBadge boxSize="12px" bg={getStatusColor(otherUser.status)} />}
        </Avatar>
        <VStack align="start" spacing={0} flex={1} minW={0}>
          <HStack justify="space-between" w="100%">
            <Text fontWeight="semibold" fontSize="md" noOfLines={1}>
              {chatName}
            </Text>
            <Text fontSize="xs" color="gray.500" whiteSpace="nowrap">
              {timestamp}
            </Text>
          </HStack>
          <HStack w="100%" justify="space-between" align="center">
            <Text fontSize="sm" color="gray.600" noOfLines={1} flex="1" textAlign="left" _dark={{ color: "gray.400" }}>
              {lastMessage}
            </Text>
            {unreadCount > 0 && (
              <Circle size="20px" bg="purple.500" color="white" fontSize="xs" ml={2}>
                <Text as="span" fontWeight="bold">
                  {unreadCount}
                </Text>
              </Circle>
            )}
          </HStack>
        </VStack>
      </HStack>
    </Box>
  );
};

export default ChatListItem;
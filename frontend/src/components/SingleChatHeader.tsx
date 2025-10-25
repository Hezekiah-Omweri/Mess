import React from 'react';
import { Box, Text, Flex, Avatar, IconButton } from '@chakra-ui/react';
import { ArrowBackIcon, PhoneIcon, ViewIcon, SearchIcon } from '@chakra-ui/icons';
import { formatDistanceToNow } from 'date-fns';
import { useChatState } from '../context/ChatProvider';
import { useAuth } from '../hooks/useAuth';
import { Chat } from '../types';

interface SingleChatHeaderProps {
  chat: Chat | null;
}

const SingleChatHeader: React.FC<SingleChatHeaderProps> = ({ chat }) => {
  const { setSelectedChat } = useChatState();
  const { user } = useAuth();

  const getOtherUser = () => {
    if (chat && !chat.isGroupChat && user) {
      return chat.users.find((u) => u._id !== user._id);
    }
    return null;
  };

  const otherUser = getOtherUser();
  const getStatusText = () => {
    if (chat?.isGroupChat || !otherUser) return `${chat?.users.length} members`;
    switch (otherUser.status) {
      case 'online':
        return 'Online';
      case 'away':
        return 'Away';
      default:
        // For 'offline' or undefined status, show last seen time
        if (otherUser.lastActive) {
          return `last seen ${formatDistanceToNow(new Date(otherUser.lastActive), { addSuffix: true })}`;
        }
        return 'Offline';
    }
  };

  const chatName = otherUser ? otherUser.name : chat?.chatName;

  if (!chat) {
    return null; // Or a loading/placeholder component
  }

  return (
    <Flex
      alignItems="center"
      bg="#f0f2f5"
      color="#3b4a54"
      h="60px"
      px={4}
      borderBottom="1px solid"
      borderColor="#e9edef"
      boxShadow="0 1px 2px rgba(0,0,0,0.1)"
    >
      <IconButton
        aria-label="Back"
        icon={<ArrowBackIcon />}
        display={{ base: 'flex', md: 'none' }}
        mr={2}
        onClick={() => setSelectedChat(null)}
        variant="ghost"
        size="sm"
        color="#54656f"
      />
      <Avatar
        name={chatName}
        src={otherUser ? otherUser.avatar : chat.chatAvatar}
        size="sm"
        mr={3}
        bg="#25d366"
        color="white"
      />
      <Box flex="1">
        <Text fontWeight="500" fontSize="16px" color="#111b21">
          {chatName}
        </Text>
        <Text fontSize="13px" color="#667781">
          {getStatusText()}
        </Text>
      </Box>
      <IconButton
        aria-label="Search"
        icon={<SearchIcon />}
        size="sm"
        variant="ghost"
        color="#54656f"
        _hover={{ bg: 'rgba(255,255,255,0.1)' }}
        mr={2}
      />
      <IconButton
        aria-label="Call"
        icon={<PhoneIcon />}
        size="sm"
        variant="ghost"
        color="#54656f"
        _hover={{ bg: 'rgba(255,255,255,0.1)' }}
        mr={2}
      />
      <IconButton
        aria-label="Video Call"
        icon={<ViewIcon />}
        size="sm"
        variant="ghost"
        color="#54656f"
        _hover={{ bg: 'rgba(255,255,255,0.1)' }}
      />
    </Flex>
  );
};

export default SingleChatHeader;
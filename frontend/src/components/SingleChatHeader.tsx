import React, { useState } from 'react';
import { Box, Text, Flex, Avatar, IconButton, Image, useOutsideClick } from '@chakra-ui/react';
import { ArrowBackIcon, PhoneIcon, ViewIcon, SearchIcon, CloseIcon } from '@chakra-ui/icons';
import { formatDistanceToNow } from 'date-fns';
import { useChatState } from '../context/ChatProvider';
import { useAuth } from '../hooks/useAuth';
import { Chat, Message } from '../types';
import ChatDetailsSidebar from './ChatDetailsSidebar';

interface SingleChatHeaderProps {
  chat: Chat | null;
  messages: Message[];
}

const SingleChatHeader: React.FC<SingleChatHeaderProps> = ({ chat, messages }) => {
  const { setSelectedChat } = useChatState();
  const { user } = useAuth();
  const [isAvatarOpen, setIsAvatarOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  const detailsRef = React.useRef<HTMLDivElement>(null);
  useOutsideClick({ ref: ref, handler: () => setIsAvatarOpen(false) });
  useOutsideClick({ ref: detailsRef, handler: () => setIsDetailsOpen(false) });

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
    <Box position="relative" zIndex={10}>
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
          cursor="pointer"
          onClick={() => setIsAvatarOpen(true)}
        />
        <Box flex="1" cursor="pointer" onClick={() => setIsDetailsOpen(true)}>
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

      {isAvatarOpen && (
        <Box
          position="absolute"
          top="60px"
          left={0}
          w="full"
          h="calc(100vh - 60px)"
          zIndex={20}
          onClick={() => setIsAvatarOpen(false)}
        >
          <Box
            ref={ref}
            position="absolute"
            top="10px"
            left={{ base: "56px", md: "16px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <Box position="relative" bg="white" p={1} borderRadius="lg" boxShadow="lg">
              <Image src={otherUser ? otherUser.avatar : chat.chatAvatar} boxSize="300px" objectFit="cover" borderRadius="md" />
              <IconButton
                aria-label="Close avatar view"
                icon={<CloseIcon />}
                position="absolute"
                top={{ base: "-10px", md: "-15px" }}
                right={{ base: "-10px", md: "-15px" }}
                size="sm"
                isRound
                bg="blackAlpha.600"
                color="white"
                _hover={{ bg: 'blackAlpha.800' }}
                onClick={() => setIsAvatarOpen(false)}
              />
            </Box>
          </Box>
        </Box>
      )}

      {isDetailsOpen && (
        <Box
          position="absolute"
          top="0"
          left="0"
          w="full"
          h="100vh"
          zIndex={20}
          onClick={() => setIsDetailsOpen(false)}
        >
          <Box
            ref={detailsRef}
            position="absolute"
            top="10px"
            left={{ base: "56px", md: "16px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <ChatDetailsSidebar chat={chat} messages={messages} onClose={() => setIsDetailsOpen(false)} />
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default SingleChatHeader;
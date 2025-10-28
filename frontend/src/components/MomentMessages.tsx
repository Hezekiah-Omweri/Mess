import React, { useState, useMemo } from 'react';
import {
  Box,
  VStack,
  HStack,
  Avatar,
  Text,
  Heading,
  IconButton,
  useColorModeValue,
  Spinner,
  Flex,
  Input,
  InputGroup,
  InputLeftElement,
} from '@chakra-ui/react';
import { CloseIcon, SearchIcon } from '@chakra-ui/icons';
import { useChatState } from '../context/ChatProvider';
import { getSender } from '../utils/helpers';
import { useAuth } from '../hooks/useAuth';

const MomentMessages: React.FC = () => {
  const {
    chats,
    isMomentsMessengerOpen,
    closeMomentsMessenger,
    setSelectedChat,
  } = useChatState();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredChats = useMemo(() => {
    if (!chats) return [];

    return chats.filter((chat) => {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();

      if (chat.isGroupChat) {
        return chat.chatName?.toLowerCase().includes(lowerCaseSearchTerm);
      } else {
        const otherUser = getSender(user!, chat.users);
        return otherUser?.name.toLowerCase().includes(lowerCaseSearchTerm);
      }
    });
  }, [chats, searchTerm, user]);

  if (!user || !isMomentsMessengerOpen) {
    return null;
  }

  const bgColor = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  return (
    <Box
      position="fixed"
      top="20px"
      right="20px"
      w="320px"
      h="calc(100% - 40px)"
      bg={bgColor}
      boxShadow="lg"
      borderRadius="xl"
      borderLeft="1px solid"
      borderColor={borderColor}
      zIndex="1400" // High z-index to float above other content
      display="flex"
      flexDirection="column"
    >
      <HStack justify="space-between" p={3} borderBottom="1px solid" borderColor={borderColor}>
        <Heading size="sm">Messages</Heading>
        <IconButton
          aria-label="Close messages"
          icon={<CloseIcon />}
          size="sm"
          variant="ghost"
          onClick={closeMomentsMessenger}
        />
      </HStack>

      <Box p={2}>
        <InputGroup>
          <InputLeftElement pointerEvents="none" children={<SearchIcon color="gray.300" />} />
          <Input placeholder="Search chats..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </InputGroup>
      </Box>
      <VStack flex="1" overflowY="auto" p={2} spacing={2} align="stretch">
        {filteredChats.map((chat) => {
          const otherUser = !chat.isGroupChat ? getSender(user!, chat.users) : null;
          const chatName = otherUser ? otherUser.name : chat.chatName;
          const chatAvatar = otherUser ? otherUser.avatar : chat.chatAvatar;

          return (
            <HStack
              key={chat._id}
              p={2} _hover={{ bg: useColorModeValue('gray.100', 'gray.600') }}
              borderRadius="md" cursor="pointer" onClick={() => setSelectedChat(chat)}>
              <Avatar size="sm" name={chatName} src={chatAvatar || ''} />
              <VStack align="start" spacing={0} flex="1" minW={0}>
                <Text fontWeight="bold" fontSize="sm" noOfLines={1}>{chatName}</Text>
                <Text fontSize="xs" color="gray.500" noOfLines={1}>{chat.latestMessage?.content || 'No messages yet'}</Text>
              </VStack>
            </HStack>
          );
        })}
      </VStack>
    </Box>
  );
};

export default MomentMessages;
import React from 'react';
import { Box, Flex, Text } from '@chakra-ui/react';
import { useChatState } from '../../context/ChatProvider';
import SingleChat from '../SingleChat';

const ChatBox = () => {
  const { selectedChat } = useChatState();

  return (
    <Box
      display={{ base: selectedChat ? "flex" : "none", md: "flex" }}
      alignItems="center"
      flexDir="column"
      w="100%"
      h="100%"
      bg="#f0f2f5" // Consistent background
    >
      {selectedChat ? (
        <SingleChat />
      ) : (
        <Flex
          align="center"
          justify="center"
          h="100%"
          w="100%"
          bg="#f0f2f5"
          color="#667781"
          textAlign="center"
          flexDirection="column"
        >
          {/* You can add an icon or image here if you like */}
          <Text fontSize="2xl" color="purple.500" fontWeight="bold">
            SemaChat
          </Text>
          <Text mt={2} maxW="350px" fontSize="sm">
            Welcome to SemaChat! The all-in-one platform for communication and community engagement.
          </Text>
          <Text mt={4}>Select a chat to start messaging</Text>
        </Flex>
      )}
    </Box>
  );
};

export default ChatBox;
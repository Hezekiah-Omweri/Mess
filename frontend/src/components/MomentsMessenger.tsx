import React from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Button,
  Text,
  VStack,
  Input,
  Flex,
  Avatar,
  Box,
  IconButton,
} from '@chakra-ui/react';
import { useChatState } from '../context/ChatProvider';
import { ChatIcon } from '@chakra-ui/icons'; // Example icon

const MomentsMessenger: React.FC = () => {
  const { isMomentsMessengerOpen, closeMomentsMessenger, selectedChat } = useChatState();

  // Placeholder for message input and sending logic
  const [messageInput, setMessageInput] = React.useState('');

  const handleSendMessage = () => {
    if (messageInput.trim() === '') return;
    console.log('Sending message:', messageInput, 'to chat:', selectedChat?._id);
    // In a real implementation, you would use a sendMessage API call here
    setMessageInput('');
  };

  return (
    <Modal isOpen={isMomentsMessengerOpen} onClose={closeMomentsMessenger} size="md">
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Moments Messenger</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          {selectedChat ? (
            <VStack spacing={4} align="stretch">
              <Flex align="center">
                <Avatar size="sm" name={selectedChat.chatName} src={selectedChat.chatAvatar} mr={2} />
                <Text fontWeight="bold">{selectedChat.chatName}</Text>
              </Flex>
              <Box border="1px" borderColor="gray.200" borderRadius="md" p={4} minH="200px" maxH="300px" overflowY="auto">
                <Text>Chat messages will appear here...</Text>
                {/* Render messages here */}
              </Box>
              <Flex>
                <Input
                  placeholder="Type your message..."
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleSendMessage();
                    }
                  }}
                />
                <Button ml={2} colorScheme="purple" onClick={handleSendMessage}>Send</Button>
              </Flex>
            </VStack>
          ) : (
            <Text>Select a chat to start messaging.</Text>
          )}
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={closeMomentsMessenger}>Close</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default MomentsMessenger;
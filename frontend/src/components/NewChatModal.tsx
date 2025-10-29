import React, { useState, useCallback } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Input,
  VStack,
  Spinner,
  Text,
  HStack,
  Avatar,
  Box,
  useToast,
} from '@chakra-ui/react';
import { useApiRequest } from '../hooks/useApiRequest';
import { searchUsers, getOrCreateChat } from '../services/api';
import { useChatState } from '../context/ChatProvider';
import { User } from '../types';

interface NewChatModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const NewChatModal: React.FC<NewChatModalProps> = ({ isOpen, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const { setSelectedChat, setChats } = useChatState();
  const toast = useToast();

  const { execute: executeSearch, loading: isSearching } = useApiRequest(
    searchUsers,
    {
      onSuccess: (data) => setSearchResults(data),
      errorMessage: 'Failed to search for users.',
    }
  );

  const { execute: executeCreateChat, loading: isCreatingChat } = useApiRequest(
    getOrCreateChat,
    {
      onSuccess: (chat) => {
        setChats((prev) => [chat, ...(prev || []).filter((c) => c._id !== chat._id)]);
        setSelectedChat(chat);
        onClose();
      },
      errorMessage: 'Failed to start chat.',
    }
  );

  const handleSearch = useCallback((term: string) => {
    setSearchTerm(term);
    if (term.trim()) {
      executeSearch(term);
    } else {
      setSearchResults([]);
    }
  }, [executeSearch]);

  const handleSelectUser = (userId: string) => {
    executeCreateChat({ userId });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay bg="transparent" />
      <ModalContent>
        <ModalHeader>Start a new chat</ModalHeader>
        <ModalCloseButton />
        <ModalBody pb={6}>
          <VStack spacing={4}>
            <Input
              placeholder="Search for a user..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
            />
            {isSearching && <Spinner />}
            <VStack
              w="100%"
              align="stretch"
              maxH="300px"
              overflowY="auto"
              css={{
                '&::-webkit-scrollbar': { display: 'none' },
                msOverflowStyle: 'none',
                scrollbarWidth: 'none',
              }}>
              {searchResults.map((user) => (
                <HStack
                  key={user._id}
                  p={2}
                  borderRadius="md"
                  _hover={{ bg: 'gray.100' }}
                  cursor="pointer"
                  onClick={() => handleSelectUser(user._id)}
                >
                  <Avatar size="sm" name={user.name} src={user.avatar} />
                  <Text>{user.name}</Text>
                </HStack>
              ))}
            </VStack>
          </VStack>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default NewChatModal;
import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  InputGroup,
  InputLeftAddon,
  useToast,
  VStack,
  Wrap,
  WrapItem,
  Tag,
  TagLabel,
  TagCloseButton,
  Box,
  Avatar,
  Text,
  Spinner,
  Checkbox,
  HStack,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
  useDisclosure,
} from '@chakra-ui/react';
import { CheckIcon } from '@chakra-ui/icons';
import { createGroupChat, searchUsers as apiSearchUsers } from '../services/api';
import { useApiRequest } from '../hooks/useApiRequest';
import { useChatState } from '../context/ChatProvider';
import { User } from '../types';

interface NewCommunityModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const NewCommunityModal: React.FC<NewCommunityModalProps> = ({ isOpen, onClose }) => {
  const [communityName, setCommunityName] = useState('');
  const [communityDescription, setCommunityDescription] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const toast = useToast();
  const { setChats, setFetchAgain } = useChatState();
  const { isOpen: isAlertOpen, onOpen: onAlertOpen, onClose: onAlertClose } = useDisclosure(); // This line is duplicated, we'll fix it.
  const cancelRef = useRef<HTMLButtonElement>(null);

  const { execute: createCommunity, loading: isCreating } = useApiRequest(
    createGroupChat,
    {
      onSuccess: (response) => {
        setFetchAgain(prev => !prev); // Trigger a refetch of chats immediately.
        if (response && response._id) {
          setChats(prev => [response, ...(prev || [])]); // Also optimistically update the UI.
          toast({
            title: 'Community Created!',
            description: `Community "${response.chatName}" has been created.`,
            status: 'success',
            duration: 3000,
            isClosable: true,
          });
          onClose();
        }  else {
          console.error("Invalid response from createCommunityGroup:", response);
          toast({
            title: 'Error',
            description: 'Failed to create community: Invalid response from server.',
            status: 'error',
            duration: 5000,
            isClosable: true,
          });
        }
      },
      onError: (error) => {
        // Provide more specific feedback based on the error
        const defaultMessage = 'An unexpected error occurred.';
        const message = error.response?.data?.message || error.message || defaultMessage;
        toast({
          title: 'Creation Failed',
          description: message,
          status: 'error',
        });
      }
    }
  );

  const { execute: searchUsers, loading: isSearching } = useApiRequest(
    apiSearchUsers,
    {
      onSuccess: (data) => setSearchResults(data.filter(user => user.username !== 'SemaChat')),
      errorMessage: 'Failed to search for users.',
    }
  );

  // Effect to handle debounced searching as the user types.
  useEffect(() => {
    if (!isOpen) return;

    const debounceTimer = setTimeout(() => {
      searchUsers(searchTerm);
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchTerm, isOpen, searchUsers]);

  const handleUserSelect = (user: User) => {
    setSelectedUsers(prev =>
      prev.some(u => u._id === user._id)
        ? prev.filter(u => u._id !== user._id)
        : [...prev, user]
    );
  };

  const handleCreateCommunity = () => {
    if (!communityName.trim() || !phoneNumber.trim()) {
      toast({ title: 'Community name and phone number are required.', status: 'warning', duration: 2000, isClosable: true });
      return;
    }
    if (selectedUsers.length < 2) {
      toast({ title: 'Please select at least two members for the community.', status: 'warning', duration: 3000, isClosable: true });
      return;
    }
    createCommunity({
      name: communityName,
      description: communityDescription,
      phoneNumber,
      users: selectedUsers.map(u => u._id),
      isCommunity: true, // Add flag to distinguish from a regular group
    });
  };

  const handleAttemptClose = () => {
    if (communityName.trim() !== '' || communityDescription.trim() !== '' || phoneNumber.trim() !== '' || selectedUsers.length > 0) {
      onAlertOpen();
    } else {
      onClose();
    }
  };

  const handleDiscard = () => {
    // The useEffect for isOpen will handle cleanup
    onAlertClose();
    onClose();
  };

  // Reset state when the modal opens to ensure it's always clean
  useEffect(() => {
    if (isOpen) {
      setCommunityName('');
      setCommunityDescription('');
      setPhoneNumber('');
      setSelectedUsers([]);
      setSearchTerm('');
      setSearchResults([]);
    }
  }, [isOpen, searchUsers]);

  return (
    <>
      <Modal isOpen={isOpen} onClose={handleAttemptClose} isCentered size="sm">
      <ModalOverlay bg="transparent" />
      <ModalContent>
        <ModalHeader>Create New Community</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <VStack spacing={4}>
            <FormControl isRequired>
              <FormLabel>Community Name</FormLabel>
              <Input placeholder="e.g., SemaConnect Tech Fund" value={communityName} onChange={(e) => setCommunityName(e.target.value)} />
            </FormControl>
            <FormControl>
              <FormLabel>Description (Optional)</FormLabel>
              <Textarea placeholder="What is the purpose of this community?" value={communityDescription} onChange={(e) => setCommunityDescription(e.target.value)} />
            </FormControl>
            <FormControl isRequired>
              <FormLabel>Official Phone Number</FormLabel>
              <InputGroup>
                <InputLeftAddon>+254</InputLeftAddon>
                <Input type="tel" placeholder="712 345 678" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
              </InputGroup>
            </FormControl>
            <FormControl>
              <FormLabel>Add Members ({selectedUsers.length} selected)</FormLabel>
              <Box minH="34px">
                {selectedUsers.length > 0 && (
                  <Wrap spacing={2} mb={2}>
                    {selectedUsers.map(user => (
                      <WrapItem key={user._id}>
                        <Tag size="sm" colorScheme="purple" borderRadius="none">
                          <TagLabel>{user.name}</TagLabel>
                          <TagCloseButton onClick={() => handleUserSelect(user)} />
                        </Tag>
                      </WrapItem>
                    ))}
                  </Wrap>
                )}
              </Box>
              <Input
                placeholder="Search users to add..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                mb={2}
              />
              {isSearching ? (
                <Spinner />
              ) : (
                <VStack
                  align="start"
                  maxH="150px"
                  overflowY="auto"
                  w="100%"
                  css={{
                    '&::-webkit-scrollbar': { display: 'none' },
                    msOverflowStyle: 'none',
                    scrollbarWidth: 'none',
                  }}>
                  {searchResults.map(u => {
                    const isSelected = selectedUsers.some(su => su._id === u._id);
                    return (
                      <HStack
                        as="label"
                        key={u._id}
                        w="100%"
                        p={2}
                        borderRadius="md"
                        cursor="pointer"
                        bg={isSelected ? 'purple.50' : 'transparent'}
                        _hover={{ bg: 'gray.100' }}
                      >
                        <Avatar size="sm" name={u.name} src={u.avatar} />
                        <VStack align="start" spacing={0} flex={1}>
                          <Text fontSize="sm" fontWeight="medium">{u.name}</Text>
                          <Text fontSize="xs" color="gray.500">{u.email}</Text>
                        </VStack>
                        <Checkbox isChecked={isSelected} onChange={() => handleUserSelect(u)} />
                      </HStack>
                    );
                  })}
                </VStack>
              )}
            </FormControl>
          </VStack>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" mr={3} onClick={handleAttemptClose} isDisabled={isCreating}>Cancel</Button>
          <Button colorScheme="purple" onClick={handleCreateCommunity} isLoading={isCreating}>Create Community</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>

      <AlertDialog
        isOpen={isAlertOpen}
        leastDestructiveRef={cancelRef}
        onClose={onAlertClose}
        isCentered
      >
        <AlertDialogOverlay bg="blackAlpha.600">
          <AlertDialogContent>
            <AlertDialogHeader fontSize="lg" fontWeight="bold">Discard Community?</AlertDialogHeader>
            <AlertDialogBody>Are you sure? All the information you've entered will be lost.</AlertDialogBody>
            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={onAlertClose}>Go Back</Button>
              <Button colorScheme="purple" onClick={handleDiscard} ml={3}>Discard</Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </>
  );
};

export default NewCommunityModal;

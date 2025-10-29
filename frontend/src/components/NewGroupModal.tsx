import React, { useState, useEffect, useCallback, useRef } from 'react';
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
  useToast,
  VStack,
  HStack,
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
import { useChatState } from '../context/ChatProvider';
import { useApiRequest } from '../hooks/useApiRequest';
import { User } from '../types';

interface NewGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const NewGroupModal: React.FC<NewGroupModalProps> = ({ isOpen, onClose }) => {
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const toast = useToast();
  const { chats, setChats, setFetchAgain } = useChatState();
  const { isOpen: isAlertOpen, onOpen: onAlertOpen, onClose: onAlertClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);

  const { execute: createGroup, loading: isCreating } = useApiRequest(
    createGroupChat,
    {
      onSuccess: (newGroup) => {
        setChats((prev) => [newGroup, ...(prev || [])]);
        toast({
          title: 'Group Created!',
          description: `"${newGroup.chatName}" has been successfully created.`,
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
        handleClose();
        setFetchAgain(prev => !prev); // Toggle fetchAgain to trigger chat re-fetch
      },
      errorMessage: 'Error creating group.',
    }
  );

  const { execute: searchUsers, loading: isSearching } = useApiRequest(
    apiSearchUsers,
    {
      onSuccess: (data) => setSearchResults(data.filter(user => user.username !== 'SemaChat')),
      errorMessage: 'Failed to search for users.',
    }
  );

  // Effect to reset state and fetch initial users when the modal opens.
  useEffect(() => {
    if (isOpen) {
      // 1. Reset all state to ensure a clean slate.
      setGroupName('');
      setGroupDescription('');
      setSelectedUsers([]);
      setSearchTerm('');
      setSearchResults([]); // Explicitly clear previous results

      // 2. Fetch the initial list of all users.
      searchUsers('');
    }
  }, [isOpen, searchUsers]); // Only depends on isOpen and the stable searchUsers function.

  // Effect to handle debounced searching as the user types.
  useEffect(() => {
    // Don't run this on the initial render when the modal opens.
    if (!isOpen) return;

    const debounceTimer = setTimeout(() => {
      // Only search if the search term is not empty.
      // The initial fetch is handled by the other useEffect.
      if (searchTerm.trim()) {
        searchUsers(searchTerm);
      } else if (isOpen) {
        // If the user clears the search, re-fetch the initial full list.
        searchUsers('');
      }
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchTerm, isOpen, searchUsers]); // This effect now correctly reacts to searchTerm changes.

  const handleUserSelect = (user: User) => {
    setSelectedUsers(prev =>
      prev.some(u => u._id === user._id)
        ? prev.filter(u => u._id !== user._id)
        : [...prev, user]
    );
  };

  const handleCreateGroup = () => {
    if (!groupName.trim()) {
      toast({ title: 'Group name is required.', status: 'warning', duration: 3000, isClosable: true });
      return;
    }
    if (selectedUsers.length < 2) {
      toast({ title: 'Please select at least two members to create a group.', status: 'warning', duration: 3000, isClosable: true });
      return;
    }
    createGroup({
          name: groupName,
          description: groupDescription,
          users: selectedUsers.map(u => u._id),
    });
  };

  const handleAttemptClose = () => {
    if (groupName.trim() !== '' || groupDescription.trim() !== '' || selectedUsers.length > 0) {
      onAlertOpen();
    } else {
      onClose();
    }
  };

  const handleDiscard = () => {
    onAlertClose();
    onClose();
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={handleAttemptClose} isCentered size="sm">
      <ModalOverlay bg="transparent" />
      <ModalContent>
        <ModalHeader>Create New Group</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <VStack spacing={4}>
            <FormControl isRequired>
              <FormLabel>Group Name</FormLabel>
              <Input
                placeholder="e.g., Project Team"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
              />
            </FormControl>
            <FormControl>
              <FormLabel>Description (Optional)</FormLabel>
              <Textarea
                placeholder="What is the purpose of this group?"
                value={groupDescription}
                onChange={(e) => setGroupDescription(e.target.value)}
              />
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
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                mb={2}
              />

              {isSearching ? (
                <Spinner />
              ) : (
                <VStack
                  align="start"
                  maxH="200px"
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
                  {searchResults.length === 0 && searchTerm.trim() && !isSearching && (
                    <Text color="gray.500">No users found.</Text>
                  )}
                </VStack>
              )}
            </FormControl>
          </VStack>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" mr={3} onClick={handleAttemptClose} isDisabled={isCreating}>Cancel</Button>
          <Button colorScheme="purple" onClick={handleCreateGroup} isLoading={isCreating}>Create Group</Button>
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
            <AlertDialogHeader fontSize="lg" fontWeight="bold">Discard Group?</AlertDialogHeader>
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

export default NewGroupModal;

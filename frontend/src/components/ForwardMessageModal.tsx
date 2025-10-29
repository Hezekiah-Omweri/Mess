import React, { useState, useEffect, useRef } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  VStack,
  Checkbox,
  Text,
  Spinner,
  HStack,
  Avatar,
  Wrap,
  Box,
  WrapItem,
  Tag,
  TagLabel,
  TagCloseButton,
  Input,
  InputGroup,
  InputLeftElement,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
  useDisclosure,
} from '@chakra-ui/react';
import { SearchIcon } from '@chakra-ui/icons';
import { useChatState } from '../context/ChatProvider';
import { Chat, User } from '../types';
import { useApiRequest } from '../hooks/useApiRequest';
import { searchUsers as apiSearchUsers } from '../services/api';

interface ForwardMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onForward: (chatIds: string[]) => void;
}

const ForwardMessageModal: React.FC<ForwardMessageModalProps> = ({ isOpen, onClose, onForward }) => {
  const { chats, loading: chatsLoading, user: currentUser } = useChatState();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedChats, setSelectedChats] = useState<string[]>([]);
  const [searchedUsers, setSearchedUsers] = useState<User[]>([]);
  const { execute: searchUsers, loading: isSearching } = useApiRequest(apiSearchUsers, { onSuccess: setSearchedUsers });
  const { isOpen: isAlertOpen, onOpen: onAlertOpen, onClose: onAlertClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);

  // Reset selection when modal is opened/closed
  // and fetch all users to populate the initial list.
  useEffect(() => {
    if (isOpen) {
      searchUsers(''); // Fetch all users initially
    } else {
      setSelectedChats([]);
      setSearchTerm('');
    }
  }, [isOpen, searchUsers]);

  // Debounced search effect
  useEffect(() => {
    if (!isOpen) return;
    const handler = setTimeout(() => {
      if (searchTerm.trim()) {
        searchUsers(searchTerm);
      } else if (isOpen) {
        searchUsers(''); // Re-fetch all users if search is cleared
      }
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm, isOpen, searchUsers]);

  const handleCheckboxChange = (chatId: string) => {
    setSelectedChats((prev) =>
      prev.includes(chatId)
        ? prev.filter((id) => id !== chatId)
        : [...prev, chatId]
    );
  };

  const handleForwardClick = () => {
    onForward(selectedChats);
    onClose(); // Close modal after forwarding
  };

  const handleClose = () => {
    if (selectedChats.length > 0) {
      onAlertOpen();
    } else {
      onClose();
    }
  };

  const handleDiscard = () => {
    onClose();
  };

  const filteredChats = (chats || []).filter((chat) => {
    // This filter now only applies when there is a search term.
    if (!searchTerm.trim()) return false; // Don't include chats here initially, they'll be in combinedResults

    const lowerCaseSearch = searchTerm.toLowerCase();

    if (chat.isGroupChat) return chat.chatName?.toLowerCase().includes(lowerCaseSearch);

    const otherUser = chat.users.find((u) => u._id !== currentUser?._id);
    return otherUser?.name.toLowerCase().includes(lowerCaseSearch);
  }
  );

  // Combine chats and searched users, removing duplicates
  const combinedResults = [
    // Always include all chats, but filter out the "SemaChat" channel
    ...(chats || []).filter(chat => chat.chatName !== 'SemaChat'),
    // Filter out the SemaChat user from search results and any user already in a 1-on-1 chat
    ...searchedUsers.filter(user => user.username !== 'SemaChat' && !chats.some(chat => !chat.isGroupChat && chat.users.some(u => u._id === user._id)))
  ].reduce((acc, item) => {
    if (!acc.some(i => i._id === item._id)) acc.push(item);
    return acc;
  }, [] as (Chat | User)[]);

  const selectedItems = combinedResults.filter((item) => selectedChats.includes(item._id));

  return (
    <>
      <Modal isOpen={isOpen} onClose={handleClose} isCentered scrollBehavior="inside" size="sm">
      <ModalOverlay bg="transparent" />
      <ModalContent>
        <ModalHeader>Forward Message To...</ModalHeader>
        <ModalCloseButton />
        <ModalBody pb={4}>
          <Box minH="34px" mt={-2} mb={3}>
            {selectedItems.length > 0 && (
              <Wrap spacing={2} mt={2}>
                {selectedItems.map((item) => {
                  const isChat = 'chatName' in item;
                  let name: string;
                  let avatar: string | undefined;

                  if (isChat) {
                    const chat = item as Chat;
                    if (!chat.isGroupChat) {
                      const otherUser = chat.users?.find(u => u._id !== currentUser?._id);
                      name = otherUser?.name || 'Chat';
                      avatar = otherUser?.avatar;
                    } else {
                      name = chat.chatName;
                      avatar = chat.groupAdmin?.avatar;
                    }
                  } else {
                    const user = item as User;
                    name = user.name;
                    avatar = user.avatar;
                  }
                  return (
                    <WrapItem key={item._id}>
                      <Tag size="sm" colorScheme="purple" borderRadius="none">
                        <TagLabel>{name}</TagLabel>
                        <TagCloseButton onClick={() => handleCheckboxChange(item._id)} />
                      </Tag>
                    </WrapItem>
                  );
                })}
              </Wrap>
            )}
          </Box>
          <InputGroup mb={4}>
            <InputLeftElement pointerEvents="none">
              <SearchIcon color="gray.300" />
            </InputLeftElement>
            <Input
              placeholder="Search for chats or users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>
          {chatsLoading || isSearching ? (
            <Spinner display="block" mx="auto" />
          ) : (
            <VStack
              spacing={3}
              align="stretch"
              maxH="40vh"
              overflowY="auto"
              css={{
                '&::-webkit-scrollbar': { display: 'none' },
                msOverflowStyle: 'none',
                scrollbarWidth: 'none',
              }}>
              {combinedResults.map((item) => {
                const isChat = 'chatName' in item;
                const id = item._id;
                let name: string;
                let avatar: string | undefined;
                let description: string | undefined;

                if (isChat) {
                  const chat = item as Chat;
                  if (!chat.isGroupChat) {
                    const otherUser = chat.users?.find(u => u._id !== currentUser?._id);
                    name = otherUser?.name || 'Chat';
                    description = otherUser?.bio;
                  } else {
                    name = chat.chatName;
                    description = chat.description || `${chat.users.length} members`;
                  }
                  avatar = !chat.isGroupChat ? chat.users?.find(u => u._id !== currentUser?._id)?.avatar : chat.groupAdmin?.avatar;
                } else {
                  const user = item as User;
                  name = user.name;
                  avatar = user.avatar;
                  description = user.bio;
                }

                return (
                <HStack key={id} as="label" spacing={4} p={2} borderRadius="md" _hover={{ bg: 'gray.100', cursor: 'pointer' }} w="100%">
                  <Avatar size="sm" name={name} src={avatar} />
                  <VStack align="start" spacing={0} flex={1}>
                    <Text fontWeight="medium">{name}</Text>
                    {description && <Text fontSize="xs" color="gray.500" noOfLines={1}>{description}</Text>}
                  </VStack>
                  <Checkbox isChecked={selectedChats.includes(id)} onChange={() => handleCheckboxChange(id)} />
                </HStack>
              )})}
            </VStack>
          )}
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button colorScheme="purple" ml={3} onClick={handleForwardClick} isDisabled={selectedChats.length === 0}>Forward</Button>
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
            <AlertDialogHeader fontSize="lg" fontWeight="bold">Discard selections?</AlertDialogHeader>
            <AlertDialogBody>Are you sure? You will lose all your selections.</AlertDialogBody>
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

export default ForwardMessageModal;
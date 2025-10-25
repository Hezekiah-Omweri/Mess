import React, { useEffect, useState, useMemo, useRef } from 'react';
import {
  Box,
  VStack,
  Text,
  useToast,
  Spinner,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { useChatState } from '../../context/ChatProvider';
import { useAuth } from '../../hooks/useAuth';
import { getSender } from '../../utils/helpers';
import ChatListHeader from './ChatListHeader';
import ChatSearch from './ChatSearch';
import ChatListItem from './ChatListItem';
import ChatLoading from './ChatLoading';
import QuickActions from './QuickActions';
import { useModalManager } from '../../hooks/useModalManager';
import SideDrawer from '../miscellaneous/SideDrawer';
import NewGroupModal from '../NewGroupModal';
import NewChatModal from '../NewChatModal';
import NewCommunityModal from '../NewCommunityModal';
import BuyAirtimeModal from '../BuyAirtimeModal';
import PayBillsModal from '../PayBillsModal';
import BuyTicketsModal from '../BuyTicketsModal';
import PaymentModal from '../common/PaymentModal';
import ErrorBoundary from '../ErrorBoundary';

const ChatList: React.FC = () => {
  const { user, logout } = useAuth();
  const { selectedChat, setSelectedChat, chats, fetchChats } = useChatState();
  const toast = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  // Centralized modal management
  const {
    profileModal,
    newGroupModal,
    newChatModal,
    newCommunityModal,
    airtimeModal,
    payBillsModal,
    ticketsModal,
  } = useModalManager();


  useEffect(() => {
    fetchChats();
  }, []);

  // Filter chats based on search term, then default to an empty array.
  const filteredChats = useMemo(() => {
    const allChats = [...(chats || [])];

    return allChats.filter((chat) => {
      let otherUser = null;
      if (!chat.isGroupChat) {
        otherUser = getSender(user || undefined, chat.users);
      }

      // For SemaChat or group chats, use chatName. For 1-on-1, use the other user's name.
      const chatName = chat.isGroupChat ? chat.chatName : otherUser?.name;
      const lastMessageContent = chat.latestMessage?.content || '';

      return (chatName && chatName.toLowerCase().includes(searchTerm.toLowerCase())) ||
             lastMessageContent.toLowerCase().includes(searchTerm.toLowerCase());
    });
  }, [chats, user, searchTerm]);

  const handleShowComingSoon = (feature: string) => {
    toast({
      title: 'Coming Soon!',
      description: `${feature} will be available soon.`,
      status: 'info',
      duration: 3000,
      isClosable: true,
    });
  };

  return (
    <>
      <VStack
        w={{ base: '100%', md: '426px', lg: '476px' }} // Increased width again by ~1cm (38px)
        h="100%"
        spacing={0}
        align="stretch"
        bg="white">
        <ChatListHeader
          onNewGroup={newGroupModal.onOpen}
          onNewChat={newChatModal.onOpen}
          onNewCommunity={newCommunityModal.onOpen}
          onShowComingSoon={handleShowComingSoon}
          onNavigate={navigate}
          onLogout={logout}
        />
        <ChatSearch searchTerm={searchTerm} onSearchChange={setSearchTerm} />
        <QuickActions
          onAirtimeOpen={airtimeModal.onOpen}
          onPayBillsOpen={payBillsModal.onOpen}
          onTicketsOpen={ticketsModal.onOpen}
        />
        <Box flex="1" overflowY="auto" px={2}>
          {chats.length === 0 && searchTerm === '' ? ( // Assuming loading if chats are empty and no search term
            <ChatLoading />
          ) : filteredChats.length > 0 ? (
            <VStack spacing={0} align="stretch">
              {filteredChats.map((chat) => (
                <ChatListItem
                  key={chat._id}
                  chat={chat}
                  isSelected={selectedChat?._id === chat._id}
                  onSelectChat={setSelectedChat}
                />
              ))}
            </VStack>
          ) : (
            <Text textAlign="center" color="gray.500" mt={10}>
              {searchTerm ? 'No chats found.' : 'No chats yet. Start a conversation!'}
            </Text>
          )}
        </Box>
      </VStack>

      {/* All modals are now rendered directly here */}
      {profileModal.isOpen && <SideDrawer isOpen={profileModal.isOpen} onClose={profileModal.onClose} />}
      {newGroupModal.isOpen && (
        <ErrorBoundary componentName="NewGroupModal">
          <NewGroupModal isOpen={newGroupModal.isOpen} onClose={newGroupModal.onClose} />
        </ErrorBoundary>
      )}
      {newChatModal.isOpen && (
        <ErrorBoundary componentName="NewChatModal">
          <NewChatModal isOpen={newChatModal.isOpen} onClose={newChatModal.onClose} />
        </ErrorBoundary>
      )}
      {newCommunityModal.isOpen && (
        <ErrorBoundary componentName="NewCommunityModal">
          <NewCommunityModal isOpen={newCommunityModal.isOpen} onClose={newCommunityModal.onClose} />
        </ErrorBoundary>
      )}
      {airtimeModal.isOpen && (
        <ErrorBoundary componentName="BuyAirtimeModal">
          <BuyAirtimeModal isOpen={airtimeModal.isOpen} onClose={airtimeModal.onClose} />
        </ErrorBoundary>
      )}
      {payBillsModal.isOpen && <PayBillsModal isOpen={payBillsModal.isOpen} onClose={payBillsModal.onClose} />}
      {ticketsModal.isOpen && <BuyTicketsModal isOpen={ticketsModal.isOpen} onClose={ticketsModal.onClose} />}
    </>
  );
};

export default ChatList;
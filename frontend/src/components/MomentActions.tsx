import React from 'react';
import { VStack, useToast, Tooltip } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { FaShare, FaGift, FaShoppingBag } from 'react-icons/fa';
import { ActionItem } from './ActionItem'; // Import the new ActionItem
import { Moment, Chat } from '../types';
import { formatCount } from '../utils/format';
import { getOrCreateChat } from '../services/api';
import { useAuth } from '../hooks/useAuth'; // Import useAuth
import { useApiRequest } from '../hooks/useApiRequest';
import { useChatState } from '../context/ChatProvider';
import LikeAction from './LikeAction';
import ShareAction from './ShareAction';
import GiftAction from './GiftAction';
import ShopAction from './ShopAction';
import CommentAction from './CommentAction';

interface MomentActionsProps {
  moment: Moment;
  onCommentClick: (moment: Moment) => void;
  onGiftOpen: (giftType: string, amount: number) => void;
  isUserGuest: boolean;
  onGuestAction: () => void;
  likeButtonRef: React.RefObject<HTMLDivElement>; // Changed to HTMLDivElement
  onViewCreatorFeed?: (creator: User) => void;
}

const MomentActions: React.FC<MomentActionsProps> = React.memo(({
  moment,
  onCommentClick,
  onGiftOpen,
  isUserGuest,
  onGuestAction,
  likeButtonRef, // Destructure the new prop
  onViewCreatorFeed,
}) => {
  const { setChats, setSelectedChat, openMomentsMessenger } = useChatState();
  const { user, navigateToChat } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  // --- Refactored API Calls with useApiRequest ---

  const { execute: executeGetChat, loading: isCreatingChat } = useApiRequest<any, Chat>(getOrCreateChat, {
    onSuccess: (response) => {
      const chatData: Chat = response;
      setChats(prev => [chatData, ...(prev || []).filter(c => c._id !== chatData._id)]);
      // Add the new chat to the list if it's not already there
      setChats(prev => (prev.some(c => c._id === chatData._id) ? prev : [chatData, ...prev]));
      setSelectedChat(chatData);
    },
    errorMessage: 'Failed to start chat'
  });

  // --- End of Refactored API Calls ---

  const handleChatToBuy = (productName: string) => {
    if (isUserGuest) {
      onGuestAction();
      return;
    }
    openMomentsMessenger(); // Open the messenger panel
    executeGetChat({ userId: moment.creator._id });
  };

  return (
    <VStack spacing={4} align="center">
      <LikeAction moment={moment} isUserGuest={isUserGuest} onGuestAction={onGuestAction} likeButtonRef={likeButtonRef} />

      <CommentAction moment={moment} onCommentClick={() => onCommentClick(moment)} />

      <ShareAction moment={moment} />

      <GiftAction moment={moment} onGiftOpen={onGiftOpen} isUserGuest={isUserGuest} onGuestAction={onGuestAction} />

      <ShopAction moment={moment} handleChatToBuy={handleChatToBuy} isUserGuest={isUserGuest} onGuestAction={onGuestAction} isCreatingChat={isCreatingChat} />
    </VStack>
  );
});

export default MomentActions;
import React, { useState, useRef, useCallback, useMemo } from 'react';
import { Box, Flex, useDisclosure, VStack, IconButton, Heading, HStack } from '@chakra-ui/react';
import { useCommentSystemContext } from '../context/CommentSystemContext';
import { ChevronUpIcon, ChevronDownIcon, ArrowBackIcon, EmailIcon } from '@chakra-ui/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useMoments } from '../hooks/useMoments';
import { useDebounce } from '../hooks/useDebounce'; // Assuming this is a custom hook
import { getCurrencyFromPhone } from '../utils/currency';
import MomentsFeed from '../components/MomentsFeed'; // This component will be updated to remove onViewCreatorFeed
import MomentsSidebar from '../components/MomentsSidebar';
import { Moment, User } from '../types';
import UserSearchSidebar from '../components/UserSearchSidebar';
import LoginModal from '../components/LoginModal';
import MpesaModal from '../components/MpesaModal';
import ShopHome from './ShopHome'; // Import the shop home page

const MomentsPage: React.FC = () => {
  console.log('MomentsPage: Component rendered'); // New log
  const { openComments, isCommentsOpen: isCommentDrawerOpen } = useCommentSystemContext();
  const { user } = useAuth();
  const navigate = useNavigate();
  const currencySymbol = getCurrencyFromPhone(user?.phone || '');
  const feedContainerRef = useRef<HTMLDivElement>(null);

  const { isOpen: isMpesaModalOpen, onOpen: onMpesaModalOpen, onClose: onMpesaModalClose } = useDisclosure();
  const { isOpen: isGuestModalOpen, onOpen: onGuestModalOpen, onClose: onGuestModalClose } = useDisclosure();
  const [selectedGift, setSelectedGift] = useState<{ giftType: string; amount: number; creator: User } | null>(null);

  const [isSearchActive, setIsSearchActive] = useState(false);
  const [searchQuery, setSearchQuery] = useState(''); // New state for search query
  const [viewingCreator, setViewingCreator] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('Following');
  const { moments, loading, error, cardRef, hasMore } = useMoments({
    filter: activeTab,
    search: searchQuery, // Use searchQuery here
    creatorId: viewingCreator?._id,
  });

  // Lifted state for persistent audio settings
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(0.5);

  const isUserGuest = !user;

  const handleGiftOpen = useCallback((giftType: string, amount: number) => {
    if (isUserGuest) {
      onGuestModalOpen();
      return;
    }
    // For now, we don't have the specific creator here, so we can't get the phone.
    // This will be addressed by passing the creator to this function.
    setSelectedGift({ giftType, amount, creator: moments[0]?.creator }); // Placeholder for creator
    onMpesaModalOpen();
  }, [isUserGuest, onGuestModalOpen, moments]);

  const handleSearchActive = useCallback((isActive: boolean) => {
    setIsSearchActive(isActive);
  }, []);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const handleScroll = useCallback((direction: 'up' | 'down') => {
    if (feedContainerRef.current) {
      const { clientHeight } = feedContainerRef.current;
      const scrollAmount = direction === 'down' ? clientHeight : -clientHeight;
      feedContainerRef.current.scrollBy({ top: scrollAmount, behavior: 'smooth' });
    }
  }, []); // feedContainerRef is stable

  const handleViewCreatorFeed = useCallback((creator: User) => {
    setViewingCreator(creator);
  }, []); // setViewingCreator is stable

  const handleBackToGeneralFeed = useCallback(() => {
    setViewingCreator(null);
  }, []); // setViewingCreator is stable

  const handleToggleMute = useCallback(() => {
    setIsMuted(prev => {
      const newMuted = !prev;
      // If unmuting and volume is 0, set it to a default value
      if (!newMuted && volume < 0.1) setVolume(0.5);
      return newMuted;
    });
  }, [volume]);

  const handleVolumeChange = useCallback((newVolume: number) => {
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  }, []);
  return (
    <Box h="100vh" w="100vw" bg="#FFFFFF" overflow="hidden" position="fixed" top="0" left="0" zIndex={1}>
      {/* The sidebar is now positioned absolutely so it doesn't affect the feed's centering */}
      {!viewingCreator && (
        <Box position="absolute" top="0" left="0" h="100vh" zIndex={20} pointerEvents="auto">
          <MomentsSidebar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            searchQuery={searchQuery} // Pass searchQuery
            onSearchChange={handleSearchChange} // Pass onSearchChange
            // onUploadClick is handled by the navigate function inside the sidebar
          />
        </Box>
      )}

      {/* Moments Feed Area */}
      <Box flex="1" h="100vh" w="100%">
        <MomentsFeed
          moments={moments}
          loading={loading}
          error={error}
          hasMore={hasMore}
          cardRef={cardRef} // This is for infinite scroll detection
          ref={feedContainerRef} // This is for programmatic scrolling
          onCommentClick={openComments} // Pass the function directly from the context
          onGiftOpen={handleGiftOpen}
          isUserGuest={isUserGuest}
          onGuestAction={onGuestModalOpen}
          onViewCreatorFeed={handleViewCreatorFeed}
          isMuted={isMuted}
          volume={volume}
          onToggleMute={handleToggleMute}
          onVolumeChange={handleVolumeChange}
        />
      </Box>

      {/* User Search Sidebar on the right */}
      <Box position="absolute" top="0" right="0" h="100vh" zIndex={10}>
        <UserSearchSidebar isSearchActive={isSearchActive} setSearchActive={handleSearchActive} />
      </Box>
      
      {/* Header for Creator-Specific Feed */}
      {viewingCreator && (
        <HStack position="absolute" top={4} left={4} zIndex={20} bg="blackAlpha.500" p={2} borderRadius="md">
          <IconButton
            aria-label="Back to moments"
            icon={<ArrowBackIcon />}
            onClick={handleBackToGeneralFeed}
            isRound
            size="sm"
            variant="ghost"
            color="white"
            _hover={{ bg: 'whiteAlpha.300' }}
          />
          <Heading size="sm" color="white" noOfLines={1}>More from {viewingCreator.name}</Heading>
        </HStack>
      )}

      {/* Scroll Buttons */}
      {!isSearchActive && (
        <VStack
          position="absolute"
          right={isCommentDrawerOpen ? '396px' : 4}
          top="50%"
          transform="translateY(-50%)"
          zIndex={20}
          spacing={4}
        >
          <IconButton
            aria-label="Scroll Up"
            icon={<ChevronUpIcon boxSize={8} />}
            isRound
            size="lg"
            onClick={() => handleScroll('up')}
            variant="solid"
            color="black"
            bg="blackAlpha.200"
            _hover={{ bg: 'blackAlpha.300' }}
            boxShadow="md"
          />
          <IconButton
            aria-label="Scroll Down"
            icon={<ChevronDownIcon boxSize={8} />}
            isRound
            size="lg"
            onClick={() => handleScroll('down')}
            variant="solid"
            color="black"
            bg="blackAlpha.200"
            _hover={{ bg: 'blackAlpha.300' }}
            boxShadow="md"
          />
        </VStack>
      )}

      {/* Render the LoginModal, controlled by the state in this component */}
      {isUserGuest && <LoginModal isOpen={isGuestModalOpen} onClose={onGuestModalClose} />}
      {selectedGift && selectedGift.creator && (
        <MpesaModal
          isOpen={isMpesaModalOpen}
          onClose={onMpesaModalClose}
          giftType={selectedGift.giftType}
          amount={selectedGift.amount}
          currencySymbol={getCurrencyFromPhone(selectedGift.creator.phone || '')}
        />
      )}
    </Box>
  );
};

export default MomentsPage;
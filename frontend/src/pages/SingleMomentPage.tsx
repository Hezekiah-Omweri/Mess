import React, { useEffect, useState, Fragment } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Flex, Spinner, Text, useDisclosure, IconButton, Button } from '@chakra-ui/react';
import { ArrowBackIcon } from '@chakra-ui/icons';
import { getMomentById } from '../services/api';
import { Moment } from '../types';
import MomentCardContainer from '../components/MomentCardContainer'; // This component is correct
import MpesaModal from '../components/MpesaModal';
import LoginModal from '../components/LoginModal';
import { useAuth } from '../hooks/useAuth';
import { getCurrencyFromPhone } from '../utils/currency';
import { useApiRequest } from '../hooks/useApiRequest';
import { useChatState } from '../context/ChatProvider';
import { useCommentSystemContext } from '../context/CommentSystemContext';
import CommentDrawer from '../components/comments/CommentDrawer';

const SingleMomentPage: React.FC = () => {
  const { momentId } = useParams<{ momentId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const { isOpen: isGuestModalOpen, onOpen: onGuestModalOpen, onClose: onGuestModalClose } = useDisclosure();
  const { isOpen: isMpesaModalOpen, onOpen: onMpesaModalOpen, onClose: onMpesaModalClose } = useDisclosure();
  const [selectedGift, setSelectedGift] = React.useState<{ giftType: string; amount: number } | null>(null);
  const currencySymbol = getCurrencyFromPhone(user?.phone || '');
  const isUserGuest = !user;
  const [moment, setMoment] = useState<Moment | null>(null);
  const { socket } = useChatState(); // Get the socket instance from useChatState
  const { openComments } = useCommentSystemContext();

  const { execute: fetchMoment, loading: isLoading, error } = useApiRequest(
    async (params: string) => await getMomentById(params),
    {
      onSuccess: (response: Moment) => {
        setMoment(response);
      },
      // The useApiRequest hook should handle setting the error state.
      // We can add a generic error message here if needed, but it's cleaner if the hook does it.
      onError: (error) => { console.error('Failed to load the moment:', error); }
    }
  );

  // Automatically open the comments when the moment is loaded
  useEffect(() => {
    if (moment) openComments(moment);
  }, [moment, openComments]);

  useEffect(() => {
    if (momentId) {
      fetchMoment(momentId as string);
    }

    // --- Real-time Socket.IO Listeners ---
    if (socket && momentId) {
      // Join a room specific to this moment to receive targeted updates
      socket.emit('join moment', momentId);

      const handleMomentLiked = ({ momentId: updatedMomentId, likesCount }: { momentId: string; likesCount: number }) => {
        if (updatedMomentId === momentId) {
          setMoment(prevMoment => prevMoment ? { ...prevMoment, stats: { ...prevMoment.stats, likes: likesCount, comments: prevMoment.stats?.comments || 0, shares: prevMoment.stats?.shares || 0, views: prevMoment.stats?.views || 0, gifts: prevMoment.stats?.gifts || 0 } } : null);
        }
      };

      const handleMomentCommented = ({ momentId: updatedMomentId, commentsCount }: { momentId: string; commentsCount: number }) => {
        if (updatedMomentId === momentId) {
          setMoment(prevMoment => prevMoment ? { ...prevMoment, stats: { ...prevMoment.stats, comments: commentsCount, likes: prevMoment.stats?.likes || 0, shares: prevMoment.stats?.shares || 0, views: prevMoment.stats?.views || 0, gifts: prevMoment.stats?.gifts || 0 } } : null);
        }
      };

      const handleMomentGifted = ({ momentId: updatedMomentId, giftsReceived }: { momentId: string; giftsReceived: number }) => {
        if (updatedMomentId === momentId) {
          setMoment(prevMoment => prevMoment ? { ...prevMoment, stats: { ...prevMoment.stats, gifts: giftsReceived, likes: prevMoment.stats?.likes || 0, comments: prevMoment.stats?.comments || 0, shares: prevMoment.stats?.shares || 0, views: prevMoment.stats?.views || 0 } } : null);
        }
      };

      socket.on('moment liked', handleMomentLiked);
      socket.on('moment commented', handleMomentCommented);
      socket.on('moment gifted', handleMomentGifted);

      // Cleanup function to leave the room and remove listeners
      return () => {
        socket.emit('leave moment', momentId);
        socket.off('moment liked', handleMomentLiked);
        socket.off('moment commented', handleMomentCommented);
        socket.off('moment gifted', handleMomentGifted);
      };
    }
    // Re-run if the momentId or the socket connection changes. `fetchMoment` is stable.
  }, [momentId, socket]);

  const handleGiftOpen = (giftType: string, amount: number) => {
    if (isUserGuest) {
      onGuestModalOpen();
      return;
    }
    setSelectedGift({ giftType, amount });
    onMpesaModalOpen();
  };

  if (isLoading) return <Flex justify="center" align="center" h="100vh"><Spinner size="xl" /></Flex>;
  if (error) return <Flex justify="center" align="center" h="100vh"><Text color="red.500">Failed to load the moment.</Text></Flex>;
  if (!moment) return <Flex justify="center" align="center" h="100vh"><Text>Moment not found.</Text></Flex>;

  return (
    <>
      <Flex h="100vh" w="full" align="center" justify="center" bg="black" position="relative">
        {/* Back Button */}
        <Button
          aria-label="Go back"
          leftIcon={<ArrowBackIcon />}
          position="absolute"
          top="20px"
          left="20px"
          zIndex={20}
          onClick={() => navigate(-1)}
          bg="blackAlpha.600"
          color="white"
          _hover={{ bg: "blackAlpha.800" }}
          size="lg"
        >
          Back
        </Button>

        <MomentCardContainer
          moment={moment} // Pass the moment data
          onCommentClick={openComments}
          onGiftOpen={handleGiftOpen}
          isUserGuest={isUserGuest}
          onGuestAction={onGuestModalOpen}
          // These props are for the main feed and are not needed here.
          isMuted={true} // Mute by default on this page
          onToggleMute={() => {}}
          onVolumeChange={() => {}}
        />
        {isUserGuest && <LoginModal isOpen={isGuestModalOpen} onClose={onGuestModalClose} />}
        {selectedGift && (
          <MpesaModal isOpen={isMpesaModalOpen} onClose={onMpesaModalClose} giftType={selectedGift.giftType} amount={selectedGift.amount} currencySymbol={currencySymbol} />
        )}
      </Flex>
      <CommentDrawer />
    </>
  );
};

export default SingleMomentPage;
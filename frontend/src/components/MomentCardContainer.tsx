import React, { useCallback, useRef, useState, useEffect } from 'react';
import { Flex, VStack, Box, AspectRatio, HStack } from '@chakra-ui/react';
import MomentActions from './MomentActions';
import { Moment, User } from '../types';
import MomentCardSkeleton from './MomentCardSkeleton';
import MomentCreatorInfo from './MomentCreatorInfo';
import MomentMedia from './MomentMedia';
import MomentOverlay from './MomentOverlay';
import DoubleTapAnimation from './DoubleTapAnimation';
import VideoProgressBar from './VideoProgressBar';
import { useChatState } from '../context/ChatProvider';
import LiveChatOverlay from './LiveChatOverlay';
import PlayPauseOverlay from './PlayPauseOverlay';
import { useMomentPlayback } from '../hooks/useMomentPlayback';

interface MomentCardContainerProps {
  moment: Moment;
  onCommentClick: (moment: Moment) => void;
  onGiftOpen: (giftType: string, amount: number) => void;
  isUserGuest: boolean;
  onGuestAction: () => void;
  onViewCreatorFeed?: (creator: User) => void;
  isMuted: boolean;
  volume: number;
  onToggleMute: () => void;
  onVolumeChange: (volume: number) => void;
  'data-index'?: number;
  cardRef?: (node: HTMLDivElement | null) => void;
}

const MomentCardContainer: React.FC<MomentCardContainerProps> = ({
  moment,
  cardRef,
  'data-index': dataIndex,
  onCommentClick,
  onGiftOpen,
  isUserGuest,
  onGuestAction,
  onViewCreatorFeed,
  isMuted,
  volume,
  onToggleMute,
  onVolumeChange,
}) => {
  const likeButtonRef = useRef<HTMLDivElement>(null);

  // Prevent rendering if moment data is not yet available. This must be the first check.
  if (!moment) {
    return <MomentCardSkeleton />;
  }

  const {
    videoRef,
    progress,
    isActive,
    isPaused,
    containerRefCallback,
    togglePlayPause,
  } = useMomentPlayback({ momentId: moment._id, isMuted, volume });

  const [showLikeAnimation, setShowLikeAnimation] = useState(false);
  const lastTap = useRef(0);
  const tapTimeout = useRef<NodeJS.Timeout | null>(null);
  const { socket } = useChatState(); // Get socket for real-time events

  const handleDoubleTap = () => {
    if (tapTimeout.current) {
      clearTimeout(tapTimeout.current);
      tapTimeout.current = null;
    }

    const now = new Date().getTime();
    if (now - lastTap.current < 300) { // 300ms threshold for double tap
      // It's a double tap, so like the video.
      likeButtonRef.current?.click();
      setShowLikeAnimation(true);
      setTimeout(() => setShowLikeAnimation(false), 1000);
      lastTap.current = 0; // Reset tap timer
    } else {
      // This is the first tap, or a tap after the threshold.
      // Set a timeout to handle it as a single tap (play/pause)
      // if another tap doesn't follow quickly.
      tapTimeout.current = setTimeout(() => {
        togglePlayPause();
      }, 300);
      lastTap.current = now;
    }
  };

  // --- 10/10 Feature Foundation: Real-time Interaction ---
  // This would be used for live-streaming gifts, comments, etc.
  useEffect(() => {
    if (!socket || !moment.media || moment.media.type !== 'live') return; // Only for live moments

    const handleLiveGift = (giftData: { momentId: string; giftType: string; user: string }) => {
      if (giftData.momentId === moment._id) {
        console.log(`${giftData.user} sent a ${giftData.giftType}!`);
        // Here you would trigger a flying gift animation on the screen
      }
    };

    socket.on('live gift received', handleLiveGift);

    return () => {
      socket.off('live gift received', handleLiveGift);
    };
  }, [socket, moment._id, moment.media?.type]);

  return (
    <Flex
      h="100vh" // Keep 100vh for scroll-snap container
      align="center"
      justify="center"
      ref={(node) => {
        containerRefCallback(node);
        if (cardRef) cardRef(node);
      }}
      data-index={dataIndex}
      position="relative"
      sx={{ scrollSnapAlign: 'start' }}
    >
      {/* New container to group the card and actions, making positioning reliable */}
      <Box
        position="absolute"
        top="50%"
        left="50%"
        transform="translate(-50%, -50%)"
        w="30vw"
        minW="300px"
        maxW="500px"
        h="95vh"
        maxH="880px"
      >
        <Box w="full" h="full" position="relative" bg="black" borderRadius="xl" overflow="hidden">
          <AspectRatio w="full" h="full" ratio={9 / 16}>
            {moment.media ? (
              <MomentMedia moment={moment} videoRef={videoRef} onVideoClick={handleDoubleTap} isActive={isActive} isMuted={isMuted} />
            ) : (
              <Box /> // Provide a valid empty element as a child
            )}
          </AspectRatio>

          <DoubleTapAnimation show={showLikeAnimation} />

          <MomentOverlay
            moment={moment}
            isMuted={isMuted}
            volume={volume}
            onToggleMute={onToggleMute}
            onVolumeChange={onVolumeChange}
            isUserGuest={isUserGuest}
            onGuestAction={onGuestAction}
            onViewCreatorFeed={onViewCreatorFeed}
            isPaused={isPaused}
            onTogglePlayPause={togglePlayPause}
          />

          {/* Add the Live Chat Overlay for live moments */}
          {moment.media?.type === 'live' && (
            <LiveChatOverlay streamerId={moment.creator._id} />
          )}

          <VideoProgressBar progress={progress} isLive={moment.media?.type === 'live'} />
        </Box>

        {/* Action icons are now positioned relative to the new container */}
        <VStack spacing={6} position="absolute" right="-64px" bottom={0} zIndex={10}>
          <MomentActions
            moment={moment}
            likeButtonRef={likeButtonRef}
            onCommentClick={onCommentClick}
            onGiftOpen={onGiftOpen}
            isUserGuest={isUserGuest}
            onGuestAction={onGuestAction}
            onViewCreatorFeed={onViewCreatorFeed}
          />
        </VStack>
      </Box>
    </Flex>
  );
};

export default MomentCardContainer;
import React from 'react';
import { Flex, Text, Box } from '@chakra-ui/react';
import { Moment, User } from '../types';
import MomentCardSkeleton from './MomentCardSkeleton';
import MomentCardContainer from './MomentCardContainer';

interface MomentsFeedProps {
  moments: Moment[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  cardRef: (node: HTMLDivElement | null) => void;
  onCommentClick: (moment: Moment) => void; // Updated to accept Moment
  onGiftOpen: (giftType: string, amount: number) => void;
  isUserGuest: boolean;
  onGuestAction: () => void;
  onViewCreatorFeed: (creator: User) => void;
  isMuted: boolean;
  volume: number;
  onToggleMute: () => void;
  onVolumeChange: (volume: number) => void;
}

const MomentsFeed = React.forwardRef<HTMLDivElement, MomentsFeedProps>(({
  moments,
  loading,
  error,
  hasMore,
  cardRef,
  onCommentClick,
  onGiftOpen,
  isUserGuest,
  onGuestAction,
  onViewCreatorFeed,
  isMuted,
  volume,
  onToggleMute,
  onVolumeChange,
}, ref) => {
  if (error) {
    return <Flex h="100vh" align="center" justify="center"><Text color="red.400">{error}</Text></Flex>;
  }

  // Show skeleton loader on initial load or when fetching more and the list is empty
  if (loading && moments.length === 0) {
    return (
      <Flex h="100vh" align="center" justify="center" sx={{ scrollSnapAlign: 'start' }}>
        <MomentCardSkeleton />
      </Flex>
    );
  }

  // Show message if there are no moments after loading
  if (!loading && moments.length === 0) {
    return <Flex h="100vh" align="center" justify="center"><Text color="gray.400">Hello! No moments to show right now.</Text></Flex>;
  }

  return (
    <Box
      ref={ref}
      h="100vh"
      overflowY="auto"
      sx={{
        scrollSnapType: 'y mandatory',
        '&::-webkit-scrollbar': { display: 'none' },
      }}
    >
      {moments.map((moment, index) => {
        const isLastElement = moments.length === index + 1;
        return (
          <MomentCardContainer
            key={moment._id}
            moment={moment}
            data-index={index}
            cardRef={isLastElement ? cardRef : null} // Only attach ref to the last item
            onCommentClick={onCommentClick}
            onGiftOpen={onGiftOpen}
            isUserGuest={isUserGuest}
            onGuestAction={onGuestAction}
            onViewCreatorFeed={onViewCreatorFeed}
            isMuted={isMuted}
            volume={volume}
            onToggleMute={onToggleMute}
            onVolumeChange={onVolumeChange}
          />
        );
      })}
      {/* Show a skeleton at the end of the list while fetching the next page */}
      {loading && moments.length > 0 && (
        <Flex h="100vh" align="center" justify="center" sx={{ scrollSnapAlign: 'start' }}>
          <MomentCardSkeleton />
        </Flex>
      )}
    </Box>
  );
});

export default MomentsFeed;
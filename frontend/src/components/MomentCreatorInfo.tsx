import React from 'react';
import { Box, Flex, IconButton, Tooltip, Text, Avatar, VStack, HStack, Heading, Icon, useToast } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { followUser } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useApiRequest } from '../hooks/useApiRequest';
import { AddIcon } from '@chakra-ui/icons';
import { GoVerified } from 'react-icons/go';
import { Moment, User } from '../types';

interface MomentCreatorInfoProps {
  moment: Moment;
  isUserGuest: boolean;
  onGuestAction: () => void;
  onViewCreatorFeed: (creator: User) => void;
}

const MomentCreatorInfo: React.FC<MomentCreatorInfoProps> = ({ moment, isUserGuest, onGuestAction, onViewCreatorFeed }) => {
  const { user, toggleFollow } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  // Derive the following status from the global user context to prevent stale state.
  const isFollowing = user?.following?.includes(moment.creator._id) || false;

  // Local state for optimistic UI updates.
  const [isFollowingOptimistic, setIsFollowingOptimistic] = React.useState(isFollowing);

  React.useEffect(() => { setIsFollowingOptimistic(isFollowing); }, [isFollowing]);

  const { execute: executeFollow, loading: isFollowingAction } = useApiRequest(followUser, {
    onSuccess: (followedUserId: string) => {
      toggleFollow(followedUserId);
      setIsFollowingOptimistic(prev => !prev);
      toast({
        // The `isFollowing` variable from the closure correctly represents the state *before* the action.
        title: isFollowing ? `Unfollowed ${moment.creator.name}` : `Followed ${moment.creator.name}`,
        status: 'success',
        duration: 2000,
      });
    },
    errorMessage: 'Failed to update follow status.'
  });

  const handleFollow = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent navigation to profile page
    if (isUserGuest) {
      onGuestAction();
      return;
    }
    if (user?._id === moment.creator._id) {
      toast({ title: "You can't follow yourself.", status: 'info', duration: 2000 });
      return;
    }
    executeFollow(moment.creator._id);
  };

  return (
    <Tooltip label="View Profile" placement="left" hasArrow>
      <VStack spacing={0} align="center">
        <Box position="relative" onClick={() => navigate(`/profile/${moment.creator.username}`)} cursor="pointer">
          <Avatar
            size="md"
            src={moment.creator.avatar}
            name={moment.creator.name}
            border="2px solid white"
            boxShadow="md"
          />
          {!isFollowingOptimistic && (
          <IconButton
            aria-label="Follow creator"
            icon={<AddIcon />}
            size="xs"
            isRound
            colorScheme="red"
            bg="white"
            position="absolute" bottom="-8px" left="50%" transform="translateX(-50%)"
            isLoading={isFollowingAction}
            onClick={handleFollow}
          />
          )}
        </Box>
        <Text fontSize="sm" fontWeight="bold" color="white" textShadow="1px 1px 2px black" mt={2} noOfLines={1}>
          {moment.creator.name}
        </Text>
      </VStack>
    </Tooltip>
  );
};

export default MomentCreatorInfo;
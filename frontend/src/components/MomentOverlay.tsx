import React, { useState, useEffect } from 'react';
import {
  Box,
  Flex,
  Avatar,
  Text,
  IconButton,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverBody,
  Button,
  VStack,
  useToast,
  HStack,
  Icon,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  SliderThumb,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { FaVolumeUp, FaVolumeMute, FaCheckCircle, FaFlag } from 'react-icons/fa';
import MomentCaption from './MomentCaption';
import { Moment } from '../types';
import { User } from '../types';
import { useAuth } from '../hooks/useAuth';
import { useApiRequest } from '../hooks/useApiRequest';
import { followUser } from '../services/api';
import ReportAction from './ReportAction';

import PlayPauseOverlay from './PlayPauseOverlay'; // Import the overlay
interface MomentOverlayProps {
  moment: Moment;
  isMuted: boolean;
  volume: number;
  onToggleMute: () => void;
  onVolumeChange: (volume: number) => void;
  onViewCreatorFeed?: (creator: User) => void;
  isUserGuest: boolean;
  onGuestAction: () => void;
  isPaused: boolean;
  onTogglePlayPause: () => void;
}

const MomentOverlay: React.FC<MomentOverlayProps> = ({ moment, isMuted, volume, onToggleMute, onVolumeChange, onViewCreatorFeed, isUserGuest, onGuestAction, isPaused, onTogglePlayPause }) => {
  const navigate = useNavigate();
  const { user, toggleFollow } = useAuth();
  const toast = useToast();

  const isMyMoment = user?._id === moment.creator._id;
  const isFollowing = user?.following?.includes(moment.creator._id) || false;
  const [isFollowingOptimistic, setIsFollowingOptimistic] = useState(isFollowing);

  useEffect(() => {
    setIsFollowingOptimistic(isFollowing);
  }, [isFollowing]);

  const { execute: executeFollow, loading: isFollowingAction } = useApiRequest(followUser, {
    onSuccess: (followedUserId: string) => {
      toggleFollow(followedUserId);
      toast({
        title: isFollowing ? `Unfollowed ${moment.creator.name}` : `Followed ${moment.creator.name}`,
        status: 'success',
        duration: 2000,
      });
    },
    errorMessage: 'Failed to update follow status.'
  });

  const handleFollow = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent navigation or other clicks
    if (isUserGuest) {
      onGuestAction();
      return;
    }
    if (isMyMoment) {
      toast({ title: "You can't follow yourself.", status: 'info', duration: 2000 });
      return;
    }
    // Optimistically update the UI
    setIsFollowingOptimistic(prev => !prev);
    executeFollow(moment.creator._id);
  };

  // Don't show follow button on my own moments
  const showFollowButton = !isMyMoment && !isFollowingOptimistic;

  return (
    <Box
      position="absolute"
      top="0"
      left="0"
      w="100%"
      h="100%"
      zIndex={2}
      pointerEvents="none" // Pass clicks through to the video by default
    >
      {/* Top-left Icons */}
      <HStack position="absolute" top="4" left="4" pointerEvents="auto" zIndex={10} spacing={2}>
        {/* Play/Pause Overlay Icon - now clickable */}
        <PlayPauseOverlay isPaused={isPaused} onTogglePlayPause={onTogglePlayPause} />
        {/* Sound Icon with Popover */}
        <Box>
          <Popover trigger="hover" placement="right-start" openDelay={100}>
            <PopoverTrigger>
              <IconButton
                aria-label="Toggle Sound"
                icon={isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
                onClick={onToggleMute}
                color="white"
                bg="blackAlpha.400"
                _hover={{ bg: 'blackAlpha.600' }}
                isRound
                size="lg"
              />
            </PopoverTrigger>
            <PopoverContent w="auto" bg="transparent" backdropFilter="blur(5px)" borderColor="transparent" boxShadow="none">
              <PopoverBody p={2}>
                <Slider aria-label="volume-slider" orientation="horizontal" minW="120px" value={volume} min={0} max={1} step={0.05} onChange={(val) => onVolumeChange(val)}>
                  <SliderTrack bg="whiteAlpha.400"><SliderFilledTrack bg="white" /></SliderTrack>
                  <SliderThumb boxSize={4} bg="white" />
                </Slider>
              </PopoverBody>
            </PopoverContent>
          </Popover>
        </Box>
      </HStack>

      {/* Bottom Info Section */}
      <Box
        position="absolute"
        bottom="0"
        left="0"
        w="100%"
        p={4}
        bgGradient="linear(to-t, blackAlpha.600, transparent)"
      >
        <Box pointerEvents="auto">
          <Flex align="center" mb={2}>
            <Flex
              align="center"
              onClick={() => navigate(`/profile/${moment.creator.username}`)}
              cursor="pointer"
              flexShrink={1} minW={0}
            >
              <Avatar size="md" name={moment.creator.name} src={moment.creator.avatar} />
              <VStack spacing={0} align="start" ml={3} minW={0}>
                <HStack spacing={1.5} align="center">
                  <Text fontWeight="bold" color="white" fontSize="md" lineHeight="1.2" isTruncated>{moment.creator.name}</Text>
                  {moment.creator.verified && <Icon as={FaCheckCircle} color="blue.300" boxSize={3.5} />}
                </HStack>
                <Text color="whiteAlpha.800" fontSize="sm" lineHeight="1.2" isTruncated>@{moment.creator.username}</Text>
              </VStack>
            </Flex>
            {showFollowButton && (
              <Button
                size="xs"
                colorScheme="pink"
                variant="outline"
                ml={3}
                onClick={handleFollow}
                isLoading={isFollowingAction}
                _hover={{ bg: 'pink.500', color: 'white' }}
                flexShrink={0}
              >
                Follow
              </Button>
            )}
          </Flex>
          <MomentCaption caption={moment.caption} />
        </Box>
      </Box>

      {/* Report Icon */}
      <Box position="absolute" top="4" right="4" pointerEvents="auto" zIndex={10}>
        <ReportAction momentId={moment._id} />
      </Box>
    </Box>
  );
};

export default MomentOverlay;
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Box, Flex, IconButton, Slider, SliderTrack, SliderFilledTrack, SliderThumb, Text, Avatar, VStack, HStack } from '@chakra-ui/react';
import { FaPlay, FaPause, FaVolumeUp, FaVolumeMute, FaCheckCircle } from 'react-icons/fa';
import VideoPlayer from './VideoPlayer';
import { Moment } from '../types';

interface MomentCardProps {
  moment: Moment;
  isFollowingCreator: boolean; // New prop to indicate if the user is following the creator
}

const MomentCard: React.FC<MomentCardProps> = ({ moment, isFollowingCreator }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.5); // Default volume
  const [showControls, setShowControls] = useState(false);

  const handlePlayPause = useCallback(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  }, [isPlaying]);

  const handleVolumeChange = useCallback((val: number) => {
    if (videoRef.current) {
      videoRef.current.volume = val;
      setVolume(val);
      setIsMuted(val === 0);
    }
  }, []);

  const handleMuteToggle = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
      // If unmuting and volume was 0, set to a default
      if (isMuted && volume === 0) {
        setVolume(0.5);
        videoRef.current.volume = 0.5;
      }
    }
  }, [isMuted, volume]);

  useEffect(() => {
    const videoElement = videoRef.current;
    if (videoElement) {
      const handleVideoEnded = () => setIsPlaying(false);
      const handleVideoPlay = () => setIsPlaying(true);
      const handleVideoPause = () => setIsPlaying(false);

      videoElement.addEventListener('ended', handleVideoEnded);
      videoElement.addEventListener('play', handleVideoPlay);
      videoElement.addEventListener('pause', handleVideoPause);

      // Set initial volume and muted state
      videoElement.volume = volume;
      videoElement.muted = isMuted;

      return () => {
        videoElement.removeEventListener('ended', handleVideoEnded);
        videoElement.removeEventListener('play', handleVideoPlay);
        videoElement.removeEventListener('pause', handleVideoPause);
      };
    }
  }, [volume, isMuted]);

  return (
    <Box
      position="relative"
      width="100%"
      height="100vh" // Full viewport height for the moment card
      overflow="hidden"
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
    >
      {moment.media.url ? (
        <VideoPlayer src={moment.media.url} ref={videoRef} />
      ) : (
        // Optionally, render a placeholder or nothing if no media URL is available
        <Box bg="gray.800" width="100%" height="100%" display="flex" alignItems="center" justifyContent="center" color="white">
          <Text>No media available</Text>
        </Box>
      )}

      {/* Top-left controls */}
      <Flex
        position="absolute"
        top="4"
        left="4"
        align="center"
        bg="rgba(0,0,0,0.5)"
        borderRadius="md"
        p="2"
        // opacity={showControls ? 1 : 0} // Removed to make it always visible
        // transition="opacity 0.2s" // Removed with opacity
      >
        <IconButton
          aria-label={isPlaying ? 'Pause' : 'Play'}
          icon={isPlaying ? <FaPause /> : <FaPlay />}
          onClick={handlePlayPause}
          size="sm"
          colorScheme="whiteAlpha"
          variant="ghost"
        />
        <IconButton
          aria-label={isMuted ? 'Unmute' : 'Mute'}
          icon={isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
          onClick={handleMuteToggle}
          size="sm"
          colorScheme="whiteAlpha"
          variant="ghost"
          ml="2"
        />
        <Slider
          aria-label="volume-slider"
          value={isMuted ? 0 : volume}
          min={0}
          max={1}
          step={0.01}
          onChange={handleVolumeChange}
          width="80px"
          ml="2"
        >
          <SliderTrack>
            <SliderFilledTrack />
          </SliderTrack>
          <SliderThumb />
        </Slider>
      </Flex>

      {/* Bottom-left user and caption details */}
      <VStack
        position="absolute"
        bottom="4"
        left="4"
        align="flex-start"
        spacing="1"
        color="white"
        textShadow="1px 1px 2px rgba(0,0,0,0.6)"
      >
        <HStack>
          <Avatar size="sm" src={moment.creator.avatar} name={moment.creator.name} />
          <Text fontWeight="bold">{moment.creator.name}</Text>
          {moment.creator.verified && <FaCheckCircle size="12px" color="lightblue" />}
          {/* Add a separator and only show follow/following if it's not the current user's own moment */}
          {isFollowingCreator ? (
            <Text fontSize="sm" color="gray.300" ml="2">Following</Text>
          ) : (
            <Text
              fontSize="sm"
              color="cyan.300" // Use a more prominent color for the call-to-action
              fontWeight="bold"
              cursor="pointer"
              onClick={() => console.log('Follow action')} // Placeholder for follow action
              ml="2" // Add margin to separate from the name
            >
              Follow
            </Text>
          )}
        </HStack>
        <Text fontSize="sm">{moment.caption}</Text>
        {moment.originalAudio && (
          <HStack>
            <Text fontSize="xs" color="gray.400">♬ {moment.originalAudio}</Text>
          </HStack>
        )}
      </VStack>
    </Box>
  );
};

export default MomentCard;
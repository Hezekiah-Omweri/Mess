import React, { useRef } from 'react';
import { SimpleGrid, Box, Flex, Icon, Text, AspectRatio } from '@chakra-ui/react';
import { FaPlay } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { Moment } from '../types';

import { formatCount } from '../utils/format';
interface MomentsGridProps {
  moments: Moment[];
}

const MomentsGrid: React.FC<MomentsGridProps> = ({ moments }) => {
  const navigate = useNavigate();
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  const handleMouseEnter = (momentId: string) => {
    const video = videoRefs.current[momentId];
    if (video) {
      // Ensure we start from the beginning
      video.currentTime = 0;
      video.play().catch(err => console.error("Video play failed:", err));
    }
  };

  const handleMouseLeave = (momentId: string) => {
    const video = videoRefs.current[momentId];
    if (video) {
      // Pause the video and reset it to the beginning for the next hover.
      video.pause();
      video.currentTime = 0;
    }
  };

  if (!moments || moments.length === 0) {
    return (
      <Flex justify="center" align="center" h="200px">
        <Text color="gray.500">No moments posted yet.</Text>
      </Flex>
    );
  }

  return (
    <SimpleGrid columns={{ base: 2, sm: 3, md: 4, lg: 5 }} spacing={1}>
      {moments.map((moment) => (
        <AspectRatio key={moment._id} ratio={9 / 16}>
          <Box
            position="relative"
            cursor="pointer"
            onClick={() => navigate(`/moment/${moment._id}`)}
            onMouseEnter={() => handleMouseEnter(moment._id)}
            onMouseLeave={() => handleMouseLeave(moment._id)}
            overflow="hidden"
            borderRadius="md"
            bg="gray.200"
          >
            <video
              ref={(el) => (videoRefs.current[moment._id] = el)}
              src={moment.media.url}
              poster={moment.media.thumbnailUrl}
              style={{ objectFit: 'cover', width: '100%', height: '100%' }}
              loop
              muted
              playsInline
              preload="metadata"
            />
            <Flex
              position="absolute"
              bottom="0"
              left="0"
              p={2}
              align="center"
              color="white"
              textShadow="0 1px 3px rgba(0,0,0,0.6)"
              w="full"
            >
              <Icon as={FaPlay} mr={1.5} boxSize={3} />
              <Text fontSize="xs" fontWeight="bold">{formatCount(moment.stats?.views || 0)}</Text>
            </Flex>
          </Box>
        </AspectRatio>
      ))}
    </SimpleGrid>
  );
};

export default MomentsGrid;
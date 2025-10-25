import React from 'react';
import { Progress, Badge } from '@chakra-ui/react';

interface VideoProgressBarProps {
  progress: number;
  isLive?: boolean; // Add a prop to indicate if the moment is a live stream
}

const VideoProgressBar: React.FC<VideoProgressBarProps> = ({ progress, isLive }) => {
  if (isLive) {
    return (
      <Badge
        colorScheme="red"
        variant="solid"
        position="absolute"
        bottom={2}
        left={4}
        zIndex={3}
        fontSize="0.8em"
        borderRadius="md"
      >
        LIVE
      </Badge>
    );
  }

  return (
    <Progress
      value={progress}
      size="xs"
      colorScheme="red"
      bg="blackAlpha.300"
      position="absolute"
      bottom={0}
      w="full"
      zIndex={3}
    />
  );
};

export default VideoProgressBar;
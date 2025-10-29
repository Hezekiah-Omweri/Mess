import React, { forwardRef } from 'react';
import { Box } from '@chakra-ui/react';

interface VideoPlayerProps {
  src: string;
}

const VideoPlayer = forwardRef<HTMLVideoElement, VideoPlayerProps>((props, ref) => {
  return (
    <Box as="video"
      ref={ref}
      src={props.src}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover'
      }}
      loop
      playsInline
      muted={false}
    />
  );
});

export default VideoPlayer;
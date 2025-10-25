import React, { useEffect } from 'react';
import { Box, Image } from '@chakra-ui/react';
import { Moment } from '../types';
import { useChatState } from '../context/ChatProvider';

interface MomentMediaProps {
  moment: Moment;
  videoRef: React.RefObject<HTMLVideoElement>;
  onVideoClick: () => void;
  isActive: boolean; // New prop to know if this card is the one in view
  isMuted: boolean;
}

const MomentMedia: React.FC<MomentMediaProps> = ({ moment, videoRef, onVideoClick, isActive, isMuted }) => {
  const { type, url } = moment.media;
  const { socket } = useChatState();

  // This effect will handle joining and leaving a live stream
  useEffect(() => {
    // Only act if this card is active, it's a live stream, and the socket is ready
    if (isActive && type === 'live' && socket) {
      const streamerId = moment.creator._id;
      console.log(`Joining stream for streamer: ${streamerId}`);

      // Tell the server we want to watch this stream
      socket.emit('watch-stream', { streamerId });

      // Here is where you would put the full WebRTC logic for the VIEWER.
      // This includes creating an RTCPeerConnection, handling 'offer',
      // 'answer', and 'ice-candidate' events from the socket.
      // For now, we are just setting up the join/leave events.

      // Return a cleanup function to leave the stream when the component is no longer active
      return () => {
        console.log(`Leaving stream for streamer: ${streamerId}`);
        socket.emit('leave-stream', { streamerId });
      };
    }
  }, [isActive, type, socket, moment.creator._id]);

  // Construct the full URL for self-hosted media
  const backendUrl = (import.meta as any).env.VITE_BACKEND_URL || "http://localhost:5000";
  const fullMediaUrl = (type === 'video' || type === 'image') && url && !url.startsWith('http') ? `${backendUrl}/${url}` : url;

  if (type === 'live') {
    // For a live stream, the videoRef will be populated by the WebRTC connection
    // with the remote stream. It starts as a black box.
    return <video ref={videoRef} style={{ width: '100%', height: '100%', objectFit: 'cover', backgroundColor: 'black' }} autoPlay playsInline />;
  }

  if (type === 'video') {
    return (
      <video
        ref={videoRef}
        src={fullMediaUrl}
        onClick={onVideoClick}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        autoPlay
        loop
        muted={isMuted}
        playsInline
      />
    );
  }

  if (type === 'youtube') {
    const videoId = url.split('v=')[1]?.split('&')[0] || url.split('/').pop()?.split('?')[0];
    return (
      <Box as="iframe"
        src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${videoId}`}
        allow="autoplay; encrypted-media"
        allowFullScreen
        width="100%"
        height="100%"
        frameBorder="0"
        style={{ objectFit: 'cover' }}
      />
    );
  }

  return (
    <Image
      src={fullMediaUrl}
      fallbackSrc="https://via.placeholder.com/490x880/1A202C/1A202C"
      alt="Moment"
      objectFit="cover"
      w="100%"
      h="100%"
      borderRadius="xl"
    />
  );
};

export default MomentMedia;
import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Button,
  Container,
  Flex,
  FormControl,
  FormLabel,
  Heading,
  HStack,
  IconButton,
  Input,
  Select,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  SliderThumb,
  Text,
  VStack,
  Spinner,
  useToast,
} from '@chakra-ui/react';
import { FaPlay } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { ArrowBackIcon } from '@chakra-ui/icons';
import { useAuth } from '../hooks/useAuth';
import { useLiveStreamer } from '../hooks/useLiveStreamer';
import LiveChatOverlay from '../components/LiveChatOverlay';

const mockMusicTracks = [
  { id: 'track1', title: 'Sunset Chill', artist: 'Lofi Girl' },
  { id: 'track2', title: 'Cyber Dreams', artist: 'Synthwave Boy' },
  { id: 'track3', title: 'Acoustic Morning', artist: 'Indie Folk' },
  { id: 'track4', title: 'Upbeat Pop', artist: 'Happy Tunes' },
  { id: 'track5', title: 'Focus Flow', artist: 'Ambient Works' },
];

const LiveSetupPage: React.FC = () => {
  const {
    localStream,
    isStreaming,
    startMediaCapture,
    startStream,
    stopStream,
  } = useLiveStreamer();
  const { user } = useAuth();
  const videoRef = useRef<HTMLVideoElement>(null);
  const navigate = useNavigate();
  const toast = useToast();
  const [streamTitle, setStreamTitle] = useState('');
  const [streamCategory, setStreamCategory] = useState('');
  const [selectedTrack, setSelectedTrack] = useState('');
  const [musicVolume, setMusicVolume] = useState(50);

  useEffect(() => {
    startMediaCapture();
  }, [startMediaCapture]);

  // Attach the local stream to the video element for preview
  useEffect(() => {
    if (localStream && videoRef.current) {
      videoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  const handleGoLive = () => {
    // Pass stream metadata to the hook
    startStream({
      title: streamTitle || 'Live Stream',
      category: streamCategory || 'Just Chatting',
    });
    toast({
      title: "You are now LIVE!",
      status: 'success',
      description: 'Your stream is now being broadcast to your followers.',
      duration: 3000,
      isClosable: true,
    });
  };

  const handleStopStream = () => {
    stopStream();
    navigate('/moments'); // Navigate away after stopping
  };

  return (
    <Container maxW="container.xl" py={8} minH="100vh" bg="gray.100">
      <VStack spacing={6} align="stretch">
        {/* Header */}
        <Flex justify="space-between" align="center">
          <HStack>
            <IconButton aria-label="Back" icon={<ArrowBackIcon />} onClick={() => navigate(-1)} variant="ghost" />
            <Heading as="h1" size="lg">{isStreaming ? 'You are LIVE!' : 'Go Live'}</Heading>
          </HStack>
          {!isStreaming ? (
            <Button colorScheme="red" size="lg" onClick={handleGoLive} isDisabled={!localStream}>Go Live</Button>
          ) : (
            <Button colorScheme="gray" size="lg" onClick={handleStopStream}>Stop Streaming</Button>
          )}
        </Flex>

        {/* Main Content */}
        <Flex direction={{ base: 'column', lg: 'row' }} gap={6}>
          {/* Left Side: Preview and Details */}
          <VStack flex={2} spacing={4} align="stretch">
            <Box bg="black" borderRadius="lg" aspectRatio={16 / 9} overflow="hidden">
              {localStream ? (
                <video ref={videoRef} style={{ width: '100%', height: '100%' }} autoPlay muted playsInline />
              ) : (
                <Flex align="center" justify="center" h="full" color="white">
                  <Spinner size="xl" />
                  <Text ml={4}>Accessing your camera...</Text>
                </Flex>
              )}
              {/* Show chat overlay when streaming */}
              {isStreaming && user && (
                // Pass `isStreamer` to disable the input field for the streamer
                <LiveChatOverlay streamerId={user._id} isStreamer />
              )}
            </Box>
            <FormControl>
              <FormLabel>Stream Title</FormLabel>
              <Input
                bg="white"
                placeholder="e.g., Weekly Q&A, New Product Drop!"
                value={streamTitle}
                onChange={(e) => setStreamTitle(e.target.value)}
                isDisabled={isStreaming}
              />
            </FormControl>
            <FormControl>
              <FormLabel>Category</FormLabel>
              <Select bg="white" placeholder="Select category" value={streamCategory} onChange={(e) => setStreamCategory(e.target.value)} isDisabled={isStreaming}>
                <option>Just Chatting</option>
                <option>Fashion</option>
                <option>Music</option>
                <option>Gaming</option>
              </Select>
            </FormControl>
          </VStack>

          {/* Right Side: Tools */}
          <VStack flex={1} spacing={6} align="stretch" bg="white" p={6} borderRadius="lg">
            <Heading size="md">Tools</Heading>

            {/* Music Library */}
            <VStack spacing={4} align="stretch">
              <Heading size="sm">Live Stream Music</Heading>
              <Input placeholder="Search for music..." />
              <VStack spacing={2} align="stretch" maxH="200px" overflowY="auto" pr={2}>
                {mockMusicTracks.map(track => (
                  <HStack key={track.id} p={2} bg={selectedTrack === track.id ? 'purple.100' : 'gray.100'} borderRadius="md" cursor="pointer" onClick={() => setSelectedTrack(track.id)}>
                    <IconButton aria-label="Play" icon={<FaPlay />} size="xs" />
                    <Box>
                      <Text fontWeight="bold" fontSize="sm">{track.title}</Text>
                      <Text fontSize="xs" color="gray.500">{track.artist}</Text>
                    </Box>
                  </HStack>
                ))}
              </VStack>
              {selectedTrack && (
                <HStack>
                  <Text fontSize="sm">Volume:</Text>
                  <Slider value={musicVolume} onChange={setMusicVolume}><SliderTrack><SliderFilledTrack bg="purple.500" /></SliderTrack><SliderThumb /></Slider>
                </HStack>
              )}
            </VStack>
          </VStack>
        </Flex>
      </VStack>
    </Container>
  );
};

export default LiveSetupPage;
import React, { useCallback } from 'react';
import {
  Box,
  Button,
  Container,
  Flex,
  Heading,
  HStack,
  IconButton,
  VStack,
  Progress,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { ArrowBackIcon } from '@chakra-ui/icons';
import { useMomentCreator } from '../hooks/useMomentCreator';
import { useAuth } from '../hooks/useAuth'; // Import useAuth
import MomentCreationStepper from '../components/MomentCreationStepper';

const CreateMomentPage: React.FC = () => {
  const navigate = useNavigate();

  const handleClose = useCallback(() => {
    navigate(-1); // Go back to the previous page
  }, [navigate]);

  const handleMomentCreated = useCallback(() => {
    // Navigate to the moments feed to see the new moment
    navigate('/moments');
  }, [navigate]);

  const { user } = useAuth(); // Get the current user

  const { state, actions } = useMomentCreator({
    onMomentCreated: handleMomentCreated,
    onClose: handleClose,
  });

  const { step, isLoading, uploadProgress, clips, caption } = state;

  // --- Development Simulation ---
  const handleSimulatedSubmit = () => {
    if (!user || clips.length === 0) return;

    // 1. Create a mock moment object
    const newMoment = {
      _id: `local_${Date.now()}`,
      creator: user,
      caption: caption,
      media: {
        type: 'video',
        url: clips[0].url, // Use the local blob URL for the preview
        thumbnailUrl: clips[0].url,
      },
      likes: [],
      comments: [],
      products: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // 2. Save to local storage
    const existingMoments = JSON.parse(localStorage.getItem('mock_moments') || '[]');
    localStorage.setItem('mock_moments', JSON.stringify([newMoment, ...existingMoments]));

    // 3. Finish the process
    handleMomentCreated();
  };

  const finalSubmitHandler = actions.handleSubmit;

  return (
    <Container maxW="container.lg" py={8} minH="100vh" bg="gray.50">
      <VStack spacing={6} align="stretch">
        <Flex justify="space-between" align="center">
          <HStack>
            <IconButton
              aria-label="Go back"
              icon={<ArrowBackIcon />}
              onClick={handleClose}
              variant="ghost"
            />
            <Heading as="h1" size="lg">
              {step === 'details' && 'Create a New Moment'}
              {step === 'tagging' && 'Tag Products'}
              {step === 'poll' && 'Create a Poll'}
            </Heading>
          </HStack>
          <Button
            colorScheme="purple"
            onClick={finalSubmitHandler} // Use the appropriate handler
            isLoading={isLoading}
          >
            Post Moment
          </Button>
        </Flex>
        <Box p={6} borderWidth="1px" borderRadius="lg" bg="white" shadow="md">
          {isLoading && <Progress value={uploadProgress} size="xs" colorScheme="purple" mb={4} />}
          <Box opacity={isLoading ? 0.5 : 1} pointerEvents={isLoading ? 'none' : 'auto'}>
            <MomentCreationStepper state={state} actions={actions} />
          </Box>
        </Box>
      </VStack>
    </Container>
  );
};

export default CreateMomentPage;
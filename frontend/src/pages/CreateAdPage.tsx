import React from 'react';
import {
  Box,
  Container,
  Heading,
  Text,
  VStack,
  Button,
  Flex,
  IconButton,
} from '@chakra-ui/react';
import { ArrowBackIcon } from '@chakra-ui/icons';
import { useNavigate } from 'react-router-dom';

const CreateAdPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Container maxW="container.lg" py={8} minH="100vh" bg="gray.50">
      <VStack spacing={6} align="stretch">
        <Flex justify="space-between" align="center">
          <IconButton
            aria-label="Go back"
            icon={<ArrowBackIcon />}
            onClick={() => navigate(-1)}
            variant="ghost"
          />
          <Heading as="h1" size="lg">Create Advertisement</Heading>
          <Box w="40px" /> {/* Placeholder for alignment */}
        </Flex>
        <Box p={10} borderWidth="1px" borderRadius="lg" bg="white" shadow="md" textAlign="center">
          <Heading size="md" mb={4}>Ad Management Coming Soon!</Heading>
          <Text>This is where users will be able to create, manage, and purchase ad packages to be displayed in the Moments feed.</Text>
        </Box>
      </VStack>
    </Container>
  );
};

export default CreateAdPage;
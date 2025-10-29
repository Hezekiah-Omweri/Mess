import React from 'react';
import { Box, Heading, Text, Button, Flex, Icon } from '@chakra-ui/react';
import { FaExclamationTriangle } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const UnauthorizedPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Flex
      minHeight="100vh"
      align="center"
      justify="center"
      bg="gray.50"
      textAlign="center"
      p={4}
    >
      <Box>
        <Icon as={FaExclamationTriangle} boxSize="50px" color="orange.400" mb={4} />
        <Heading as="h1" size="xl" mb={2}>Access Denied</Heading>
        <Text fontSize="lg" color="gray.600" mb={6}>
          You do not have the necessary permissions to view this page.
        </Text>
        <Button colorScheme="purple" onClick={() => navigate('/chats')}>
          Return to Home
        </Button>
      </Box>
    </Flex>
  );
};

export default UnauthorizedPage;
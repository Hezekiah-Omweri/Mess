import React, { useEffect } from 'react';
import { Box, Heading, Text, Button, VStack, PinInput, PinInputField, HStack, useToast, Flex, Container, Link } from '@chakra-ui/react';
import { useState } from 'react';
import { useNavigate, useLocation, Link as RouterLink } from 'react-router-dom';
import { verify2FA } from '../services/api'; // Assuming you have an API service for 2FA verification
import { useAuth } from '../hooks/useAuth';
import { useApiRequest } from '../hooks/useApiRequest';

const Verify2FA: React.FC = () => {
  const [pin, setPin] = useState('');
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const userId = location.state?.userId; // Get userId from navigation state

  useEffect(() => {
    if (!userId) {
      navigate('/login', { replace: true });
    }
  }, [userId, navigate]);

  const { execute: executeVerify, loading } = useApiRequest(verify2FA, {
    onSuccess: (response) => {
      login(response.token);
      toast({ title: '2FA Verified', description: 'You have successfully logged in.', status: 'success', duration: 5000, isClosable: true, position: 'bottom' });
      navigate('/chats');
    },
    errorMessage: 'The 2FA code is incorrect or expired.'
  });

  const handleVerify = () => {
    if (pin.length !== 6) {
      toast({
        title: 'Invalid PIN',
        description: 'Please enter the 6-digit code from your authenticator app.',
        status: 'warning',
      });
      return;
    }
    executeVerify({ userId, twoFactorCode: pin });
  };

  return (
    <Flex
      minHeight="100vh"
      width="full"
      alignItems="center"
      justifyContent="center"
      bg="gray.50"
    >
      <Container maxW="md">
        <Box w="100%" p={8} borderWidth="1px" borderRadius="lg" boxShadow="lg" bg="white">
          <VStack spacing={6} align="stretch" textAlign="center" color="purple.600">
            <Heading as="h2" size="xl">
              Two-Factor Authentication
            </Heading>
            <Text fontSize="md" color="gray.600">
              Please enter the 6-digit code from your authenticator app.
            </Text>
            <HStack justify="center">
              <PinInput value={pin} onChange={(value) => setPin(value)} otp>
                <PinInputField />
                <PinInputField />
                <PinInputField />
                <PinInputField />
                <PinInputField />
                <PinInputField />
              </PinInput>
            </HStack>
            <Button
              colorScheme="purple"
              size="lg"
              width="full"
              onClick={handleVerify}
              isLoading={loading}
            >
              Verify
            </Button>
            <Text fontSize="sm" mt={2}>
              <Link as={RouterLink} to="/login" color="purple.500">Back to Login</Link>
            </Text>
          </VStack>
        </Box>
      </Container>
    </Flex>
  );
};

export default Verify2FA;
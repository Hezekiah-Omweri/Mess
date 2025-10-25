import React, { useState, useEffect } from 'react';
import {
  Box,
  Heading,
  VStack,
  FormControl,
  FormLabel,
  Switch,
  useToast,
  Spinner,
  Text,
  Flex,
} from '@chakra-ui/react';
import { getMyProfile, toggle2FASetting } from '../services/api';
import { useApiRequest } from '../hooks/useApiRequest';

const SecuritySettings = () => {
  const [is2faEnabled, setIs2faEnabled] = useState(false);
  const toast = useToast();

  // Hook to fetch the initial 2FA status
  const { loading: isLoading, error: loadingError } = useApiRequest(
    getMyProfile,
    {
      onSuccess: (response) => {
        setIs2faEnabled(response.data.isTwoFactorEnabled);
      },
      errorMessage: 'Could not load your security settings.'
    },
    true // Dependency to run on mount
  );

  // Hook to handle the toggle action
  const { execute: toggle2FA, loading: isUpdating } = useApiRequest(
    toggle2FASetting,
    {
      onSuccess: (response) => {
        setIs2faEnabled(response.data.isTwoFactorEnabled);
        toast({ title: response.message, status: 'success', duration: 3000, isClosable: true });
      },
      errorMessage: 'Could not update 2FA setting.'
    }
  );

  const handleToggle2FA = () => {
    toggle2FA();
  };

  if (isLoading) {
    return <Spinner />;
  }

  return (
    <Box>
      <Heading size="md" mb={4}>Security Settings</Heading>
      <VStack spacing={4} align="stretch">
        <FormControl display="flex" alignItems="center">
          <FormLabel htmlFor="2fa-switch" mb="0">
            Enable Two-Factor Authentication
          </FormLabel>
          <Switch id="2fa-switch" isChecked={is2faEnabled} onChange={handleToggle2FA} isDisabled={isUpdating} />
        </FormControl>
        <Text fontSize="sm" color="gray.500">
          When enabled, you will be asked for a code sent to your email upon login.
        </Text>
      </VStack>
    </Box>
  );
};

export default SecuritySettings;
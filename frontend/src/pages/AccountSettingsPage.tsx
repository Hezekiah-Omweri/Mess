import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  VStack,
  Heading,
  useToast,
  Spinner,
  Flex,
  FormErrorMessage,
  Text,
  HStack,
  Spacer,
} from '@chakra-ui/react';
import { useAuth } from '../hooks/useAuth';
import { useApiRequest } from '../hooks/useApiRequest';
import { updateUserProfile } from '../services/api';
import { User } from '../context/AuthContext';

const AccountSettingsPage: React.FC = () => {
  const { user: currentUser, updateUser, authStatus } = useAuth();
  const toast = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    username: '',
  });
  const [formErrors, setFormErrors] = useState({
    username: '',
  });

  useEffect(() => {
    if (currentUser) {
      setFormData({
        name: currentUser.name || '',
        username: currentUser.username || '',
      });
    }
  }, [currentUser]);

  const { execute: executeProfileUpdate, loading: isUpdatingProfile } =
    useApiRequest(updateUserProfile, {
      onSuccess: (updatedUser: User) => {
        updateUser(updatedUser);
        setIsEditing(false); // Exit edit mode on success
        toast({
          title: 'Profile updated!',
          description: 'Your changes have been saved successfully.',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
      },
      onError: (error) => {
        if (error.response?.data?.message?.includes('Username is already taken')) {
          setFormErrors((prev) => ({ ...prev, username: 'This username is already taken.' }));
        } else {
          toast({
            title: 'Update failed.',
            description: error.message || 'Could not save your changes. Please try again.',
            status: 'error',
            duration: 5000,
            isClosable: true,
          });
        }
      },
    });

  const handleCancel = () => {
    // Reset form data to original state and exit edit mode
    if (currentUser) {
      setFormData({
        name: currentUser.name || '',
        username: currentUser.username || '',
      });
    }
    setIsEditing(false);
    setFormErrors({ username: '' });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === 'username' && formErrors.username) {
      setFormErrors((prev) => ({ ...prev, username: '' }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const changedData: Partial<typeof formData> = {};
    if (formData.name !== currentUser?.name) changedData.name = formData.name;
    if (formData.username !== currentUser?.username) changedData.username = formData.username;

    if (Object.keys(changedData).length > 0) {
      executeProfileUpdate(changedData);
    } else {
      setIsEditing(false); // No changes, just exit edit mode
    }
  };

  if (authStatus === 'PENDING' || !currentUser) {
    return <Flex justify="center" align="center" h="80vh"><Spinner size="xl" /></Flex>;
  }

  return (
    <Box maxW="600px" mx="auto" p={6}>
      <Flex as="header" mb={6} align="center">
        <Heading as="h1" size="lg">Account Settings</Heading>
        <Spacer />
        {!isEditing && (
          <Button onClick={() => setIsEditing(true)} colorScheme="blue" variant="outline">
            Edit
          </Button>
        )}
      </Flex>

      <form onSubmit={handleSubmit}>
        <VStack spacing={4} align="stretch">
          <FormControl id="name">
            <FormLabel>Name</FormLabel>
            {isEditing ? (
              <Input type="text" name="name" value={formData.name} onChange={handleChange} />
            ) : (
              <Text p={2}>{formData.name}</Text>
            )}
          </FormControl>

          <FormControl id="username" isInvalid={!!formErrors.username}>
            <FormLabel>Username</FormLabel>
            {isEditing ? (
              <Input type="text" name="username" value={formData.username} onChange={handleChange} />
            ) : (
              <Text p={2}>@{formData.username}</Text>
            )}
            {formErrors.username && <FormErrorMessage>{formErrors.username}</FormErrorMessage>}
          </FormControl>

          {isEditing && (
            <HStack pt={4} justify="flex-end">
              <Button variant="ghost" onClick={handleCancel} isDisabled={isUpdatingProfile}>
                Cancel
              </Button>
              <Button type="submit" colorScheme="blue" isLoading={isUpdatingProfile} loadingText="Saving...">
                Save Changes
              </Button>
            </HStack>
          )}
        </VStack>
      </form>
    </Box>
  );
};

export default AccountSettingsPage;
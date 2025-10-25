import React, { useCallback } from 'react';
import {
  Box,
  VStack,
  Heading,
  Text,
  FormControl,
  FormLabel,
  Switch,
  useToast,
  Spinner,
  Flex,
  Divider,
} from '@chakra-ui/react';
import { useAuth } from '../hooks/useAuth';
import { useApiRequest } from '../hooks/useApiRequest';
import { updateNotificationSettings as apiUpdateNotificationSettings } from '../services/api';

const NotificationSettingsPage: React.FC = () => {
  const { user: currentUser, updateUser, authStatus } = useAuth();
  const toast = useToast();

  // Default settings in case they don't exist on the user object yet
  const defaultSettings = {
    email: { newFollowers: true, directMessages: true },
    push: { likes: true, comments: true },
  };

  const settings = { ...defaultSettings, ...currentUser?.notificationSettings };

  const { execute: executeSettingsUpdate, loading: isUpdating } = useApiRequest(apiUpdateNotificationSettings, {
    onSuccess: (data) => {
      // API returns the updated settings, so we update the user context
      updateUser({ notificationSettings: data.settings });
      toast({
        title: 'Notification settings updated.',
        status: 'success',
        duration: 2000,
        isClosable: true,
      });
    },
    errorMessage: 'Failed to update settings.',
  });

  // A single handler to update any setting
  const handleSettingChange = useCallback((
    category: 'email' | 'push',
    key: string,
    value: boolean
  ) => {
    const newSettings = {
      ...settings,
      [category]: {
        ...settings[category],
        [key]: value,
      },
    };
    executeSettingsUpdate(newSettings);
  }, [executeSettingsUpdate, settings]);

  if (authStatus === 'PENDING' || !currentUser) {
    return <Flex justify="center" align="center" h="80vh"><Spinner size="xl" /></Flex>;
  }

  return (
    <Box maxW="600px" mx="auto" p={6}>
      <Heading as="h1" size="lg" mb={6}>Notification Settings</Heading>
      
      <VStack spacing={8} align="stretch">
        <VStack spacing={4} align="stretch" divider={<Divider />}>
          <Heading size="md">Email Notifications</Heading>
          <FormControl as={Flex} align="center" justify="space-between">
            <FormLabel htmlFor="email-followers" mb="0">
              New Followers
            </FormLabel>
            <Switch
              id="email-followers"
              isChecked={settings.email.newFollowers}
              onChange={(e) => handleSettingChange('email', 'newFollowers', e.target.checked)}
              isDisabled={isUpdating}
            />
          </FormControl>
          <FormControl as={Flex} align="center" justify="space-between">
            <FormLabel htmlFor="email-dms" mb="0">
              Direct Messages
            </FormLabel>
            <Switch
              id="email-dms"
              isChecked={settings.email.directMessages}
              onChange={(e) => handleSettingChange('email', 'directMessages', e.target.checked)}
              isDisabled={isUpdating}
            />
          </FormControl>
        </VStack>

        <VStack spacing={4} align="stretch" divider={<Divider />}>
          <Heading size="md">Push Notifications</Heading>
          <FormControl as={Flex} align="center" justify="space-between">
            <FormLabel htmlFor="push-likes" mb="0">
              Likes on your moments
            </FormLabel>
            <Switch
              id="push-likes"
              isChecked={settings.push.likes}
              onChange={(e) => handleSettingChange('push', 'likes', e.target.checked)}
              isDisabled={isUpdating}
            />
          </FormControl>
          <FormControl as={Flex} align="center" justify="space-between">
            <FormLabel htmlFor="push-comments" mb="0">
              Comments on your moments
            </FormLabel>
            <Switch
              id="push-comments"
              isChecked={settings.push.comments}
              onChange={(e) => handleSettingChange('push', 'comments', e.target.checked)}
              isDisabled={isUpdating}
            />
          </FormControl>
        </VStack>
      </VStack>
    </Box>
  );
};

export default NotificationSettingsPage;
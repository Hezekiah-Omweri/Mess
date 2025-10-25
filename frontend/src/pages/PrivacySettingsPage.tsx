import React, { useCallback } from 'react';
import {
  Box,
  VStack,
  Heading,
  Text,
  FormControl,
  FormLabel,
  Switch,
  RadioGroup,
  Radio,
  Stack,
  useToast,
  Spinner,
  Flex,
  Divider,
} from '@chakra-ui/react';
import { useAuth } from '../hooks/useAuth';
import { useApiRequest } from '../hooks/useApiRequest';
import { updatePrivacySettings as apiUpdatePrivacySettings } from '../services/api';

const PrivacySettingsPage: React.FC = () => {
  const { user: currentUser, updateUser, authStatus } = useAuth();
  const toast = useToast();

  const { execute: executePrivacyUpdate, loading: isUpdating } = useApiRequest(apiUpdatePrivacySettings, {
    onSuccess: (data) => {
      // The API returns the updated settings, so we can use that to update the user context
      updateUser({ ...data.privacySettings });
      toast({
        title: 'Privacy settings updated.',
        status: 'success',
        duration: 2000,
        isClosable: true,
      });
    },
    errorMessage: 'Failed to update privacy settings.',
  });

  // A single handler to update any setting
  const handleSettingChange = useCallback((setting: object) => {
    executePrivacyUpdate(setting);
  }, [executePrivacyUpdate]);

  if (authStatus === 'PENDING' || !currentUser) {
    return <Flex justify="center" align="center" h="80vh"><Spinner size="xl" /></Flex>;
  }

  // Default values are important for when the fields are not yet on the user object
  const {
    profileVisibility = 'public',
    allowDirectMessages = 'everyone',
    showActivityStatus = true,
  } = currentUser;

  return (
    <Box maxW="600px" mx="auto" p={6}>
      <Heading as="h1" size="lg" mb={6}>Privacy Settings</Heading>
      <VStack spacing={6} align="stretch" divider={<Divider />}>
        <FormControl as={Flex} align="center" justify="space-between">
          <Box>
            <FormLabel htmlFor="profile-visibility" mb="0">
              Private Profile
            </FormLabel>
            <Text fontSize="sm" color="gray.500">
              When your profile is private, only followers you approve can see your moments.
            </Text>
          </Box>
          <Switch
            id="profile-visibility"
            isChecked={profileVisibility === 'private'}
            onChange={(e) => handleSettingChange({ profileVisibility: e.target.checked ? 'private' : 'public' })}
            isDisabled={isUpdating}
          />
        </FormControl>

        <FormControl>
          <FormLabel>Allow Direct Messages From</FormLabel>
          <RadioGroup
            value={allowDirectMessages}
            onChange={(value) => handleSettingChange({ allowDirectMessages: value })}
          >
            <Stack direction={{ base: 'column', md: 'row' }} spacing={4}>
              <Radio value="everyone" isDisabled={isUpdating}>Everyone</Radio>
              <Radio value="following" isDisabled={isUpdating}>People you follow</Radio>
            </Stack>
          </RadioGroup>
        </FormControl>

        <FormControl as={Flex} align="center" justify="space-between">
          <Box>
            <FormLabel htmlFor="activity-status" mb="0">
              Show Activity Status
            </FormLabel>
            <Text fontSize="sm" color="gray.500">
              Allow others to see when you're active or were recently active.
            </Text>
          </Box>
          <Switch
            id="activity-status"
            isChecked={showActivityStatus}
            onChange={(e) => handleSettingChange({ showActivityStatus: e.target.checked })}
            isDisabled={isUpdating}
          />
        </FormControl>
      </VStack>
    </Box>
  );
};

export default PrivacySettingsPage;

```

### Important Next Steps

1.  **Update API Service:** You'll need to add the `updatePrivacySettings` function to your API service file (`src/services/api.ts`).

    ```typescript
    // In src/services/api.ts
    export const updatePrivacySettings = (settings: object) => {
      return api.put('/users/settings/privacy', settings);
    };
    ```

2.  **Update User Model:** As noted in your backend controller, you must add the new fields to your Mongoose `user.model.js` schema for the changes to be saved to the database.

    ```javascript
    // In backend/models/user.model.js
    const userSchema = mongoose.Schema(
      {
        // ... other fields
        profileVisibility: { type: String, enum: ['public', 'private'], default: 'public' },
        allowDirectMessages: { type: String, enum: ['everyone', 'following'], default: 'everyone' },
        showActivityStatus: { type: Boolean, default: true },
      },
      { timestamps: true }
    );
    ```

3.  **Integrate the Component:** Finally, render this new `PrivacySettingsPage` component within the "Privacy" tab of your main settings layout, just like you did for the "Account" section.

This component provides a robust and user-friendly way to manage privacy. Let me know what you'd like to tackle next!

<!--
[PROMPT_SUGGESTION]Now, let's implement the "Notifications" settings page.[/PROMPT_SUGGESTION]
[PROMPT_SUGGESTION]How can I create a shared layout for all my settings pages?[/PROMPT_SUGGESTION]
-->
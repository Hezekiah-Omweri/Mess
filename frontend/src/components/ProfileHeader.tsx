import React from 'react';
import {
  Box,
  Flex,
  Avatar,
  Heading,
  Text,
  Button,
  VStack,
  HStack,
  Icon,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { FaCheckCircle, FaShoppingBag } from 'react-icons/fa';
import { ArrowBackIcon } from '@chakra-ui/icons';
import { User } from '../context/AuthContext';
import { Product } from '../types';
import { GiftPopover } from './GiftPopover';
import { ShopPopover } from './ShopPopover';
import { useChatState } from '../context/ChatProvider';

interface MyProfileActionsProps {
  onMessage: () => void;
  onActivity: () => void;
  onDashboard: () => void;
  onEditProfile: () => void;
  isUpdatingProfile: boolean;
}

interface OtherProfileActionsProps {
  isFollowing: boolean;
  onFollow: () => void;
  isFollowingAction: boolean;
  onMessage: () => void;
  isCreatingChat: boolean;
  onGiftOpen: (giftType: string, amount: number) => void,
  isUserGuest: boolean;
  onGuestAction: () => void;
  allProducts: Product[];
  creator: User;
}

const MyProfileActions: React.FC<MyProfileActionsProps> = ({
  onMessage,
  onActivity,
  onDashboard,
  onEditProfile,
  isUpdatingProfile,
}) => (
  <>
    <Button variant="outline" size="sm" colorScheme="gray" onClick={onMessage}>
      Messages
    </Button>
    <Button variant="outline" size="sm" colorScheme="gray" onClick={onActivity}>
      Activity
    </Button>
    <Button variant="outline" size="sm" colorScheme="gray" onClick={onDashboard} >
      Dashboard
    </Button>
    <Button variant="outline" size="sm" colorScheme="gray" onClick={onEditProfile} isLoading={isUpdatingProfile}>
      Edit Profile
    </Button>
  </>
);

const OtherProfileActions: React.FC<OtherProfileActionsProps> = ({
  isFollowing,
  onFollow,
  isFollowingAction,
  onMessage,
  isCreatingChat,
  onGiftOpen,
  isUserGuest,
  onGuestAction,
  allProducts,
  creator,
}) => (
  <>
    <Button size="sm" colorScheme={isFollowing ? 'gray' : 'purple'} onClick={onFollow} isLoading={isFollowingAction}>
      {isFollowing ? 'Following' : 'Follow'}
    </Button>
    <Button variant="outline" size="sm" onClick={onMessage} isLoading={isCreatingChat}>
      Message
    </Button>
    <GiftPopover
      moment={{ creator } as any} // Consider creating a proper Moment type
      onGiftOpen={onGiftOpen}
      isUserGuest={isUserGuest}
      onGuestAction={onGuestAction}
    >
      <Button variant="outline" size="sm" colorScheme="gray">
        Send Gift
      </Button>
    </GiftPopover>
  </>
);
 
interface ProfileHeaderProps {
  creator: User;
  isMyProfile: boolean;
  isFollowing: boolean;
  isUserGuest: boolean;
  allProducts: Product[];
  isFollowingAction: boolean;
  isCreatingChat: boolean;
  isUploadingAvatar: boolean;
  isUpdatingProfile: boolean;
  onFollow: () => void;
  onMessage: () => void;
  onGiftOpen: (giftType: string, amount: number) => void,
  onGuestAction: () => void;
  onAvatarUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const ProfileHeader: React.FC<ProfileHeaderProps> = React.memo(({
  creator,
  isMyProfile,
  isFollowing,
  isUserGuest,
  allProducts,
  isFollowingAction,
  isCreatingChat,
  isUploadingAvatar,
  isUpdatingProfile,
  onFollow,
  onMessage,
  onGiftOpen,
  onGuestAction,
  onAvatarUpload,
}) => {
  const navigate = useNavigate();
  const { openMomentsMessenger } = useChatState();

  // Memoize navigation callbacks for performance and stability
  const handleDashboard = React.useCallback(() => {
    navigate('/creator-dashboard');
  }, [navigate]);

  const handleEditProfile = React.useCallback(() => {
    navigate('/settings');
  }, [navigate]);

  const handleBack = React.useCallback(() => {
    navigate('..', { relative: 'path' });
  }, [navigate]);

  const handleActivity = React.useCallback(() => {
    navigate('/activity');
  }, [navigate]);

  return (
    <>
      {/* Header with Avatar */}
      <Box position="relative" bg="white" h={{ base: '80px', md: '120px' }} w="100%">
        <Button
          leftIcon={<ArrowBackIcon />}
          onClick={handleBack}
          variant="ghost"
          position="absolute"
          top="16px"
          left="16px"
          bg="blackAlpha.500"
          color="white"
          _hover={{ bg: 'blackAlpha.700' }}
        >
          Back
        </Button>
        <Avatar
          src={creator.avatar}
          name={creator.name}
          boxSize="200px"
          position="absolute"
          bottom="-100px"
          left={{ base: '50%', md: '24px' }}
          transform={{ base: 'translateX(-50%)', md: 'none' }}
          border="4px solid"
          borderColor="white"
        />
        {isMyProfile && (
          <>
            <input type="file" accept="image/*" hidden id="avatar-upload-input" onChange={onAvatarUpload} />
            <Button
              size="sm"
              position="absolute"
              bottom="-80px"
              left={{ base: '50%', md: '124px' }}
              transform={{ base: 'translateX(-50%)', md: 'none' }}
              onClick={() => document.getElementById('avatar-upload-input')?.click()}
              isLoading={isUploadingAvatar}
            >Edit Avatar</Button>
          </>
        )}
      </Box>

      <Flex pt={{ base: '110px', md: 4 }} px={6}>
        {/* This VStack contains all content to the right of the avatar */}
        <VStack align={{ base: 'center', md: 'start' }} pl={{ md: '224px' }} spacing={4} w="full">
          {/* Name and Username */}
          <VStack align={{ base: 'center', md: 'start' }} spacing={1} w="full">
            <HStack align="center">
              <Heading as="h1" size="lg">{creator.name}</Heading>
              {creator.verified && <Icon as={FaCheckCircle} color="blue.500" />}
            </HStack>
            <Text color="gray.500" fontSize="lg">@{creator.username}</Text>
          </VStack>

          {/* Stats Section */}
          <HStack spacing={4} justify={{ base: 'center', md: 'flex-start' }} w="full">
            <HStack spacing={1} align="baseline">
              <Text fontSize="xl" color="gray.500">Following</Text>
              <Text fontWeight="bold" fontSize="xl">{creator.stats?.following || 0}</Text>
            </HStack>
            <HStack spacing={1} align="baseline">
              <Text fontSize="xl" color="gray.500">Followers</Text>
              <Text fontWeight="bold" fontSize="xl">{creator.stats?.followers || 0}</Text>
            </HStack>
            <HStack spacing={1} align="baseline">
              <Text fontSize="xl" color="gray.500">Likes</Text>
              <Text fontWeight="bold" fontSize="xl">{creator.stats?.likes || 0}</Text>
            </HStack>
          </HStack>

          {/* Action Buttons */}
          <HStack spacing={2} justify={{ base: 'center', md: 'flex-start' }} w="full">
            {isMyProfile ? (
              <MyProfileActions
                onMessage={openMomentsMessenger}
                onActivity={handleActivity}
                onDashboard={handleDashboard}
                onEditProfile={handleEditProfile}
                isUpdatingProfile={isUpdatingProfile}
              />
            ) : (
              <OtherProfileActions
                isFollowing={isFollowing}
                onFollow={onFollow} 
                isFollowingAction={isFollowingAction}
                onMessage={onMessage}
                isCreatingChat={isCreatingChat}
                onGiftOpen={onGiftOpen}
                isUserGuest={isUserGuest}
                onGuestAction={onGuestAction}
                allProducts={allProducts}
                creator={creator}
              />
            )}
          </HStack>
        </VStack>
      </Flex>

    </>
  );
});

export default ProfileHeader;
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Box,
  Flex,
  Text,
  useToast,
  useDisclosure,
} from '@chakra-ui/react';
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Moment, Product } from '../types'; // Import Moment and Product type
import { User } from '../types'; // Import User type from types.ts
import { fetchCreatorProfile, getOrCreateChat, followUser as apiFollowUser, updateAvatar, updateUserProfile } from '../services/api';
import { useChatState } from '../context/ChatProvider';
import LoginModal from '../components/LoginModal';
import MpesaModal from '../components/MpesaModal';
import { useApiRequest } from '../hooks/useApiRequest';
import ProfileHeader from '../components/ProfileHeader';
import ProfileContent from '../components/ProfileContent';
import ProfileHeaderSkeleton from '../components/ProfileHeaderSkeleton';
import { getCurrencyFromPhone } from '../utils/currency';
import ProfileContentSkeleton from '../components/ProfileContentSkeleton';
import { sampleMoments } from '../components/sampleMoments'; // Import sample moments
 
const ProfilePage: React.FC = () => {
  const { username } = useParams<{ username: string }>(); // Changed from id to username for clarity
  const { user: currentUser, toggleFollow, logout, authStatus, updateUser } = useAuth();
  const { setChats, setSelectedChat, fetchChats, openMomentsMessenger } = useChatState();
  const navigate = useNavigate();
  const toast = useToast();
  const [creator, setCreator] = useState<User | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const { isOpen: isGuestModalOpen, onOpen: onGuestModalOpen, onClose: onGuestModalClose } = useDisclosure();
  const { isOpen: isMpesaModalOpen, onOpen: onMpesaModalOpen, onClose: onMpesaModalClose } = useDisclosure();
  const [selectedGift, setSelectedGift] = React.useState<{ giftType: string; amount: number } | null>(null);
  const isMyProfile = username === currentUser?.username || username === 'me';

  const isUserGuest = !currentUser;

  // Aggregate all products from all of the creator's moments
  const allProducts = React.useMemo(() => {
    if (!creator || !creator.moments) return [];
    // Use a Map to prevent duplicate products if they appear in multiple moments
    return Array.from(creator.moments.flatMap((moment: Moment) => moment.products || []).reduce((map: Map<string, Product>, product: Product) => map.set(product._id!, product), new Map<string, Product>()).values());
  }, [creator]);

  const handleProfileFetchSuccess = useCallback(
    (response: User) => {
      console.log('ProfilePage: Fetched creator profile response:', response);
      setCreator(response);
      setProfileError(null);
    },
    [] // This function has no external dependencies, so the array is empty.
  );

  const handleProfileFetchError = useCallback(
    (error: any) => {
      setProfileError(error.message || 'Failed to load profile');
      const myProfile = username === currentUser?.username || username === 'me';
      if (myProfile && error.response?.status === 401) {
        toast({ title: 'Please log in to view your profile.', status: 'error' });
        logout();
        navigate('/login');
      } else if (error.response?.status === 404) {
        toast({ title: 'Creator not found', status: 'error' });
        navigate('/moments');
      } else {
        toast({
          title: 'Error',
          description: myProfile ? 'Failed to load your profile.' : 'Failed to load creator profile.',
          status: 'error',
        });
      }
    }, [username, currentUser, logout, navigate, toast]);

  // --- Refactored API Hooks ---
  const profileRequestOptions = useMemo(
    () => ({
      onSuccess: handleProfileFetchSuccess,
      onError: handleProfileFetchError,
    }),
    [handleProfileFetchSuccess, handleProfileFetchError]
  );

  const { loading, execute: fetchProfile } = useApiRequest(
    fetchCreatorProfile,
    profileRequestOptions
  );

  const { execute: executeFollow, loading: isFollowingAction } = useApiRequest(apiFollowUser, {
    onSuccess: (_, followedUserId) => {
      // The API call was successful, now update the global state
      toggleFollow(followedUserId);
      // The toast message can now reliably use the *previous* state to determine the action.
      const wasFollowing = currentUser?.following?.includes(followedUserId);
      toast({ title: wasFollowing ? `Unfollowed ${creator!.name}` : `Followed ${creator!.name}`, status: 'success', duration: 2000 });
    },
    errorMessage: 'Failed to update follow status.'
  });

  // Derived state is cleaner. This will re-evaluate whenever the user's following list or the creator's ID changes.
  const currentFollowingStatus = useMemo(() => 
    currentUser?.following?.includes(creator?._id ?? '') ?? false,
    [currentUser?.following, creator?._id]);

  const { execute: messageCreator, loading: isCreatingChat } = useApiRequest(getOrCreateChat, {
    onSuccess: (response: any) => {
      const chatData = response.data;
      setChats(prev => [chatData, ...(prev || []).filter((c: any) => c._id !== chatData._id)]);
      setSelectedChat(chatData);
      // The messenger is now a pop-up, so we no longer navigate away.
    },
    errorMessage: 'Failed to start chat'
  });

  const { execute: executeAvatarUpload, loading: isUploadingAvatar } = useApiRequest(updateAvatar, {
    onSuccess: (response: any) => {
      setCreator((prev) => (prev ? { ...prev, avatar: response.avatar } : null));
      // Also update the user in the global auth context if it's my profile
      if (isMyProfile) {
        updateUser({ avatar: response.avatar });
      }
      toast({
        title: 'Profile photo updated!',
        status: 'success',
      });
    },
    errorMessage: 'Failed to upload profile photo.'
  });

  const { execute: executeProfileUpdate, loading: isUpdatingProfile } = useApiRequest(updateUserProfile, {
    onSuccess: (updatedUser: User) => {
      // Update the local creator state to reflect the changes immediately
      setCreator(prev => prev ? { ...prev, ...updatedUser } : updatedUser);
      // Also update the global auth context if it's the current user's profile
      if (isMyProfile) {
        updateUser(updatedUser);
      }
      toast({
        title: 'Profile updated!',
        status: 'success',
      });
    },
    errorMessage: 'Failed to update profile. Please try again.'
  });

  // --- End API Hooks ---

  useEffect(() => {
    const effectiveUsername = username === 'me' ? currentUser?.username : username;
    
    console.log('ProfilePage useEffect:', { username, authStatus, currentUserUsername: currentUser?.username, effectiveUsername });

    setCreator(null);
    setProfileError(null);

    if (authStatus === 'AUTHENTICATED' && effectiveUsername) {
      console.log(`ProfilePage: Fetching profile for ${effectiveUsername}`);
      fetchProfile(effectiveUsername);
    } else if (authStatus === 'UNAUTHENTICATED' && effectiveUsername) {
      console.log(`ProfilePage: User unauthenticated, attempting to fetch public profile for ${effectiveUsername}`);
      fetchProfile(effectiveUsername);
    } else if (authStatus === 'PENDING') {
      console.log('ProfilePage: Auth status is PENDING, waiting for resolution.');
    }
  }, [username, authStatus, currentUser?.username]);

  const handleMessageCreator = useCallback(async (productName?: string) => {
    if (isUserGuest || !creator) { onGuestModalOpen(); return; }
    // Open the Moments Messenger and then create/select the chat
    openMomentsMessenger();
    // The messageCreator function will handle selecting the chat and navigating if needed
    await messageCreator({ userId: creator._id as string });
  }, [isUserGuest, creator, onGuestModalOpen, messageCreator]);

  const handleGiftOpen = useCallback((giftType: string, amount: number) => {
    if (isUserGuest) {
      onGuestModalOpen();
      return;
    }
    setSelectedGift({ giftType, amount });
    onMpesaModalOpen();
  }, [isUserGuest, onGuestModalOpen, onMpesaModalOpen]);
 
  const handleFollow = useCallback(() => {
    if (isUserGuest || !creator) { onGuestModalOpen(); return; }
    if (currentUser?._id === creator?._id) {
      toast({ title: "You can't follow yourself.", status: 'info', duration: 2000 });
      return;
    }
    executeFollow(creator._id as string);
  }, [isUserGuest, creator, currentUser, onGuestModalOpen, toast, executeFollow]);

  const handleProfileUpdate = useCallback((data: { name?: string; username?: string }) => {
    if (!isMyProfile) return;
    executeProfileUpdate(data);
  }, [isMyProfile, executeProfileUpdate]);

  const handleFileUpload = useCallback((
    event: React.ChangeEvent<HTMLInputElement>,
    fieldName: 'avatar' | 'coverPhoto',
    executor: (formData: FormData) => void
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append(fieldName, file);
    executor(formData);
  }, []);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => handleFileUpload(e, 'avatar', executeAvatarUpload);

  // Simplified loading and error states
  if (authStatus === 'PENDING' || (loading && !creator)) {
    return (
      <Box maxW="1280px" mx="auto" px={{ base: 2, md: 4 }}>
        <ProfileHeaderSkeleton />
        <ProfileContentSkeleton />
      </Box>
    );
  }

  if (profileError && !creator) {
    return <Flex justify="center" align="center" h="100vh"><Text color="red.500">{profileError}</Text></Flex>;
  }

  if (!creator) {
    // This case handles when a user is not found (e.g., 404) but an error wasn't thrown to the top level.
    return <Flex justify="center" align="center" h="100vh"><Text>Profile not found.</Text></Flex>;
  }
 
  return (
    <Box bg="gray.50" minH="100vh" w="full" overflowX="hidden">
      <Box maxW="1280px" mx="auto" px={{ base: 2, md: 4 }}>
        <ProfileHeader
          creator={creator}
          isMyProfile={isMyProfile}
          isFollowing={currentFollowingStatus}
          isUserGuest={isUserGuest}
          allProducts={allProducts}
          isFollowingAction={isFollowingAction}
          isCreatingChat={isCreatingChat}
          isUploadingAvatar={isUploadingAvatar}
          isUpdatingProfile={isUpdatingProfile}
          onFollow={handleFollow}
          onMessage={() => handleMessageCreator()}
          onGiftOpen={handleGiftOpen}
          onGuestAction={onGuestModalOpen}
          onAvatarUpload={handleAvatarUpload}
        />
        <ProfileContent
          creator={creator}
          isMyProfile={isMyProfile}
          moments={creator.moments || []} // This line is correct
          allProducts={allProducts}
          onMessage={handleMessageCreator}
        />
      </Box>
      {/* Modals for guest actions and payments */}
      {isUserGuest && <LoginModal isOpen={isGuestModalOpen} onClose={onGuestModalClose} />}
      {selectedGift && (
        <MpesaModal
          isOpen={isMpesaModalOpen}
          onClose={onMpesaModalClose}
          giftType={selectedGift.giftType}
          amount={selectedGift.amount}
          currencySymbol={getCurrencyFromPhone(creator.phone || '')} />
      )}
    </Box>
  );
};

export default ProfilePage;

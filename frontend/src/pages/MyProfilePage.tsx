import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Flex, Spinner } from '@chakra-ui/react';

/**
 * This page now serves as a redirect to the user's canonical profile URL.
 * e.g., `/profile/me` will redirect to `/profile/johndoe`.
 * This simplifies logic by using a single `ProfilePage` component for all profiles.
 */
const MyProfilePage: React.FC = () => {
  const { user, authStatus } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (authStatus === 'AUTHENTICATED' && user?.username) {
      navigate(`/profile/${user.username}`, { replace: true });
    } else if (authStatus === 'UNAUTHENTICATED') {
      // If not logged in, redirect to login page
      navigate('/login', { replace: true });
    }
  }, [user, authStatus, navigate]);

  // Show a loader while waiting for auth status to resolve
  if (authStatus === 'PENDING') {
    return <Flex justify="center" align="center" h="100vh"><Spinner size="xl" /></Flex>;
  }

  // Render nothing while redirecting
  return null;
};

export default MyProfilePage;
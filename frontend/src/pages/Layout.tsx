import React from 'react';
import { useLocation } from 'react-router-dom';
import { Container, Box } from '@chakra-ui/react';
import { useAuth } from '../context/AuthContext'; // Import useAuth

const Layout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const { authStatus } = useAuth(); // Get authStatus from AuthContext

  if (authStatus === 'PENDING') {
    return null; // Or a loading spinner
  }

  // Pages that should be full-width
  if (['/', '/chats', '/moments', '/creator-dashboard', '/live-setup'].includes(location.pathname)) {
    return <Box w="100%" h="100vh">{children}</Box>;
  }

  // Other pages like login, signup, etc., can be centered
  return <Container maxW="xl" centerContent>{children}</Container>;
};

export default Layout;
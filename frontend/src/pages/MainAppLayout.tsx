import React, { useMemo, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Box, Flex, VStack, useToast } from '@chakra-ui/react';
import IconSidebar from '../components/IconSidebar';
import PageHeader from '../components/PageHeader';
import CommentDrawer from '../components/comments/CommentDrawer';
// Removed: import { CommentSystemProvider } from '../context/CommentSystemContext'; // This is already provided in App.tsx
import MomentMessages from '../components/MomentMessages';
import { useChatState } from '../context/ChatProvider';

const SIDEBAR_WIDTH = '80px'; // Increased for a more spacious feel

const MainAppLayout: React.FC = () => {
  console.log('MainAppLayout: Component rendered'); // New log
  const location = useLocation();

  // useMemo will prevent re-calculating the active view on every render unless the path changes.
  const { socket } = useChatState();
  const toast = useToast();
  const activeView = useMemo(() => {
    const pathSegments = [
      { path: '/chats', view: 'chats' },
      { path: '/moments', view: 'moments' },
      { path: '/wallet', view: 'wallet' },
      { path: '/profile', view: 'profile' },
      { path: '/settings', view: 'settings' },
      { path: '/contacts', view: 'contacts' },
      { path: '/activity', view: 'activity' },
      { path: '/creator-dashboard', view: 'dashboard' },
      { path: '/admin-dashboard', view: 'admin' },
      { path: '/shop', view: 'shop' },
    ];

    // Find the first segment that matches the current pathname
    const currentView = pathSegments.find(segment => location.pathname.startsWith(segment.path));

    return currentView ? currentView.view : 'chats'; // Default to 'chats'
  }, [location.pathname]);

  const isChatPage = activeView === 'chats';
  const showHeader = activeView !== 'moments';

  // Listen for global announcements
  useEffect(() => {
    if (!socket) return;

    const handleAnnouncement = (data: { message: string }) => {
      toast({
        title: 'Announcement',
        description: data.message,
        status: 'info',
        duration: 9000,
        isClosable: true,
        position: 'top-right',
      });
    };

    socket.on('new-announcement', handleAnnouncement);
    return () => { socket.off('new-announcement', handleAnnouncement); };
  }, [socket, toast]);

  return (
    // Removed: <CommentSystemProvider> - This is already provided in App.tsx
      <Box w="100vw" h="100vh" bg="gray.50">
        <VStack
          h="100%"
          w="100%"
          spacing={0}
          align="stretch"
          boxSizing="border-box" // Ensure padding is included in the dimensions
        >
          {showHeader && <PageHeader />}
          <Flex flex="1" minH="0">
            {/* Sidebar */}
            <Box w={SIDEBAR_WIDTH} flexShrink={0} zIndex={20}>
              <IconSidebar activeView={activeView} />
            </Box>

            {/* Main Content */}
            <Box flex="1" overflow="hidden">
              <Outlet />
            </Box>

            {/* These panels will only render if their respective contexts say they are open */}
            <CommentDrawer />
            <MomentMessages />
          </Flex>
        </VStack>
      </Box>
    // Removed: </CommentSystemProvider>
  );
};

export default MainAppLayout;

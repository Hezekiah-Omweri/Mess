import React, { useRef } from 'react';
import {
  Box,
  VStack,
  HStack,
  Heading,
  IconButton,
  useColorModeValue,
} from '@chakra-ui/react';
import { CloseIcon } from '@chakra-ui/icons';
import { useCommentSystemContext } from '../../context/CommentSystemContext';
import { useAuth } from '../../hooks/useAuth';
import CommentList from './CommentList';
import CommentModals from './CommentModals';
import CommentSkeleton from './CommentSkeleton';
import ChatInput from '../chat/ChatInput'; // Import the shared ChatInput component

const CommentDrawer: React.FC = () => {
  console.log('CommentDrawer: Component mounted/rendered'); // New log
  const {
    isCommentsOpen,
    closeComments,
    activeMoment,
    comments,
    loading: loadingComments, // Use loading state from context
    isPosting,
    handlePostComment,
  } = useCommentSystemContext();
  const { user } = useAuth();
  const commentsContainerRef = useRef<HTMLDivElement>(null);
  const cancelRef = React.useRef<HTMLButtonElement>(null);

  console.log('CommentDrawer: isCommentsOpen', isCommentsOpen);
  console.log('CommentDrawer: activeMoment', activeMoment);

  if (!isCommentsOpen || !activeMoment) {
    return null;
  }

  const bgColor = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  return (
    <Box
      position="fixed"
      top="0"
      right="0"
      w="380px"
      h="100%"
      bg="white" // Explicitly set background to white
      boxShadow="0 0 10px rgba(0, 0, 0, 0.2)" // Explicitly set a stronger box-shadow
      transform={isCommentsOpen ? 'translateX(0)' : 'translateX(100%)'}
      transition="transform 0.3s ease-in-out"
      zIndex="1400"
      display="flex"
      flexDirection="column"
      borderLeft="1px solid" // Add a visible left border
      borderColor="gray.200"
    >
      <HStack justify="space-between" p={3} borderBottomWidth="1px" borderColor={borderColor}>
        <Heading size="sm">Comments ({comments.length})</Heading>
        <IconButton
          aria-label="Close comments"
          icon={<CloseIcon />}
          size="sm"
          variant="ghost"
          onClick={closeComments}
        />
      </HStack>

      <VStack ref={commentsContainerRef} flex="1" overflowY="auto" p={3} spacing={4} align="stretch">
        {loadingComments ? (
          <VStack spacing={5} align="stretch" pb={4}>
            <CommentSkeleton />
            <CommentSkeleton />
          </VStack>
        ) : (
          <CommentList />
        )}
      </VStack>

      {/* Only show the input if the user is logged in */}
      {user && (
        <Box p={2} borderTopWidth="1px" borderColor={borderColor}>
          <ChatInput
            onSendMessage={(msg) => handlePostComment(msg)}
            isSending={isPosting}
            showAttachButton={false} // Keep the UI clean for comments
          />
        </Box>
      )}
      {/* Add modals for edit/delete functionality */}
      <CommentModals cancelRef={cancelRef} />
    </Box>
  );
};

export default CommentDrawer;
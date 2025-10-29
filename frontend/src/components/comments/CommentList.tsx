import React from 'react';
import { VStack, Text } from '@chakra-ui/react';
import { useAuth } from '../../hooks/useAuth';
import CommentThread from './CommentThread';
import PinnedComment from './PinnedComment';
import { useCommentSystemContext } from '../../context/CommentSystemContext';

const CommentList: React.FC = () => {
  const {
    activeMoment, comments, pinnedComment
  } = useCommentSystemContext();
  const { user } = useAuth();
  const isCreator = user?._id === activeMoment?.creator._id;

  if (comments.length === 0 && !pinnedComment) {
    return <Text color="gray.500" textAlign="center" pt={8}>No comments yet. Be the first!</Text>;
  }

  return (
    <VStack spacing={5} align="stretch" pb={4}>
      {pinnedComment && (
        <PinnedComment
          comment={pinnedComment}
          isCreator={isCreator}
        />
      )}
      {comments.map((comment) => (
        <CommentThread
          key={comment._id}
          comment={comment}
          isCreator={isCreator} // isCreator is still useful here
        />
      ))}
    </VStack>
  );
};

export default CommentList;
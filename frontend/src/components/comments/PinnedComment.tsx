import React from 'react';
import { Box } from '@chakra-ui/react';
import { Comment } from '../../types';
import CommentItem from './CommentItem';

interface PinnedCommentProps {
  comment: Comment;
  isCreator: boolean;
}

const PinnedComment: React.FC<PinnedCommentProps> = ({ comment, isCreator }) => {
  return (
    <Box borderBottomWidth="1px" pb={4} mb={4} borderColor="purple.200">
      <CommentItem
        comment={comment}
        isPinned={true}
        isCreator={isCreator}
      />
    </Box>
  );
};

export default PinnedComment;
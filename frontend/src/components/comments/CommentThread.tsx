import React, { useCallback } from 'react';
import { VStack } from '@chakra-ui/react';
import { Comment } from '../../types';
import { useCommentSystemContext } from '../../context/CommentSystemContext';
import CommentItem from './CommentItem';
import ReplyInput from './ReplyInput';

interface CommentThreadProps {
  comment: Comment;
  isCreator: boolean;
}

const CommentThread: React.FC<CommentThreadProps> = ({ comment, isCreator }) => {
  const {
    replyingTo, isPosting, handlePostComment
  } = useCommentSystemContext();

  const handleReplyPost = useCallback((message: string) => {
    handlePostComment(message, comment._id);
  }, [handlePostComment, comment._id]);

  return (
    <VStack align="stretch" spacing={3}>
      <CommentItem
        comment={comment}
        isPinned={false} // Pin status is handled for the pinned comment separately
        isCreator={isCreator}
      />
      {comment.replies && comment.replies.length > 0 && (
        <VStack pl={16} align="stretch" spacing={3}>
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply._id}
              comment={reply}
              isReply
              isPinned={false}
              isCreator={isCreator}
            />
          ))}
        </VStack>
      )}
      {replyingTo === comment._id && (
        <ReplyInput commenterName={comment.commenter.name} onPost={handleReplyPost} isPosting={isPosting} />
      )}
    </VStack>
  );
};

export default CommentThread;
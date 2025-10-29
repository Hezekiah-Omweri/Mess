import React from 'react';
import { HStack, Button, IconButton, Text } from '@chakra-ui/react';
import { FaHeart } from 'react-icons/fa';

interface CommentActionsProps {
  isReply: boolean;
  isLiked: boolean;
  likesCount: number;
  onReplyClick: () => void;
  onLikeClick: () => void;
}

const CommentActions: React.FC<CommentActionsProps> = ({
  isReply,
  isLiked,
  likesCount,
  onReplyClick,
  onLikeClick,
}) => {
  return (
    <HStack spacing={3} color="gray.500" fontSize="xs">
      {!isReply && (
        <Button variant="link" size="xs" colorScheme="gray" onClick={onReplyClick}>
          Reply
        </Button>
      )}
      <HStack spacing={1} alignItems="center">
        <IconButton
          aria-label="Like comment"
          icon={<FaHeart />}
          variant="ghost"
          size="xs"
          color={isLiked ? 'red.500' : 'gray.500'}
          onClick={onLikeClick}
        />
        {likesCount > 0 && <Text fontSize="xs">{likesCount}</Text>}
      </HStack>
    </HStack>
  );
};

export default CommentActions;
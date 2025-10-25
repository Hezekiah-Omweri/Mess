import React, { useCallback, useState, useEffect } from 'react';
import {
  HStack,
  Avatar,
  VStack,
  Text,
  Badge,
  Button,
  Link as ChakraLink,
} from '@chakra-ui/react';
import { FaThumbtack } from 'react-icons/fa';
import { Comment } from '../../types';
import { formatDistanceToNow } from 'date-fns';
import CommentActions from './CommentActions';
import { Link as RouterLink } from 'react-router-dom';
import CommentMenu from './CommentMenu';
import { useCommentSystemContext } from '../../context/CommentSystemContext';
import { useAuth } from '../../hooks/useAuth';

interface CommentItemProps {
  comment: Comment;
  isReply?: boolean;
  isPinned: boolean;
  isCreator: boolean;
}

const CommentItem: React.FC<CommentItemProps> = React.memo(({ comment, isReply = false, isPinned, isCreator }) => {
  const { user } = useAuth();
  const { handleReplyClick, handleLikeComment, handlePinComment, handleEditClick, handleDeleteClick, likedComments } = useCommentSystemContext();
  const isCommentOwner = user?._id === comment.commenter._id;
  const canDelete = isCommentOwner || isCreator;

  // Local state for optimistic UI updates on likes
  const [isLiked, setIsLiked] = useState(likedComments.has(comment._id));
  const [likesCount, setLikesCount] = useState(comment.likes?.length || 0);

  useEffect(() => {
    // Sync local state if props change from context or parent
    setIsLiked(likedComments.has(comment._id));
    setLikesCount(comment.likes?.length || 0);
  }, [likedComments, comment.likes, comment._id]);

  const onReply = useCallback(() => {
    handleReplyClick(comment._id, comment.commenter.name);
  }, [handleReplyClick, comment._id, comment.commenter.name]);

  const onLike = useCallback(() => {
    // Optimistically update local state
    setIsLiked(prev => !prev);
    setLikesCount(prev => (isLiked ? prev - 1 : prev + 1));
    handleLikeComment(comment._id);
  }, [handleLikeComment, comment._id, isLiked]);

  const onPin = useCallback(() => {
    handlePinComment(comment._id);
  }, [handlePinComment, comment._id]);

  const onEdit = useCallback(() => {
    handleEditClick(comment._id, comment.content);
  }, [handleEditClick, comment._id, comment.content]);

  const onDelete = useCallback(() => {
    handleDeleteClick(comment._id);
  }, [handleDeleteClick, comment._id]);

  return (
    <HStack align="start" spacing={3} w="full">
      <ChakraLink as={RouterLink} to={`/profile/${comment.commenter.username}`} _hover={{ opacity: 0.8 }}>
        <Avatar size={isReply ? "xs" : "sm"} name={comment.commenter.name} src={comment.commenter.avatar} />
      </ChakraLink>
      <VStack align="start" spacing={1} flex={1}>
        <HStack align="center" spacing={2}>
          <ChakraLink as={RouterLink} to={`/profile/${comment.commenter.username}`} _hover={{ textDecoration: 'underline' }} fontWeight="bold" fontSize={isReply ? "xs" : "sm"}>
            {comment.commenter.name}
          </ChakraLink>
          {isPinned && (
            <Badge colorScheme="purple" fontSize="0.6em" display="flex" alignItems="center"><FaThumbtack style={{ marginRight: '2px' }} /> Pinned</Badge>
          )}
        </HStack>
        <Text fontSize={isReply ? "sm" : "md"}>{comment.content}</Text>
        <HStack spacing={3} color="gray.500" fontSize="xs">
          <Text as="span">{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</Text>
          <CommentActions
            isReply={isReply}
            isLiked={isLiked}
            likesCount={likesCount}
            onReplyClick={onReply}
            onLikeClick={onLike}
          />
          {isCreator && !isReply && (
            <Button variant="link" size="xs" colorScheme="purple" onClick={onPin}>
              {isPinned ? 'Unpin' : 'Pin'}
            </Button>
          )}
        </HStack>
      </VStack>
      <CommentMenu
        isCommentOwner={isCommentOwner}
        canDelete={canDelete}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </HStack>
  );
});

export default CommentItem;
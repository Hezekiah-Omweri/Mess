import { useState, useCallback, useMemo, useEffect } from 'react';
import { useToast } from '@chakra-ui/react';
import { Moment, Comment } from '../types';
import * as api from '../services/api';

// This hook will contain the actual comment system logic
export const useCommentSystem = (moment: Moment | undefined) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPosting, setIsPosting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [pinnedComment, setPinnedComment] = useState<Comment | null>(null);
  const [likedComments, setLikedComments] = useState<Set<string>>(new Set());

  // State for modals and actions
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null);
  const [editedContent, setEditedContent] = useState('');

  const toast = useToast();

  const fetchComments = useCallback(async () => {
    if (!moment?._id) return;
    setLoading(true);
    try {
      const fetchedComments = await api.fetchCommentsForMoment(moment._id);
      setComments(fetchedComments);
      // Logic to handle pinned comment and liked status
      const pinned = fetchedComments.find(c => c._id === moment.pinnedCommentId);
      setPinnedComment(pinned || null);
      const liked = new Set(fetchedComments.filter(c => c.isLiked).map(c => c._id));
      setLikedComments(liked);
    } catch (error) {
      toast({
        title: 'Error fetching comments',
        description: 'Could not load comments for this moment.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
    setLoading(false);
  }, [moment?._id, moment?.pinnedCommentId, toast]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handlePostComment = useCallback(async (text: string, parentId?: string) => {
    if (!moment?._id) return;
    setIsPosting(true);
    try {
      const newComment = await api.addCommentToMoment({ momentId: moment._id, text, parentId });
      setComments(prev => [...prev, newComment]);
      setReplyingTo(null); // Close reply input after posting
    } catch (error) {
      toast({
        title: 'Error posting comment',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
    setIsPosting(false);
  }, [moment?._id, toast]);

  const handleLikeComment = useCallback(async (commentId: string) => {
    if (!moment?._id) return;
    // Optimistic update
    setLikedComments(prev => {
      const newSet = new Set(prev);
      if (newSet.has(commentId)) {
        newSet.delete(commentId);
      } else {
        newSet.add(commentId);
      }
      return newSet;
    });
    try {
      await api.likeComment({ momentId: moment._id, commentId });
    } catch (error) {
      // Revert optimistic update on error
      setLikedComments(prev => {
        const newSet = new Set(prev);
        if (newSet.has(commentId)) newSet.delete(commentId); else newSet.add(commentId);
        return newSet;
      });
      toast({
        title: 'Error liking comment',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  }, [moment?._id, toast]);

  const handleReplyClick = useCallback((commentId: string, commenterName: string) => {
    setReplyingTo(prev => (prev === commentId ? null : commentId));
  }, []);

  const handlePinComment = useCallback(async (commentId: string) => {
    if (!moment?._id) return;
    try {
      const isCurrentlyPinned = pinnedComment?._id === commentId;
      const apiCall = isCurrentlyPinned ? api.unpinComment : api.pinComment;
      const { pinnedCommentId } = await apiCall({ momentId: moment._id, commentId });
      const newPinnedComment = comments.find(c => c._id === pinnedCommentId) || null;
      setPinnedComment(newPinnedComment);
    } catch (error) {
      toast({ title: 'Error pinning comment', status: 'error' });
    }
  }, [moment?._id, toast, comments, pinnedComment]);

  // Edit Modal Logic
  const handleEditClick = useCallback((commentId: string, content: string) => {
    setEditingCommentId(commentId);
    setEditedContent(content);
  }, []);

  const onEditModalClose = useCallback(() => {
    setEditingCommentId(null);
    setEditedContent('');
  }, []);

  const handleUpdateComment = useCallback(async () => {
    if (!editingCommentId || !moment?._id) return;
    setIsUpdating(true);
    try {
      const updatedComment = await api.updateComment({ momentId: moment._id, commentId: editingCommentId, text: editedContent });
      setComments(prev => prev.map(c => c._id === editingCommentId ? updatedComment : c));
      onEditModalClose();
    } catch (error) {
      toast({ title: 'Error updating comment', status: 'error' });
    }
    setIsUpdating(false);
  }, [editingCommentId, editedContent, moment?._id, onEditModalClose, toast]);

  // Delete Alert Logic
  const handleDeleteClick = useCallback((commentId: string) => {
    setDeletingCommentId(commentId);
  }, []);

  const onDeleteAlertClose = useCallback(() => {
    setDeletingCommentId(null);
  }, []);

  const confirmDeleteComment = useCallback(async () => {
    if (!deletingCommentId || !moment?._id) return;
    setIsDeleting(true);
    try {
      await api.deleteComment({ momentId: moment._id, commentId: deletingCommentId });
      setComments(prev => prev.filter(c => c._id !== deletingCommentId));
      onDeleteAlertClose();
    } catch (error) {
      toast({ title: 'Error deleting comment', status: 'error' });
    }
    setIsDeleting(false);
  }, [deletingCommentId, moment?._id, onDeleteAlertClose, toast]);

  const contextValue = useMemo(() => ({
    moment,
    comments,
    pinnedComment,
    loading,
    isPosting,
    isUpdating,
    isDeleting,
    likedComments,
    handlePostComment,
    handleLikeComment,
    handleReplyClick,
    replyingTo,
    handlePinComment,
    // Edit Modal
    isEditModalOpen: !!editingCommentId,
    onEditModalClose,
    handleEditClick,
    editedContent,
    setEditedContent,
    handleUpdateComment,
    // Delete Alert
    isDeleteAlertOpen: !!deletingCommentId,
    onDeleteAlertClose,
    handleDeleteClick,
    confirmDeleteComment,
  }), [
    moment, comments, pinnedComment, loading, isPosting, isUpdating, isDeleting, likedComments,
    handlePostComment, handleLikeComment, handleReplyClick, replyingTo, handlePinComment,
    editingCommentId, onEditModalClose, handleEditClick, editedContent, handleUpdateComment,
    deletingCommentId, onDeleteAlertClose, handleDeleteClick, confirmDeleteComment
  ]);

  return contextValue;
};
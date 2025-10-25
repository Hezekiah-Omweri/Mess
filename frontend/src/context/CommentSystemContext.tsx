import React, { createContext, useContext, useState, ReactNode, useCallback, useMemo, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Moment, Comment } from '../types';
import { useApiRequest } from '../hooks/useApiRequest';
import * as api from '../services/api';

interface CommentSystemContextType {
  isCommentsOpen: boolean;
  activeMoment: Moment | null;
  comments: Comment[];
  pinnedComment: Comment | null;
  replyingTo: string | null;
  loading: boolean;
  isPosting: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  likedComments: Set<string>;
  isEditModalOpen: boolean;
  isDeleteAlertOpen: boolean;
  editedContent: string;
  openComments: (moment: Moment) => void;
  closeComments: () => void;
  setComments: React.Dispatch<React.SetStateAction<Comment[]>>;
  addComment: (comment: Comment) => void;
  handlePostComment: (content: string, parentId?: string) => Promise<void>;
  handleReplyClick: (commentId: string, commenterName: string) => void;
  handleLikeComment: (commentId: string) => void;
  handlePinComment: (commentId: string) => void;
  handleEditClick: (commentId: string, content: string) => void;
  handleDeleteClick: (commentId: string) => void;
  handleUpdateComment: () => void;
  confirmDeleteComment: () => void;
  onEditModalClose: () => void;
  onDeleteAlertClose: () => void;
  setEditedContent: React.Dispatch<React.SetStateAction<string>>;
}

const CommentSystemContext = createContext<CommentSystemContextType | undefined>(undefined);

export const CommentSystemProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [activeMoment, setActiveMoment] = useState<Moment | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [pinnedComment, setPinnedComment] = useState<Comment | null>(null);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [likedComments, setLikedComments] = useState<Set<string>>(new Set());
  const [commentToDelete, setCommentToDelete] = useState<string | null>(null);
  const [commentToEdit, setCommentToEdit] = useState<string | null>(null);
  const [editedContent, setEditedContent] = useState('');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const location = useLocation();

  const handleFetchSuccess = useCallback((data: Comment[]) => {
    const currentMoment = activeMoment;

    const commentsMap = new Map<string, Comment>();
    const topLevelComments: Comment[] = [];

    data.forEach(comment => {
      commentsMap.set(comment._id, { ...comment, replies: [] });
    });

    data.forEach(comment => {
      if (comment.parent) {
        const parentId = typeof comment.parent === 'object' && comment.parent !== null ? comment.parent._id : comment.parent;
        const parentComment = commentsMap.get(parentId);
        if (parentComment) {
          parentComment.replies?.push(commentsMap.get(comment._id)!);
        }
      } else {
        topLevelComments.push(commentsMap.get(comment._id)!);
      }
    });

    let pinned: Comment | null = null;
    let finalComments: Comment[] = [];

    if (currentMoment?.pinnedCommentId) {
      pinned = topLevelComments.find((c: Comment) => c._id === currentMoment.pinnedCommentId) || null;
      finalComments = topLevelComments.filter((c: Comment) => c._id !== currentMoment.pinnedCommentId);
    } else {
      finalComments = topLevelComments;
    }

    setPinnedComment(pinned);
    setComments(finalComments);
  }, [activeMoment]);

  const { execute: fetchComments, loading } = useApiRequest(api.fetchCommentsForMoment, {
    onSuccess: handleFetchSuccess
  });

  const addComment = (newComment: Comment) => {
    setComments(prevComments => {
      if (newComment.parent) {
        return prevComments.map(comment => {
          if (comment._id === newComment.parent) {
            const updatedReplies = [...(comment.replies || []), newComment];
            return { ...comment, replies: updatedReplies };
          }
          return comment;
        });
      }
      return [...prevComments, newComment];
    });
  };

  const { execute: postComment, loading: isPosting } = useApiRequest(api.addCommentToMoment, {
    onSuccess: (newComment: Comment) => {
      addComment(newComment);
      if (replyingTo) setReplyingTo(null);
    }
  });

  const { execute: likeComment } = useApiRequest(api.likeComment);

  const { execute: pinComment } = useApiRequest(api.pinComment, {
    onSuccess: () => {
      if (activeMoment?._id) {
        fetchComments(activeMoment._id);
      }
    }
  });

  const { execute: updateComment, loading: isUpdating } = useApiRequest(api.updateComment, {
    onSuccess: () => {
      if (activeMoment?._id) {
        fetchComments(activeMoment._id);
      }
      onEditModalClose();
    }
  });

  const { execute: deleteComment, loading: isDeleting } = useApiRequest(api.deleteComment, {
    onSuccess: () => {
      if (activeMoment?._id) {
        fetchComments(activeMoment._id);
      }
      onDeleteAlertClose();
    }
  });

  const openComments = useCallback((moment: Moment) => {
    setActiveMoment(moment);
    setIsCommentsOpen(true);
    setComments([]);
    setPinnedComment(null);
    if (!moment?._id) {
      console.error("openComments called with an invalid moment object:", moment);
      return;
    }
    fetchComments(moment._id);
  }, [fetchComments]);

  const closeComments = useCallback(() => {
    setIsCommentsOpen(false);
    setActiveMoment(null);
    setComments([]);
    setPinnedComment(null);
    setReplyingTo(null);
  }, []);

  useEffect(() => {
    const isMomentsRelatedPage = location.pathname.startsWith('/moments') || location.pathname.startsWith('/moment/');
    if (!isMomentsRelatedPage && isCommentsOpen) {
      closeComments();
    }
  }, [location.pathname, isCommentsOpen, closeComments]);

  const handlePostComment = useCallback(async (content: string, parentId?: string) => {
    if (!activeMoment?._id) return;
    await postComment({ momentId: activeMoment._id, text: content, parentId });
  }, [activeMoment, postComment]);

  const handleReplyClick = (commentId: string, commenterName: string) => {
    setReplyingTo(prev => (prev === commentId ? null : commentId));
  };

  const handleLikeComment = (commentId: string) => {
    setLikedComments(prev => {
      const newSet = new Set(prev);
      if (newSet.has(commentId)) newSet.delete(commentId);
      else newSet.add(commentId);
      return newSet;
    });
    if (activeMoment) {
      likeComment({ momentId: activeMoment._id, commentId });
    }
  };

  const handlePinComment = async (commentId: string) => {
    if (!activeMoment) return;
    await pinComment({ momentId: activeMoment._id, commentId });
  };

  const handleEditClick = (commentId: string, content: string) => {
    setCommentToEdit(commentId);
    setEditedContent(content);
    setIsEditModalOpen(true);
  };

  const onEditModalClose = () => {
    setIsEditModalOpen(false);
    setCommentToEdit(null);
    setEditedContent('');
  };

  const handleUpdateComment = async () => {
    if (!commentToEdit || !activeMoment) return;
    await updateComment({ momentId: activeMoment._id, commentId: commentToEdit, text: editedContent });
  };

  const handleDeleteClick = (commentId: string) => {
    setCommentToDelete(commentId);
    setIsDeleteAlertOpen(true);
  };

  const onDeleteAlertClose = () => {
    setIsDeleteAlertOpen(false);
    setCommentToDelete(null);
  };

  const confirmDeleteComment = async () => {
    if (!commentToDelete || !activeMoment) return;
    await deleteComment({ momentId: activeMoment._id, commentId: commentToDelete });
  };

  const value = useMemo(() => ({
    isCommentsOpen, activeMoment, comments, pinnedComment, replyingTo, loading, isPosting, isUpdating, isDeleting, likedComments,
    isEditModalOpen, isDeleteAlertOpen, editedContent,
    openComments, closeComments, setComments, addComment, handlePostComment,
    handleReplyClick, handleLikeComment, handlePinComment, handleEditClick, handleDeleteClick,
    handleUpdateComment, confirmDeleteComment, onEditModalClose, onDeleteAlertClose, setEditedContent
  }), [
    isCommentsOpen, activeMoment, comments, pinnedComment, replyingTo, loading, isPosting, isUpdating, isDeleting, likedComments,
    isEditModalOpen, isDeleteAlertOpen, editedContent, openComments, closeComments, setComments, addComment,
    handlePostComment, handleReplyClick, handleLikeComment, handlePinComment, handleEditClick, handleDeleteClick,
    handleUpdateComment, confirmDeleteComment, onEditModalClose, onDeleteAlertClose, setEditedContent
  ]);

  return <CommentSystemContext.Provider value={value}>{children}</CommentSystemContext.Provider>;
};

export const useCommentSystemContext = () => {
  const context = useContext(CommentSystemContext);
  if (!context) throw new Error('useCommentSystemContext must be used within a CommentSystemProvider');
  return context;
};
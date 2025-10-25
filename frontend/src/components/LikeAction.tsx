import React, { useState } from 'react';
import { Tooltip } from '@chakra-ui/react';
import { FaHeart } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { ActionItem } from './ActionItem';
import { Moment } from '../types';
import { formatCount } from '../utils/format';
import { likeMoment } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useApiRequest } from '../hooks/useApiRequest';

interface LikeActionProps {
  moment: Moment;
  isUserGuest: boolean;
  onGuestAction: () => void;
  likeButtonRef: React.RefObject<HTMLDivElement>;
}

const LikeAction: React.FC<LikeActionProps> = ({ moment, isUserGuest, onGuestAction, likeButtonRef }) => {
  const { user, updateCreatorLikes } = useAuth();
  const [isLiked, setIsLiked] = useState(moment.likes?.includes(user?._id || '') || false);
  const [likesCount, setLikesCount] = useState(moment.likes?.length || 0);

  const { execute: executeLike, loading: isLiking } = useApiRequest(likeMoment, {
    onSuccess: () => {
      setIsLiked(prev => !prev);
      setLikesCount(prev => (isLiked ? prev - 1 : prev + 1));
      updateCreatorLikes(moment.creator._id, !isLiked);
    },
    errorMessage: 'Error liking moment'
  });

  const handleLike = () => {
    if (isUserGuest) {
      onGuestAction();
      return;
    }
    executeLike(moment._id);
  };

  return (
    <Tooltip label="Like" placement="left" hasArrow>
      <motion.div
        key={isLiked ? 'liked' : 'unliked'}
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 0.3 }}
      >
        <ActionItem
          icon={FaHeart}
          ref={likeButtonRef}
          label={formatCount(likesCount)}
          isLoading={isLiking}
          isActive={isLiked}
          activeColor="red.500"
          onClick={handleLike}
        />
      </motion.div>
    </Tooltip>
  );
};

export default LikeAction;
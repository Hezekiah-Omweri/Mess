import React from 'react';
import { Tooltip } from '@chakra-ui/react';
import { FaCommentDots } from 'react-icons/fa';
import { ActionItem } from './ActionItem';
import { Moment } from '../types';
import { formatCount } from '../utils/format';

interface CommentActionProps {
  moment: Moment;
  onCommentClick: () => void;
}

const CommentAction: React.FC<CommentActionProps> = ({ moment, onCommentClick }) => {
  return (
    <Tooltip label="Comments" placement="left" hasArrow>
      <ActionItem
        icon={FaCommentDots}
        label={formatCount(moment.stats?.comments || 0)}
        onClick={onCommentClick}
      />
    </Tooltip>
  );
};

export default CommentAction;
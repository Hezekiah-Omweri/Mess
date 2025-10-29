import React from 'react';
import { Tooltip } from '@chakra-ui/react';
import { FaShare } from 'react-icons/fa';
import { SharePopover } from './SharePopover';
import { ActionItem } from './ActionItem';
import { Moment } from '../types';

interface ShareActionProps {
  moment: Moment;
}

const ShareAction: React.FC<ShareActionProps> = ({ moment }) => {
  return (
    <SharePopover moment={moment}>
      <Tooltip label="Share" placement="left" hasArrow>
        <ActionItem icon={FaShare} />
      </Tooltip>
    </SharePopover>
  );
};

export default ShareAction;
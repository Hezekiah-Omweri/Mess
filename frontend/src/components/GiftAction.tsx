import React from 'react';
import { Tooltip } from '@chakra-ui/react';
import { FaGift } from 'react-icons/fa';
import { GiftPopover } from './GiftPopover';
import { ActionItem } from './ActionItem';
import { Moment } from '../types';
import { formatCount } from '../utils/format';

interface GiftActionProps {
  moment: Moment;
  onGiftOpen: (giftType: string, amount: number) => void;
  isUserGuest: boolean;
  onGuestAction: () => void;
}

const GiftAction: React.FC<GiftActionProps> = ({ moment, onGiftOpen, isUserGuest, onGuestAction }) => {
  return (
    <GiftPopover moment={moment} onGiftOpen={onGiftOpen} isUserGuest={isUserGuest} onGuestAction={onGuestAction}>
      <Tooltip label="Send Gift" placement="left" hasArrow>
        <ActionItem
          icon={FaGift}
          label={formatCount(moment.giftsReceived || 0)}
        />
      </Tooltip>
    </GiftPopover>
  );
};

export default GiftAction;
import React from 'react';
import { Tooltip } from '@chakra-ui/react';
import { FaShoppingBag } from 'react-icons/fa';
import { ShopPopover } from './ShopPopover';
import { ActionItem } from './ActionItem';
import { Moment } from '../types';
import { formatCount } from '../utils/format';

interface ShopActionProps {
  moment: Moment;
  handleChatToBuy: (productName: string) => void;
  isUserGuest: boolean;
  onGuestAction: () => void;
  isCreatingChat: boolean;
}

const ShopAction: React.FC<ShopActionProps> = ({ moment, handleChatToBuy, isUserGuest, onGuestAction, isCreatingChat }) => {
  return (
    <ShopPopover moment={moment} handleChatToBuy={handleChatToBuy} isUserGuest={isUserGuest} onGuestAction={onGuestAction}>
      <Tooltip label="Shop" placement="left" hasArrow>
        <ActionItem
          isLoading={isCreatingChat}
          icon={FaShoppingBag}
          label={formatCount(moment.products?.length || 0)}
        />
      </Tooltip>
    </ShopPopover>
  );
};

export default ShopAction;
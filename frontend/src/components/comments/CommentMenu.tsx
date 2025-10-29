import React from 'react';
import {
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  IconButton,
} from '@chakra-ui/react';
import { BsThreeDotsVertical } from 'react-icons/bs';

interface CommentMenuProps {
  isCommentOwner: boolean;
  canDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

const CommentMenu: React.FC<CommentMenuProps> = ({
  isCommentOwner,
  canDelete,
  onEdit,
  onDelete,
}) => {
  // Don't render the menu if there are no actions to show
  if (!isCommentOwner && !canDelete) {
    return null;
  }

  return (
    <Menu>
      <MenuButton as={IconButton} aria-label="Options" icon={<BsThreeDotsVertical />} variant="ghost" size="sm" />
      <MenuList>
        {isCommentOwner && <MenuItem onClick={onEdit}>Edit</MenuItem>}
        {canDelete && <MenuItem color="red.500" onClick={onDelete}>Delete</MenuItem>}
      </MenuList>
    </Menu>
  );
};

export default CommentMenu;
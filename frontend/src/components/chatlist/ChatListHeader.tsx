import React from 'react';
import { Box, HStack, Text, IconButton, Menu, MenuButton, MenuList, MenuItem, Tooltip, Icon } from '@chakra-ui/react';
import { ChatIcon } from '@chakra-ui/icons';
import { BsThreeDotsVertical, BsStar, BsGear } from 'react-icons/bs';

interface ChatListHeaderProps {
  onNewGroup: () => void;
  onNewChat: () => void; // Added for starting a 1-on-1 chat
  onNewCommunity: () => void;
  onShowComingSoon: (feature: string) => void;
  onNavigate: (path: string) => void;
  onLogout: () => void;
}

const OptionsMenu: React.FC<Pick<ChatListHeaderProps, 'onNewGroup' | 'onNewCommunity' | 'onShowComingSoon' | 'onNavigate' | 'onLogout'>> = ({
  onNewGroup,
  onNewCommunity,
  onShowComingSoon,
  onNavigate,
  onLogout,
}) => (
  <Menu>
    <MenuButton
      as={IconButton}
      aria-label="Options"
      icon={<BsThreeDotsVertical />}
      variant="ghost"
      size="sm"
      color="#54656f"
      _hover={{ bg: 'rgba(255,255,255,0.5)' }}
    />
    <MenuList bg="white" border="1px solid #e9edef" borderRadius="md" py={2} minW="180px">
      <MenuItem onClick={onNewGroup} _hover={{ bg: '#f5f6f6' }}>New Group</MenuItem>
      <MenuItem onClick={onNewCommunity} _hover={{ bg: '#f5f6f6' }}>New Community</MenuItem>
      <MenuItem 
        icon={<BsStar />} 
        onClick={() => onShowComingSoon('Starred Messages')} 
        _hover={{ bg: '#f5f6f6' }}
      >
        Starred Messages
      </MenuItem>
      <MenuItem icon={<BsGear />} onClick={() => onNavigate('/settings')} _hover={{ bg: '#f5f6f6' }}>Settings</MenuItem>
      <MenuItem onClick={onLogout} _hover={{ bg: '#f5f6f6' }}>Logout</MenuItem>
    </MenuList>
  </Menu>
);

const ChatListHeader: React.FC<ChatListHeaderProps> = ({
  onNewGroup,
  onNewChat,
  onNewCommunity,
  onShowComingSoon,
  onNavigate,
  onLogout,
}) => {
  return (
    <Box
      h="60px"
      px={4}
      display="flex"
      w="100%"
      justifyContent="space-between"
      alignItems="center"
      bg="#f0f2f5"
      borderBottom="1px solid #e9edef"
    >
      <Text fontSize="xl" fontWeight="bold" color="#111b21">
        Chats
      </Text>
      <HStack spacing={1}>
        <Tooltip label="New Chat" fontSize="xs" bg="gray.600" hasArrow>
          <IconButton
            aria-label="New chat"
            icon={<ChatIcon />}
            variant="ghost"
            size="sm"
            color="#54656f"
            onClick={onNewChat}
            _hover={{ bg: 'rgba(255,255,255,0.5)' }}
          />
        </Tooltip>
        <OptionsMenu
          onNewGroup={onNewGroup}
          onNewCommunity={onNewCommunity}
          onShowComingSoon={onShowComingSoon}
          onNavigate={onNavigate}
          onLogout={onLogout}
        />
      </HStack>
    </Box>
  );
};

export default ChatListHeader;
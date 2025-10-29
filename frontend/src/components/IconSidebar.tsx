import React from 'react';
import {
  VStack, IconButton, Tooltip, Box, Menu, MenuButton, MenuList, MenuItem, MenuDivider, useToast, Icon, Avatar, Spacer
} from '@chakra-ui/react';
import { ChatIcon, PhoneIcon, SettingsIcon } from '@chakra-ui/icons';
import { useNavigate } from 'react-router-dom';
import { FaRegCompass, FaUserShield, FaUser, FaComment, FaRegComment, FaBell, FaQuestionCircle, FaSignOutAlt, FaShoppingBag } from 'react-icons/fa';
import { useAuth } from '../hooks/useAuth';
import WalletIcon from './WalletIcon'; // Centralized payment feature icon

interface IconSidebarProps {
  activeView: string;
}

const IconSidebar: React.FC<IconSidebarProps> = ({ activeView }) => {
  const navigate = useNavigate(); // Initialize useNavigate
  const { user, logout } = useAuth();
  const toast = useToast();

  return (
    <VStack
      spacing={0}
      p={0}
      bg="#F8F9FA" // A clean, light gray for a modern look
      h="100%"
      w="80px" // Match the new width from MainAppLayout
      borderRight="1px solid"
      borderColor="gray.200"
      justifyContent="space-between" // Keeps avatar and settings icons at ends
    >
      <Box /> {/* Empty box to push the menu to the bottom */}
      <VStack spacing={4} py={4}> {/* Added padding and spacing for icons */}
        <Tooltip label="Messenger" placement="right">
          <IconButton
            aria-label="Messenger"
            icon={<Icon as={FaRegComment} />}
            onClick={() => navigate('/')}
            variant={activeView === 'chats' ? 'solid' : 'ghost'}
            colorScheme={activeView === 'chats' ? 'purple' : 'gray'}
            color={activeView === 'chats' ? 'white' : 'black'}
            size="lg"
            isRound
          />
        </Tooltip>
        <Tooltip label="Moments" placement="right">
          <IconButton
            aria-label="Moments"
            icon={<Icon as={FaRegCompass} />}
            onClick={() => navigate('/moments')}
            variant={activeView === 'moments' ? 'solid' : 'ghost'}
            colorScheme={activeView === 'moments' ? 'purple' : 'gray'}
            color={activeView === 'moments' ? 'white' : 'black'}
            size="lg"
            isRound
          />
        </Tooltip>
        <Tooltip label="Contacts" placement="right">
          <IconButton
            aria-label="Contacts"
            icon={<PhoneIcon />}
            onClick={() => navigate('/contacts')}
            variant={activeView === 'contacts' ? 'solid' : 'ghost'}
            colorScheme={activeView === 'contacts' ? 'purple' : 'gray'}
            color={activeView === 'contacts' ? 'white' : 'black'}
            size="lg"
            isRound
          />
        </Tooltip>
      </VStack>
      <Tooltip label="SemaPay" placement="right">
        <IconButton
          aria-label="SemaPay"
          icon={<Icon as={WalletIcon} />}
          onClick={() => navigate('/wallet')}
          variant={activeView === 'wallet' ? 'solid' : 'ghost'}
          colorScheme={activeView === 'wallet' ? 'purple' : 'gray'}
          color={activeView === 'wallet' ? 'white' : 'black'}
          size="lg"
          isRound
        />
      </Tooltip>
      <Spacer />

      <VStack spacing={1} pb={4}>
        <Menu placement="right-end">
          <Tooltip label={user?.name || 'Profile'} placement="right">
            <MenuButton
              as={Avatar}
              size="md"
              name={user?.name}
              src={user?.avatar}
              cursor="pointer"
              border="2px solid"
              borderColor="transparent"
              _hover={{ borderColor: 'purple.500' }}
            >
            </MenuButton>
          </Tooltip>
          <MenuList>
            <MenuItem icon={<Icon as={FaUser} />} onClick={() => navigate('/profile/me')}>My Profile</MenuItem>
            {user?.role === 'admin' && (
              <MenuItem icon={<Icon as={FaUserShield} />} onClick={() => navigate('/admin-dashboard')}>Admin Dashboard</MenuItem>
            )}
            {(user?.role === 'creator' || user?.role === 'admin') && (
              <MenuItem icon={<Icon as={FaRegCompass} />} onClick={() => navigate('/creator-dashboard')}>Creator Dashboard</MenuItem>
            )}
            <MenuItem icon={<Icon as={FaShoppingBag} />} onClick={() => navigate('/shop')}>SemaShop</MenuItem>
            {/* SemaPay moved to main navigation column */}
            <MenuItem icon={<Icon as={FaBell} />} onClick={() => toast({ title: 'Coming Soon!', status: 'info' })}>Notifications</MenuItem>
            <MenuItem icon={<Icon as={FaQuestionCircle} />} onClick={() => toast({ title: 'Coming Soon!', status: 'info' })}>Help</MenuItem>
            <MenuItem icon={<Icon as={SettingsIcon} />} onClick={() => navigate('/settings')}>Settings</MenuItem>
            <MenuDivider />
            <MenuItem icon={<Icon as={FaSignOutAlt} color="red.500" />} color="red.500" onClick={logout}>
              Logout
            </MenuItem>
          </MenuList>
        </Menu>
      </VStack>
    </VStack>
  );
};

export default IconSidebar;
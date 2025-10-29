import React from 'react';
import {
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  VStack,
  Text,
  Avatar,
  HStack,
  Box, // Added Box for menu items
} from '@chakra-ui/react';
import { useChatState } from '../../context/ChatProvider';

interface ProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const SideDrawer: React.FC<ProfileDrawerProps> = ({ isOpen, onClose }) => {
  const { user } = useChatState();

  return (
    <Drawer isOpen={isOpen} placement="left" onClose={onClose}>
      <DrawerOverlay />
      <DrawerContent>
        <DrawerCloseButton />
        <DrawerHeader borderBottomWidth="1px">
          <VStack spacing={3} align="center">
            <Avatar name={user?.name} src={user?.avatar} size="xl" />
            <Text fontWeight="bold" fontSize="xl">{user?.name}</Text>
            <Text fontSize="sm" color="gray.500">Online</Text> {/* Placeholder subheading */}
          </VStack>
        </DrawerHeader>
        <DrawerBody>
          <VStack spacing={1} align="stretch">
            <Box p={2} _hover={{ bg: 'gray.100' }} cursor="pointer">
              <Text>Account</Text>
            </Box>
            <Box p={2} _hover={{ bg: 'gray.100' }} cursor="pointer">
              <Text>Chats</Text>
            </Box>
            <Box p={2} _hover={{ bg: 'gray.100' }} cursor="pointer">
              <Text>Notifications</Text>
            </Box>
            <Box p={2} _hover={{ bg: 'gray.100' }} cursor="pointer">
              <Text>Help</Text>
            </Box>
            <Box p={2} _hover={{ bg: 'gray.100' }} cursor="pointer">
              <Text>Logout</Text>
            </Box>
          </VStack>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
 );
};

export default SideDrawer;

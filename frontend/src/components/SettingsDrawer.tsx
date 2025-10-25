import React from 'react';
import {
  Drawer,
  DrawerOverlay,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  VStack,
  Heading,
  Text,
  Divider,
  HStack,
  IconButton,
  useToast,
  Flex,
  Icon,
} from '@chakra-ui/react';
import { ChevronRightIcon, ArrowBackIcon } from '@chakra-ui/icons';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaComment, FaBell, FaQuestionCircle, FaSignOutAlt } from 'react-icons/fa';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsDrawer: React.FC<SettingsDrawerProps> = ({ isOpen, onClose }) => {
  const { logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    onClose();
    logout();
    navigate('/login');
  };

  const handleNavigate = (path: string) => {
    onClose();
    navigate(path);
  };

  return (
    <Drawer isOpen={isOpen} placement="left" onClose={onClose} size="sm" preserveScrollBarGap>
      <DrawerOverlay />
      <DrawerContent>
        <DrawerHeader bg="#008069" color="white" h="108px" pt="60px">
          <Flex align="center">
            <IconButton
              aria-label="Close settings"
              icon={<ArrowBackIcon />}
              onClick={onClose}
              variant="ghost"
              color="white"
              _hover={{ bg: 'rgba(255,255,255,0.1)' }}
              mr={4}
            />
            <Heading size="md">Settings</Heading>
          </Flex>
        </DrawerHeader>
        <DrawerBody p={0}>
          <VStack divider={<Divider />} spacing={0} align="stretch" p={4}>
            <HStack py={3} _hover={{ bg: 'gray.100' }} borderRadius="md" cursor="pointer" onClick={() => handleNavigate('/settings/account')}>
              <Icon as={FaUser} w={5} h={5} color="gray.500" mr={3} />
              <Text flex="1">Account</Text>
              <ChevronRightIcon />
            </HStack>
            <HStack py={3} _hover={{ bg: 'gray.100' }} borderRadius="md" cursor="pointer" onClick={() => handleNavigate('/settings/privacy')}>
              <Icon as={FaComment} w={5} h={5} color="gray.500" mr={3} />
              <Text flex="1">Privacy</Text>
              <ChevronRightIcon />
            </HStack>
            <HStack py={3} _hover={{ bg: 'gray.100' }} borderRadius="md" cursor="pointer" onClick={() => handleNavigate('/settings/notifications')}>
              <Icon as={FaBell} w={5} h={5} color="gray.500" mr={3} />
              <Text flex="1">Notifications</Text>
              <ChevronRightIcon />
            </HStack>
            <HStack py={3} _hover={{ bg: 'gray.100' }} borderRadius="md" cursor="pointer" onClick={() => handleNavigate('/settings/help')}>
              <Icon as={FaQuestionCircle} w={5} h={5} color="gray.500" mr={3} />
              <Text flex="1">Help</Text>
              <ChevronRightIcon />
            </HStack>
            <HStack py={3} _hover={{ bg: 'gray.100' }} borderRadius="md" cursor="pointer" onClick={handleLogout}>
              <Icon as={FaSignOutAlt} w={5} h={5} color="red.500" mr={3} />
              <Text flex="1" color="red.500">Logout</Text>
            </HStack>
          </VStack>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
};

export default SettingsDrawer;
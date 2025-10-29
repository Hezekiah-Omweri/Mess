import React from 'react';
import {
  VStack,
  Button,
  InputGroup,
  InputLeftElement,
  Input,
  Box,
  Avatar,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  MenuDivider,
  Flex,
  IconButton,
  Tooltip,
  Icon,
  Spacer,
  Text,
} from '@chakra-ui/react';
import { SearchIcon } from '@chakra-ui/icons';
import { useNavigate } from 'react-router-dom';
import { IoPeopleOutline, IoBagOutline, IoVideocamOutline, IoAddOutline, IoPersonOutline, IoSettingsOutline, IoLogOutOutline, IoChatbubbleOutline, IoStarOutline, IoMailOutline, IoNotificationsOutline } from 'react-icons/io5';
import { useChatState } from '../context/ChatProvider';
import { useAuth } from '../hooks/useAuth';

interface MomentsSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  // onUploadClick?: () => void; // No longer needed as it navigates directly
}

const MomentsSidebar: React.FC<MomentsSidebarProps> = ({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  // onUploadClick = () => {}, // No longer needed
}) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { openMomentsMessenger } = useChatState();
  const tabs = ['Following'];
  const isCreatorOrAdmin = user && ['creator', 'admin'].includes(user.role);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <VStack
      w="240px"
      zIndex={20}
      p={{ base: 2, md: 4 }}
      // justifyContent="space-between" // Removed to group items at the top
      align="stretch"
      h="100vh"
    >
      <VStack spacing={2} align="stretch">
        <Button
          variant="ghost"
          colorScheme="gray"
          justifyContent="flex-start"
          onClick={() => navigate('/')}
          leftIcon={<Box w="32px"><Icon as={IoChatbubbleOutline} boxSize={8} /></Box>}
          iconSpacing="20px"
          fontSize="xl"
          fontFamily="body"
        >
          Messenger
        </Button>
        {tabs.map((tab) => (
          <Button
            key={tab}
            variant={'ghost'}
            colorScheme="gray"
            color={activeTab === tab ? 'black' : 'gray.500'}
            justifyContent="flex-start"
            onClick={() => onTabChange(tab)}
            leftIcon={<Box w="32px"><Icon as={IoPeopleOutline} boxSize={8} /></Box>}
            iconSpacing="20px"
            fontSize="xl"
            fontFamily="body"
          >
            {tab}
          </Button>
        ))}
        <Button
          key="SemaShop"
          variant="ghost"
          colorScheme="gray"
          justifyContent="flex-start"
          onClick={() => navigate('/shop')}
          leftIcon={<Box w="32px"><Icon as={IoBagOutline} boxSize={8} /></Box>}
          iconSpacing="20px"
          fontSize="xl"
          fontFamily="body"
        >
          SemaShop
        </Button>
        {isCreatorOrAdmin && (
          <>
            <Button leftIcon={<Box w="32px"><Icon as={IoVideocamOutline} boxSize={8} /></Box>} colorScheme="gray" variant="ghost" onClick={() => navigate('/live-setup')} justifyContent="flex-start" fontSize="xl" fontFamily="body" iconSpacing="20px">LIVE</Button>
            <Button leftIcon={<Box w="32px"><Icon as={IoAddOutline} boxSize={8} /></Box>} variant="ghost" onClick={() => navigate('/create-moment')} justifyContent="flex-start" fontSize="xl" fontFamily="body" iconSpacing="20px">Upload</Button>
          </>
        )}
        <Button leftIcon={<Box w="32px"><Icon as={IoStarOutline} boxSize={8} /></Box>} variant="ghost" justifyContent="flex-start" onClick={() => navigate('/create-ad')} fontSize="xl" fontFamily="body" iconSpacing="20px">
          Ads manager
        </Button>
        <Button leftIcon={<Box w="32px"><Icon as={IoMailOutline} boxSize={8} /></Box>} variant="ghost" justifyContent="flex-start" onClick={openMomentsMessenger} fontSize="xl" fontFamily="body" iconSpacing="20px">Messages</Button>
        {isCreatorOrAdmin && (
          <Button leftIcon={<Box w="32px"><Icon as={IoNotificationsOutline} boxSize={8} /></Box>} variant="ghost" justifyContent="flex-start" onClick={() => navigate('/activity')} fontSize="xl" fontFamily="body" iconSpacing="20px">
            Notifications
          </Button>
        )}
        <Menu placement="top-end">
          <MenuButton as={Button} variant="ghost" w="full" fontFamily="body" fontSize="xl" justifyContent="flex-start"><Flex align="center"><Avatar size="sm" src={user?.avatar} name={user?.name} mr="20px" /><Text isTruncated>{user?.name || 'Profile'}</Text></Flex></MenuButton>
          <MenuList>
            <MenuItem icon={<Icon as={IoPersonOutline} boxSize={8} />} onClick={() => navigate(`/profile/${user?.username}`)}>View Profile</MenuItem>
            <MenuItem icon={<Icon as={IoSettingsOutline} boxSize={8} />} onClick={() => navigate('/settings')}>Settings</MenuItem><MenuDivider /><MenuItem icon={<Icon as={IoLogOutOutline} boxSize={8} />} onClick={handleLogout} color="red.500">Logout</MenuItem></MenuList>
        </Menu>
      </VStack>
    </VStack>
  );
};

export default MomentsSidebar;
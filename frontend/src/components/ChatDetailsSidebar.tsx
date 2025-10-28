import React, { useState, useMemo } from 'react';
import {
  Box,
  VStack,
  HStack,
  Avatar,
  Text,
  IconButton,
  Divider,
  Button,
  Flex,
  useColorModeValue,
  SimpleGrid,
  Badge,
  Switch,
} from '@chakra-ui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { CloseIcon, StarIcon, ChevronRightIcon } from '@chakra-ui/icons';
import { Chat, User, Message } from '../types';
import { useAuth } from '../hooks/useAuth';
import {
  FaSignOutAlt,
} from 'react-icons/fa';
import {
  IoTrashOutline, IoWarningOutline, IoBanOutline, IoPeopleOutline, IoFlashOutline, IoEyeOffOutline,
  IoImagesOutline, IoNotificationsOffOutline, IoStarOutline, IoLockClosedOutline
} from 'react-icons/io5';

interface ChatDetailsSidebarProps {
  chat: Chat;
  messages: Message[];
  onClose: () => void;
}

const MuteSection: React.FC<{ isMuted: boolean; onToggle: (muted: boolean) => void }> = ({ isMuted, onToggle }) => (
  <VStack p={3} align="stretch" spacing={4}>
    <HStack justifyContent="space-between" px={4} py={2}>
      <VStack align="start" spacing={0}>
        <Text fontSize="md" fontWeight="normal" color="black">Mute Notifications</Text>
        <Text fontSize="sm" color="gray.500">
          {isMuted ? "You won't receive notifications." : "You will receive notifications."}
        </Text>
      </VStack>
      <Switch isChecked={isMuted} onChange={(e) => onToggle(e.target.checked)} colorScheme="purple" />
    </HStack>
  </VStack>
);

const InstantMessageSection: React.FC<{ isInstantMode: boolean; onToggle: (isInstant: boolean) => void }> = ({ isInstantMode, onToggle }) => (
  <VStack p={3} align="stretch" spacing={4}>
    <HStack justifyContent="space-between" px={4} py={2}>
      <VStack align="start" spacing={0}>
        <Text fontSize="md" fontWeight="normal" color="black">Instant Messages</Text>
        <Text fontSize="sm" color="gray.500">
          {isInstantMode ? "Messages will disappear after being read." : "Messages will be saved."}
        </Text>
      </VStack>
      <Switch isChecked={isInstantMode} onChange={(e) => onToggle(e.target.checked)} colorScheme="purple" />
    </HStack>
  </VStack>
);

const MediaSection: React.FC<{ messages: Message[] }> = ({ messages }) => {
  const mediaMessages = useMemo(() =>
    messages.filter(m => m.fileUrl && m.fileType?.startsWith('image/')),
    [messages]
  );

  return (
    <VStack p={3} align="stretch">
      <Text fontSize="md" fontWeight="normal" color="black" mb={2} px={4}>Media</Text>
      {mediaMessages.length > 0 ? (
        <SimpleGrid columns={3} spacing={1} px={4}>
          {mediaMessages.map(msg => (
            <Box as="img" key={msg._id} src={msg.fileUrl} alt="Shared media" h="80px" w="full" objectFit="cover" borderRadius="md" bg="gray.200" />
          ))}
        </SimpleGrid>
      ) : (
        <Flex justify="center" align="center" w="full" h="80px" px={4}><Text color="gray.500" fontSize="sm">No images shared yet.</Text></Flex>
      )}
    </VStack>
  );
};

const DangerZoneSection: React.FC<{ isGroupChat: boolean }> = ({ isGroupChat }) => (
  <VStack p={3} align="stretch">
    <Text fontSize="md" fontWeight="normal" color="black" mb={2} px={4}>Danger Zone</Text>
    <Button variant="ghost" justifyContent="flex-start" leftIcon={<IoBanOutline color="black" />} fontWeight="normal" color="black" _hover={{ bg: 'gray.100' }} px={4}>
      Block {isGroupChat ? 'Group' : 'Contact'}
    </Button>
    <Button variant="ghost" justifyContent="flex-start" leftIcon={<IoTrashOutline color="black" />} fontWeight="normal" color="black" _hover={{ bg: 'gray.100' }} px={4}>
      Clear Chat
    </Button>
    {isGroupChat ? (
      <Button variant="ghost" justifyContent="flex-start" leftIcon={<FaSignOutAlt color="black" />} fontWeight="normal" color="black" _hover={{ bg: 'gray.100' }} px={4}>
        Exit Group
      </Button>
    ) : (
      <Button variant="ghost" justifyContent="flex-start" leftIcon={<IoTrashOutline color="black" />} fontWeight="normal" color="black" _hover={{ bg: 'gray.100' }} px={4}>
        Delete Chat
      </Button>
    )}
    <Button variant="ghost" justifyContent="flex-start" leftIcon={<IoWarningOutline color="black" />} fontWeight="normal" color="black" _hover={{ bg: 'gray.100' }} px={4}>
      Report {isGroupChat ? 'Group' : 'Contact'}
    </Button>
  </VStack>
);

const MembersSection: React.FC<{ chat: Chat }> = ({ chat }) => (
  <VStack p={3} align="stretch">
    <Text fontSize="md" fontWeight="normal" color="black" mb={2} px={4}>
      {chat.users.length} Members
    </Text>
    <VStack spacing={3} align="stretch">
      {chat.users.map(member => (
        <HStack key={member._id} px={4} py={2} _hover={{ bg: 'gray.100' }} borderRadius="md">
          <Avatar size="sm" name={member.name} src={member.avatar} />
          <VStack align="start" spacing={0} flex={1}>
            <Text fontWeight="normal" fontSize="sm">{member.name}</Text>
            {member._id === chat.groupAdmin?._id && (
              <Badge colorScheme="purple" fontSize="0.7em">Admin</Badge>
            )}
          </VStack>
        </HStack>
      ))}
    </VStack>
  </VStack>
);

const OverviewSection: React.FC<{ chatName?: string, chatAvatar?: string, description?: string, phoneNumber?: string }> = ({ chatName, chatAvatar, description, phoneNumber }) => (
  <VStack align="center" p={4} w="full" spacing={4}>
    <Avatar size="xl" name={chatName} src={chatAvatar} />
    <VStack spacing={1} align="center" w="full" textAlign="center">
      <Text fontSize="xl" fontWeight="normal" color="black">{chatName}</Text>
      {phoneNumber && (
        <Text fontSize="md" color="gray.600">{phoneNumber}</Text>
      )}
      {description && (
        <Text fontSize="sm" color="gray.500" noOfLines={3} pt={1}>{description}</Text>
      )}
    </VStack>
  </VStack>
);

type ActiveSection = 'media' | 'mute' | 'members' | 'danger' | 'instant';

const DetailPane: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.2, ease: 'easeInOut' }}
    style={{ width: '100%', height: '100%' }}
  >
    {children}
  </motion.div>
);


const ChatDetailsSidebar: React.FC<ChatDetailsSidebarProps> = ({ chat, messages, onClose }) => {
  const { user } = useAuth();
  const [activeSection, setActiveSection] = useState<ActiveSection>('media');
  const [isMuted, setIsMuted] = useState(false); // Local state for mute toggle
  const [isInstantMode, setIsInstantMode] = useState(chat.isInstant || false); // State for instant message mode
  const otherUser = !chat.isGroupChat ? chat.users.find(u => u._id !== user?._id) : null;

  const chatName = otherUser ? otherUser.name : chat.chatName;
  const chatAvatar = otherUser ? otherUser.avatar : chat.chatAvatar;
  const description = otherUser ? otherUser.bio : chat.description;
  const phoneNumber = otherUser ? otherUser.phone : (chat.isCommunityGroup ? chat.communityGroup?.phoneNumber : undefined);

  const headerBgColor = useColorModeValue('gray.100', 'gray.900');

  const renderSection = () => {
    switch (activeSection) {
      case 'media':
        return <MediaSection messages={messages} />;
      case 'mute':
        return <MuteSection isMuted={isMuted} onToggle={setIsMuted} />;
      case 'danger':
        return <DangerZoneSection isGroupChat={chat.isGroupChat} />;
      case 'members':
        return <MembersSection chat={chat} />;
      case 'instant':
        return <InstantMessageSection isInstantMode={isInstantMode} onToggle={setIsInstantMode} />;
      default:
        return <MediaSection messages={messages} />;
    }
  };

  const renderHeader = () => {
    return otherUser ? 'Contact Info' : 'Group Info';
  };

  return (
    <VStack
      as={motion.div}
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
      position="absolute"
      w={{ base: '100%', md: '420px' }}
      h="auto"
      maxH="80vh"
      bg={useColorModeValue('white', 'gray.800')}
      boxShadow="lg"
      borderRadius="lg"
      overflow="hidden"
    >
      {/* Header */}
      <HStack p={3} h="56px" bg={headerBgColor} spacing={3} w="full" justifyContent="space-between">
        <HStack>
          <Text fontWeight="normal" color="black">{renderHeader()}</Text>
        </HStack>
        <IconButton aria-label="Close details" icon={<CloseIcon />} variant="ghost" onClick={onClose} />
      </HStack>

      {/* Top Pane (Overview) */}
      <Box w="full" borderBottomWidth="1px">
        <OverviewSection chatName={chatName} chatAvatar={chatAvatar} description={description} phoneNumber={phoneNumber} />
      </Box>


      {/* Bottom Body with two panes */}
      <HStack flex="1" w="full" align="stretch" overflow="hidden">
        {/* Left Pane (Menu) */}
        <VStack w="180px" borderRightWidth="1px" p={3} spacing={3} align="stretch">
          <Button size="md" fontWeight="normal" justifyContent="flex-start" variant='ghost' leftIcon={<IoImagesOutline size="1.1em" />} onClick={() => setActiveSection('media')}>Media</Button>
          {chat.isGroupChat && (
            <Button size="md" fontWeight="normal" justifyContent="flex-start" variant='ghost' leftIcon={<IoPeopleOutline size="1.1em" />} onClick={() => setActiveSection('members')}>Members</Button>
          )}
          <Button size="md" fontWeight="normal" justifyContent="flex-start" variant='ghost' leftIcon={<IoNotificationsOffOutline size="1.1em" />} onClick={() => setActiveSection('mute')}>Mute</Button>
          <Button size="md" fontWeight="normal" justifyContent="flex-start" variant="ghost" leftIcon={<IoStarOutline size="1.1em" />}>Starred</Button>
          <Button size="md" fontWeight="normal" justifyContent="flex-start" variant="ghost" leftIcon={<IoEyeOffOutline size="1.1em" />} onClick={() => setActiveSection('instant')}>Instant Message</Button>
          <Button size="md" fontWeight="normal" justifyContent="flex-start" variant="ghost" leftIcon={<IoLockClosedOutline size="1.1em" />}>Chat Lock</Button>
          <Button size="md" fontWeight="normal" variant='ghost' justifyContent="flex-start" leftIcon={<IoWarningOutline size="1.1em" />} onClick={() => setActiveSection('danger')}>Danger Zone</Button>
        </VStack>

        {/* Right Pane (Content) */}
        <Box flex="1" position="relative" overflowY="auto">
          <AnimatePresence initial={false} mode="wait">
            <DetailPane key={activeSection}>{renderSection()}</DetailPane>
          </AnimatePresence>
        </Box>
      </HStack>
    </VStack>
  );
};

export default ChatDetailsSidebar;
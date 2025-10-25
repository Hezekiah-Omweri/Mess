import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  VStack,
  Input,
  IconButton,
  HStack,
  Text,
  Avatar,
  InputGroup,
  InputRightElement,
} from '@chakra-ui/react';
import { FaPaperPlane } from 'react-icons/fa';
import { useChatState } from '../context/ChatProvider';
import { useAuth } from '../hooks/useAuth';
import { motion, AnimatePresence } from 'framer-motion';

interface LiveMessage {
  _id: string;
  user: { name: string; avatar?: string };
  content: string;
}

interface LiveChatOverlayProps {
  streamerId: string;
  // `isStreamer` determines if the chat input is shown. Viewers can chat, streamers view.
  isStreamer?: boolean;
}

const LiveChatOverlay: React.FC<LiveChatOverlayProps> = ({ streamerId, isStreamer = false }) => {
  const { socket } = useChatState();
  const { user } = useAuth();
  const [messages, setMessages] = useState<LiveMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (message: LiveMessage & { streamerId: string }) => {
      // Only add the message if it's for the current stream
      if (message.streamerId === streamerId) {
        setMessages(prev => [...prev, message].slice(-30)); // Keep last 30 messages
      }
    };

    socket.on('new-live-chat-message', handleNewMessage);

    return () => {
      socket.off('new-live-chat-message', handleNewMessage);
    };
  }, [socket, streamerId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() && socket && user) {
      const messageToSend = {
        _id: new Date().toISOString(),
        user: { name: user.name, avatar: user.avatar },
        content: newMessage,
      };
      socket.emit('live-chat-message', { streamerId, message: messageToSend });
      setNewMessage('');
    }
  };

  return (
    <Box
      position="absolute"
      bottom="80px"
      left="0"
      w="full"
      h="35%"
      p={4}
      pointerEvents="none"
      display="flex"
      flexDirection="column"
      justifyContent="flex-end"
      bgGradient="linear(to-t, blackAlpha.600, transparent)"
    >
      <VStack ref={messagesEndRef} overflowY="auto" align="start" spacing={2} css={{ '&::-webkit-scrollbar': { display: 'none' } }}>
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div key={msg._id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
              <HStack bg="blackAlpha.500" p={2} borderRadius="md" maxW="300px">
                <Avatar size="xs" name={msg.user.name} src={msg.user.avatar} />
                <Text fontSize="sm" color="white">
                  <Text as="span" fontWeight="bold" mr={2}>{msg.user.name}</Text>
                  {msg.content}
                </Text>
              </HStack>
            </motion.div>
          ))}
        </AnimatePresence>
      </VStack>
      {!isStreamer && (
        <Box as="form" onSubmit={handleSendMessage} mt={4} pointerEvents="auto">
          <InputGroup>
            <Input value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Send a message..." bg="blackAlpha.600" color="white" _placeholder={{ color: 'gray.300' }} borderColor="gray.600" />
            <InputRightElement>
              <IconButton type="submit" aria-label="Send message" icon={<FaPaperPlane />} size="sm" colorScheme="purple" variant="ghost" />
            </InputRightElement>
          </InputGroup>
        </Box>
      )}
    </Box>
  );
};

export default LiveChatOverlay;
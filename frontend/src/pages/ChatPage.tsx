import React from 'react';
import { Flex } from '@chakra-ui/react';
import { useAuth } from '../hooks/useAuth';
import ChatBox from '../components/chat/ChatBox';
import ChatList from '../components/chatlist/ChatList';

const ChatPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <Flex w="100%" h="100vh">
      {user && (
        <>
          <ChatList />
          <ChatBox />
        </>
      )}
    </Flex>
  );
};

export default ChatPage;
import React from 'react';
import { Box, Flex } from '@chakra-ui/react';
import ChatList from '../components/chatlist/ChatList';
import ChatBox from '../components/chat/ChatBox';
import { useChatState } from '../context/ChatProvider';
import PaymentModal from '../components/common/PaymentModal';
import ErrorBoundary from '../components/ErrorBoundary';

const Home = () => {
  const { isPaymentModalOpen, closePaymentModal, groupForPayment } = useChatState();

  return (
    <Flex h="100%" w="100%">
      <ChatList />
      <ChatBox />
      {groupForPayment && (
        <ErrorBoundary componentName="PaymentModal">
          <PaymentModal
            isOpen={isPaymentModalOpen}
            onClose={closePaymentModal}
            groupId={groupForPayment.id}
          />
        </ErrorBoundary>
      )}
    </Flex>
  );
};

export default Home;
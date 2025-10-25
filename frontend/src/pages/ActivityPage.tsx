import React from 'react';
import { Box, Heading, Flex, IconButton, HStack } from '@chakra-ui/react';
import { ArrowBackIcon } from '@chakra-ui/icons'; // Keep HStack for spacing control
import { useNavigate } from 'react-router-dom';
import { useCreatorDashboard } from '../hooks/useCreatorDashboard';
import { useAuth } from '../hooks/useAuth';
import { getCurrencyFromPhone } from '../utils/currency';
import ActivityFeed from './ActivityFeed';
import FullScreenLoader from '../components/FullScreenLoader';

const ActivityPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { giftsReceived, withdrawalRequests, isFetching } = useCreatorDashboard(user);
  const currency = user?.phone ? getCurrencyFromPhone(user.phone) : 'KES';

  if (isFetching) {
    return <FullScreenLoader />;
  }

  return (
    <Flex as="main" direction="column" bg="gray.50" minH="100vh" p={{ base: 4, md: 8 }} align="center">
      <Box w="100%" maxW="900px" mb={8}>
        <Flex justify="space-between" align="center">
          <IconButton
            aria-label="Go back"
            icon={<ArrowBackIcon />}
            onClick={() => navigate(-1)}
            variant="ghost"
          />
          <Heading as="h1" size="lg" color="gray.700" flex="1" ml={4}>
            My Activity
          </Heading>
        </Flex>

        <ActivityFeed
          giftsReceived={giftsReceived}
          withdrawalRequests={withdrawalRequests}
          currency={currency}
        />
      </Box>
    </Flex>
  );
};

export default ActivityPage;
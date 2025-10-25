import React from 'react';
import {
  Box,
  HStack,
  Heading,
  Text,
  Button,
  VStack,
  SimpleGrid,
  Flex,
  IconButton,
} from '@chakra-ui/react';
import { RepeatIcon, ArrowBackIcon } from '@chakra-ui/icons';
import { useAuth } from '../hooks/useAuth'; // Assuming an AuthContext for user info
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api'; // Assuming an API service for backend calls
import { getCurrencyFromPhone, formatCurrency } from '../utils/currency';
import CreateMomentModal from '../components/CreateMomentModal'; // Assuming this component exists
import { useCreatorDashboard } from '../hooks/useCreatorDashboard';
import FinancePanel from './FinancePanel'; // Assuming this path is correct
import CreatorStatsGrid from './CreatorStatsGrid';
import EarningsChart from '../components/EarningsChart'; // Import the new chart component

const CreatorDashboard: React.FC = () => {
  const { user } = useAuth(); // Get user from AuthContext
  const navigate = useNavigate();
  const currency = user?.phone ? getCurrencyFromPhone(user.phone) : 'KES';

  const { totalGifts, communityGroupTotals, earningsData, isFetching, fetchCreatorData } = useCreatorDashboard(user);

  // Re-enable the access check for security.
  if (!user || !['creator', 'admin'].includes(user.role)) {
    return (
      <Box p={8} textAlign="center">
        <Heading>Access Denied</Heading>
        <Text mt={4}>You must be a creator or admin to access this dashboard.</Text>
        <Button mt={6} onClick={() => navigate('/moments')}>
          Back to Moments
        </Button>
      </Box>
    );
  }

  return (
    <Flex as="main" direction="column" bg="gray.50" minH="100vh" p={{ base: 4, md: 8 }} align="center">
      <Box w="100%" maxW="1200px">
        <Button
          leftIcon={<ArrowBackIcon />}
          onClick={() => navigate('/moments')}
          variant="ghost"
          mb={4}
        >
          Back to Moments
        </Button>
        <Flex direction={{ base: 'column', md: 'row' }} justify="space-between" align="center" mb={8}>
          <Heading as="h1" size="xl" color="gray.700">
            Welcome, {user?.name || 'Creator'}!
          </Heading>
          <HStack spacing={4} mt={{ base: 4, md: 0 }}>
            <IconButton
              aria-label="Refresh Dashboard"
              icon={<RepeatIcon />}
              onClick={fetchCreatorData}
              isLoading={isFetching}
              mr={4}
            />
          </HStack>
        </Flex>

        {/* Stats Grid */}
        <CreatorStatsGrid balance={user?.balance || 0} totalGifts={totalGifts} currency={currency} />

        {/* Main content grid */}
        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={8}>
          <FinancePanel
            user={user}
            currency={currency}
            communityGroupTotals={communityGroupTotals}
            onWithdrawalSuccess={fetchCreatorData}
          />
          <Box p={6} shadow="md" borderWidth="1px" borderRadius="lg" bg="white">
            <VStack spacing={4} align="stretch" justify="center" h="100%">
              <Heading size="md">Transaction History</Heading>
              <Text>View a detailed history of all your gifts and withdrawals.</Text>
              <Button colorScheme="purple" onClick={() => navigate('/activity')}>
                View My Activity
              </Button>
            </VStack>
          </Box>
        </SimpleGrid>

        {/* Analytics Graph Section */}
        <Box mt={8} p={6} shadow="md" borderWidth="1px" borderRadius="lg" bg="white">
          <Heading size="md" mb={4}>Growth Analytics</Heading>
          <EarningsChart data={earningsData} />
        </Box>
      </Box>
    </Flex>
  );
};

export default CreatorDashboard;
import React from 'react';
import {
  Box,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Text,
  Badge,
} from '@chakra-ui/react';
import { formatCurrency } from '../utils/currency';

interface Gift {
  _id: string;
  sender: { name: string; avatar: string; };
  value: number;
  createdAt: string;
}

interface WithdrawalRequest {
  _id: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
}

const getStatusBadge = (status: string) => {
  switch (status.toLowerCase()) {
    case 'approved': return <Badge colorScheme="green">Approved</Badge>;
    case 'pending': return <Badge colorScheme="yellow">Pending</Badge>;
    case 'rejected': return <Badge colorScheme="red">Rejected</Badge>;
    default: return <Badge>{status}</Badge>;
  }
};

interface ActivityFeedProps {
  giftsReceived: Gift[];
  withdrawalRequests: WithdrawalRequest[];
  currency: string;
}

const ActivityFeed: React.FC<ActivityFeedProps> = ({
  giftsReceived,
  withdrawalRequests,
  currency,
}) => {
  return (
    <Box p={6} shadow="md" borderWidth="1px" borderRadius="lg" bg="white" gridColumn={{ xl: "span 2" }}>
      <Tabs variant="soft-rounded" colorScheme="purple">
        <TabList>
          <Tab>Recent Gifts</Tab>
          <Tab>Withdrawal History</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>
            {giftsReceived.length === 0 ? (
              <Text>No gifts received yet.</Text>
            ) : (
              <Table variant="simple" size="sm">
                <Thead>
                  <Tr>
                    <Th>Sender</Th>
                    <Th isNumeric>Value</Th>
                    <Th>Date</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {giftsReceived.map((gift) => (
                    <Tr key={gift._id}>
                      <Td>{gift.sender.name}</Td>
                      <Td isNumeric>{formatCurrency(gift.value, currency)}</Td>
                      <Td>{new Date(gift.createdAt).toLocaleDateString()}</Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            )}
          </TabPanel>
          <TabPanel>
            {withdrawalRequests.length === 0 ? (
              <Text>No withdrawal requests made yet.</Text>
            ) : (
              <Table variant="simple" size="sm">
                <Thead>
                  <Tr>
                    <Th isNumeric>Amount</Th>
                    <Th>Status</Th>
                    <Th>Date</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {withdrawalRequests.map((request) => (
                    <Tr key={request._id}>
                      <Td isNumeric>{formatCurrency(request.amount, currency)}</Td>
                      <Td>{getStatusBadge(request.status)}</Td>
                      <Td>{new Date(request.requestedAt).toLocaleDateString()}</Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            )}
          </TabPanel>
        </TabPanels>
      </Tabs>
    </Box>
  );
};

export default ActivityFeed;
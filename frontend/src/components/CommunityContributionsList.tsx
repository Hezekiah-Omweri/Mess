import React, { useEffect, useState } from 'react';
import {
  Box,
  Text,
  VStack,
  HStack,
  Spinner,
  Alert,
  AlertIcon,
  Divider,
  Button,
  useDisclosure,
  useToast,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
} from '@chakra-ui/react';
import { formatCurrency } from '../utils/currency';
import { DownloadIcon } from '@chakra-ui/icons'; 
import { api, getGroupDetails, getGroupContributions, downloadContributionsCSV } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import WithdrawalModal from './WithdrawalModal';
import { Contribution, Group } from '../types';
import { useChatState } from '../context/ChatProvider';


interface CommunityContributionsListProps {
  groupId: string;
}

const CommunityContributionsList: React.FC<CommunityContributionsListProps> = ({ groupId }) => {
  const { user } = useAuth();
  const { socket } = useChatState();
  const [contributions, setContributions] = useState<Contribution[]>([]);
  // const [loading, setLoading] = useState(true); // Will be replaced by useApiRequest loading
  // const [error, setError] = useState<string | null>(null); // Will be replaced by useApiRequest error
  const [totalAmount, setTotalAmount] = useState(0);
  const [group, setGroup] = useState<Group | null>(null);
  const { isOpen: isWithdrawalModalOpen, onOpen: onWithdrawalModalOpen, onClose: onWithdrawalModalClose } = useDisclosure();
  const [aggregatedContributors, setAggregatedContributors] = useState<{ name: string; total: number }[]>([]);

  const toast = useToast();

  const handleDownloadCSV = async () => {
    if (!group || !user || group.creator._id !== user._id) {
      toast({ title: 'Unauthorized', description: 'Only the group creator can download the contributors list.', status: 'error', duration: 3000, isClosable: true });
      return;
    }
    downloadCSV(groupId);
  };

  // Real-time updates via WebSocket
  useEffect(() => {
    if (!socket) return;

    const handleNewContribution = (newContribution: Contribution) => {
      // Check if the new contribution is for the currently viewed group
      if (newContribution.group === groupId) {
        setContributions(prev => [...prev, newContribution]);
      }
    };

    socket.on('new contribution', handleNewContribution);

    return () => {
      socket.off('new contribution', handleNewContribution);
    };
  }, [socket, groupId]);

  // Re-aggregate contributions when the list changes
  useEffect(() => {
    const contributorMap = new Map<string, { name: string; total: number }>();
    contributions.forEach((contribution) => {
      const contributorId = contribution.contributor._id;
      const existing = contributorMap.get(contributorId) || { name: contribution.contributor.name, total: 0 };
      existing.total += contribution.amount;
      contributorMap.set(contributorId, existing);
    });

    const aggregated = Array.from(contributorMap.values()).sort((a, b) => b.total - a.total);
    setAggregatedContributors(aggregated);
    setTotalAmount(contributions.reduce((acc, c) => acc + c.amount, 0));
  }, [contributions]);

  // --- Refactored API Calls with useApiRequest ---

  const { execute: fetchAllData, loading, error } = useApiRequest(
    async (id: string) => {
      const [groupRes, contributionsRes] = await Promise.all([
        getGroupDetails(id),
        getGroupContributions(id)
      ]);
      return { group: groupRes.data, contributions: contributionsRes.data };
    },
    {
      onSuccess: (response) => {
        setGroup(response.group);
        setContributions(response.contributions);
      },
      errorMessage: 'Failed to fetch contribution data.'
    }
  );

  const { execute: downloadCSV, loading: downloading } = useApiRequest(
    downloadContributionsCSV,
    {
      onSuccess: (response) => {
        // Create blob link to download
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${group?.name || 'community'}_contributors.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        toast({
          title: 'Download successful',
          description: 'Contributors list has been downloaded.',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
      },
      errorMessage: 'Download failed.'
    }
  );

  useEffect(() => {
    if (groupId && user) {
      fetchAllData(groupId);
    }
  }, [groupId, user, fetchAllData]);

  // --- End of Refactored API Calls ---

  if (loading) {
    return (
      <VStack p={4}>
        <Spinner size="xl" />
        <Text>Loading contributions...</Text>
      </VStack>
    );
  }

  if (error && !loading) {
    return (
      <Alert status="error">
        <AlertIcon />
        {error}
      </Alert>
    );
  }

  const isCreator = group && user && group.creator._id === user._id;

  return (
    <Box p={4} borderWidth="1px" borderRadius="lg" width="100%">
      <Text fontSize="xl" fontWeight="bold" mb={4}>
        Community Contributions
      </Text>
      {contributions.length === 0 ? (
        <Text>No contributions yet.</Text>
      ) : (
        <VStack spacing={4} align="stretch">
          <Table variant="simple" size="sm">
            <Thead>
              <Tr>
                <Th>#</Th>
                <Th>Contributor</Th>
                <Th isNumeric>Amount (Ksh)</Th>
              </Tr>
            </Thead>
            <Tbody>
              {aggregatedContributors.map((c, index) => (
                <Tr key={c.name + index}>
                  <Td px={2}>{index + 1}</Td>
                  <Td fontWeight="medium">{c.name}</Td>
                  <Td isNumeric px={2}>{formatCurrency(c.total, 'KES')}</Td>
                </Tr>
              ))}
            </Tbody>
          </Table>

          <Divider />
          <HStack justifyContent="space-between" mt={4} px={2}>
            <Text fontSize="lg" fontWeight="bold">Total Collected:</Text>
            <Text fontSize="lg" fontWeight="bold" color="green.500">{formatCurrency(totalAmount, 'KES')}</Text>
          </HStack>
          {isCreator && totalAmount > 0 && (
            <VStack spacing={3} mt={4}>
              <Button colorScheme="red" onClick={onWithdrawalModalOpen}>
                Withdraw Funds
              </Button>
              <Button
                leftIcon={<DownloadIcon />}
                variant="outline"
                colorScheme="blue"
                onClick={handleDownloadCSV}
                isLoading={downloading}
                loadingText="Downloading..."
              >
                Download Contributors List
              </Button>
            </VStack>
          )}
        </VStack>
      )}
      <WithdrawalModal
        isOpen={isWithdrawalModalOpen}
        onClose={onWithdrawalModalClose}
        groupId={groupId}
        totalAmount={totalAmount}
      />
    </Box>
  );
};

export default CommunityContributionsList;

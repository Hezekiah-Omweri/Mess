import React, { useState } from 'react';
import {
  Heading,
  Text,
  Button,
  VStack,
  useToast,
  Input,
  FormControl,
  FormLabel,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  SimpleGrid,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
  Table, Thead, Tbody, Tr, Th, Td, Badge
} from '@chakra-ui/react';
import { User } from '../context/AuthContext';
import { formatCurrency } from '../utils/currency';
import { requestCreatorWithdrawal } from '../services/api';
import { useApiRequest } from '../hooks/useApiRequest';

interface FinancePanelProps {
  user: User & { giftsReceived?: any[], withdrawalRequests?: any[] };
  currency: string;
  communityGroupTotals: { name: string; totalAmount: number }[];
  onWithdrawalSuccess: () => void;
}

const getStatusBadge = (status: string) => {
  switch (status.toLowerCase()) {
    case 'approved': return <Badge colorScheme="green">Approved</Badge>;
    case 'pending': return <Badge colorScheme="yellow">Pending</Badge>;
    case 'rejected': return <Badge colorScheme="red">Rejected</Badge>;
    default: return <Badge>{status}</Badge>;
  }
};

const sortedGifts = (gifts: any[]) => [...gifts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
const sortedWithdrawals = (withdrawals: any[]) => [...withdrawals].sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.createdAt).getTime());

const FinancePanel: React.FC<FinancePanelProps> = ({
  user,
  currency,
  communityGroupTotals,
  onWithdrawalSuccess,
}) => {
  const [amount, setAmount] = useState('');
  const toast = useToast();

  const { execute: submitWithdrawal, loading: isSubmitting } = useApiRequest(
    requestCreatorWithdrawal,
    {
      onSuccess: () => {
        toast({
          title: 'Withdrawal request submitted.',
          description: 'Your request is pending approval.',
          status: 'success',
          duration: 4000,
          isClosable: true,
        });
        setAmount('');
        onWithdrawalSuccess(); // Refresh dashboard data
      },
      errorMessage: 'Withdrawal failed.',
    }
  );

  const handleWithdrawal = () => {
    const withdrawalAmount = Number(amount);
    if (!amount || isNaN(withdrawalAmount) || withdrawalAmount <= 0) {
      toast({ title: 'Please enter a valid amount.', status: 'warning' });
      return;
    }
    if (withdrawalAmount > (user.balance || 0)) {
      toast({ title: 'Insufficient funds.', status: 'warning' });
      return;
    }
    submitWithdrawal({ amount: withdrawalAmount });
  };

  return (
    <VStack spacing={6} p={6} shadow="md" borderWidth="1px" borderRadius="lg" bg="white" align="stretch">
      <Heading size="md">Finance</Heading>

      <Stat>
        <StatLabel>Available Balance</StatLabel>
        <StatNumber color="green.500">{formatCurrency(user.balance || 0, currency)}</StatNumber>
        <StatHelpText>Ready for withdrawal</StatHelpText>
      </Stat>

      <FormControl>
        <FormLabel>Withdrawal Amount</FormLabel>
        <Input
          type="number"
          placeholder={`e.g., 500`}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </FormControl>
      <Button
        colorScheme="red"
        onClick={handleWithdrawal}
        isLoading={isSubmitting}
        isDisabled={isSubmitting || !amount || Number(amount) > (user.balance || 0)}
      >
        Request Withdrawal
      </Button>

      {communityGroupTotals.length > 0 && (
        <VStack align="stretch" spacing={2}>
          <Heading size="sm" mt={4} mb={2}>Community Fund Totals</Heading>
          {communityGroupTotals.map((group) => (
            <Text key={group.name} fontSize="sm" color="gray.600">
              {group.name}: <strong>{formatCurrency(group.totalAmount, currency)}</strong>
            </Text>
          ))}
        </VStack>
      )}
    </VStack>
  );
};

export default FinancePanel;
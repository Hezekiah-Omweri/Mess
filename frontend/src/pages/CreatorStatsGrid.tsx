import React from 'react';
import {
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
} from '@chakra-ui/react';
import { formatCurrency } from '../utils/currency';

interface CreatorStatsGridProps {
  balance: number;
  totalGifts: number;
  currency: string;
}

const CreatorStatsGrid: React.FC<CreatorStatsGridProps> = ({
  balance,
  totalGifts,
  currency,
}) => {
  return (
    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6} mb={8}>
      <Stat p={5} shadow="md" borderWidth="1px" borderRadius="lg" bg="white">
        <StatLabel fontSize="md" color="gray.500">
          Available Balance
        </StatLabel>
        <StatNumber fontSize="3xl" fontWeight="bold" color="green.500">
          {formatCurrency(balance, currency)}
        </StatNumber>
        <StatHelpText>Ready for withdrawal</StatHelpText>
      </Stat>
      <Stat p={5} shadow="md" borderWidth="1px" borderRadius="lg" bg="white">
        <StatLabel fontSize="md" color="gray.500">
          Lifetime Earnings
        </StatLabel>
        <StatNumber fontSize="3xl" fontWeight="bold" color="blue.500">
          {formatCurrency(totalGifts, currency)}
        </StatNumber>
        <StatHelpText>From all gifts received</StatHelpText>
      </Stat>
    </SimpleGrid>
  );
};

export default CreatorStatsGrid;
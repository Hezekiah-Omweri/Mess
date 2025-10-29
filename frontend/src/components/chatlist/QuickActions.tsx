import React from 'react';
import { Box, SimpleGrid, Button } from '@chakra-ui/react';

interface QuickActionsProps {
  onAirtimeOpen: () => void;
  onPayBillsOpen: () => void;
  onTicketsOpen: () => void;
}

const QuickActions: React.FC<QuickActionsProps> = ({ onAirtimeOpen, onPayBillsOpen, onTicketsOpen }) => {
  return (
    <Box px={3} py={3} bg="#f0f2f5">
      <SimpleGrid columns={3} spacing={2}>
        <Button
          id="buy-airtime-btn"
          size="sm"
          variant="outline"
          colorScheme="purple"
          onClick={onAirtimeOpen}
        >
          Buy Airtime
        </Button>
        <Button size="sm" variant="outline" colorScheme="purple" onClick={onPayBillsOpen}>
          Pay Bills
        </Button>
        <Button size="sm" variant="outline" colorScheme="purple" onClick={onTicketsOpen}>
          Tickets
        </Button>
      </SimpleGrid>
    </Box>
  );
};

export default QuickActions;
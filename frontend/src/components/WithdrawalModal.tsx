import React, { useState } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  FormControl,
  FormLabel,
  Input,
  useToast,
  VStack,
  Text,
} from '@chakra-ui/react';
import { getGroupDetails, requestWithdrawal } from '../services/api';
import { useApiRequest } from '../hooks/useApiRequest';

interface WithdrawalModalProps {
  isOpen: boolean;
  onClose: () => void;
  groupId: string;
  totalAmount: number;
}

interface Group {
  _id: string;
  name: string;
  phoneNumber: string;
  creator: {
    _id: string;
    name: string;
  };
}

const WithdrawalModal: React.FC<WithdrawalModalProps> = ({ isOpen, onClose, groupId, totalAmount }) => {
  const [amount, setAmount] = useState('');
  const toast = useToast();

  // Hook to fetch group details when the modal opens
  const { data: groupData, loading: isLoadingGroup } = useApiRequest(
    getGroupDetails,
    { errorMessage: 'Failed to fetch group details.' },
    isOpen ? groupId : null // Dependency: fetch only when modal is open and groupId is present
  );
  const group = groupData?.data;

  // Hook to handle the withdrawal submission
  const { execute: submitWithdrawal, loading: isSubmitting } = useApiRequest(
    requestWithdrawal,
    {
      onSuccess: () => {
        toast({ title: 'Withdrawal request submitted.', description: 'Your request is pending approval.', status: 'success', duration: 4000, isClosable: true });
        handleClose();
      },
      errorMessage: 'Withdrawal failed.'
    }
  );

  const handleSubmit = async () => {
    if (!amount.trim()) {
      toast({ title: 'Amount is required.', status: 'warning', duration: 3000, isClosable: true });
      return;
    }
    const withdrawalAmount = Number(amount);
    if (isNaN(withdrawalAmount) || withdrawalAmount <= 0) {
      toast({
        title: 'Please enter a valid amount.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    if (withdrawalAmount > totalAmount) {
      toast({
        title: 'Insufficient funds.',
        description: 'Withdrawal amount cannot exceed total collected.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    submitWithdrawal({ amount: withdrawalAmount, groupId });
  };

  const handleClose = () => {
    onClose();
    setAmount('');
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} isCentered>
      <ModalOverlay bg="transparent" />
      <ModalContent>
        <ModalHeader>Withdraw Funds</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <VStack spacing={4}>
            <Text>Total Collected: Ksh {totalAmount.toFixed(2)}</Text>
            {group && !isLoadingGroup && (
              <Text fontSize="sm" color="gray.600">
                Withdrawal will be sent to: +254 {group.phoneNumber}
              </Text>
            )}
            <FormControl isRequired>
              <FormLabel>Withdrawal Amount (Ksh)</FormLabel>
              <Input
                type="number"
                placeholder="Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="1"
                max={totalAmount}
              />
            </FormControl>
          </VStack>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" mr={3} onClick={handleClose} isDisabled={isSubmitting}>
            Cancel
          </Button>
          <Button colorScheme="purple" onClick={handleSubmit} isLoading={isSubmitting}>
            Request Withdrawal
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default WithdrawalModal;

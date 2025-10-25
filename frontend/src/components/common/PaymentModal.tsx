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
  InputGroup,
  InputLeftAddon,
  useToast,
  VStack,
} from '@chakra-ui/react'; 
import { initiateMpesaPayment } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { getCurrencyFromPhone } from '../../utils/currency';
import { useApiRequest } from '../../hooks/useApiRequest';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  groupId: string;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose, groupId }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [amount, setAmount] = useState('');
  const toast = useToast();
  const { user } = useAuth();
  const currency = user?.phone ? getCurrencyFromPhone(user.phone) : 'KES';

  const { execute: makePayment, loading: isPaying } = useApiRequest(
    initiateMpesaPayment,
    {
      onSuccess: () => {
        toast({ title: 'Payment initiated.', description: 'Please complete the payment on your phone.', status: 'success', duration: 4000, isClosable: true });
        handleClose();
      },
      errorMessage: 'Payment failed.'
    }
  );

  const handleSubmit = async () => {
    if (!phoneNumber.trim() || !amount.trim()) {
      toast({
        title: 'Phone number and amount are required.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    if (isNaN(Number(amount)) || Number(amount) <= 0) {
      toast({
        title: 'Please enter a valid amount.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    makePayment({
      groupId,
      phoneNumber: `254${phoneNumber.replace(/^0/, '')}`,
      amount: Number(amount)
    });
  };

  const handleClose = () => {
    onClose();
    setPhoneNumber('');
    setAmount('');
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} isCentered>
      <ModalOverlay bg="transparent" />
      <ModalContent>
        <ModalHeader>Contribute / Collect Funds</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <VStack spacing={4}>
            <FormControl isRequired>
              <FormLabel>Recipient Phone Number</FormLabel>
              <InputGroup>
                <InputLeftAddon>+254</InputLeftAddon>
                <Input
                  type="tel"
                  placeholder="712 345 678"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
              </InputGroup>
            </FormControl>
            <FormControl isRequired>
              <FormLabel>Amount to Pay ({currency})</FormLabel>
              <Input
                type="number"
                placeholder="Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="1"
              />
            </FormControl>
          </VStack>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" mr={3} onClick={handleClose} isDisabled={isPaying}>
            Cancel
          </Button>
          <Button colorScheme="purple" onClick={handleSubmit} isLoading={isPaying}>
            Pay
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default PaymentModal;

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
  VStack,
  useToast,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
} from '@chakra-ui/react';
import { useApiRequest } from '../hooks/useApiRequest';
import * as api from '../services/api';

interface BuyAirtimeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BuyAirtimeModal: React.FC<BuyAirtimeModalProps> = ({ isOpen, onClose }) => {
  const [mpesaNumber, setMpesaNumber] = useState('');
  const [receiverNumber, setReceiverNumber] = useState('');
  const [amount, setAmount] = useState('10'); // Default amount
  const toast = useToast();

  const { execute: buyAirtime, loading } = useApiRequest(api.initiateSTKPush, {
    onSuccess: () => {
      toast({
        title: 'Processing Request',
        description: `Sending STK push to ${mpesaNumber} for KES ${amount}.`,
        status: 'info',
        duration: 5000,
        isClosable: true,
      });
      onClose();
    },
    errorMessage: 'Failed to initiate payment.'
  });

  const handleBuyAirtime = () => {
    // Basic validation
    if (!mpesaNumber || !receiverNumber || !amount) {
      toast({ title: 'All fields are required.', status: 'warning', duration: 3000, isClosable: true });
      return;
    }
    if (buyAirtime) {
      buyAirtime({ phoneNumber: mpesaNumber, amount: Number(amount), receiver: receiverNumber });
    } else {
      toast({ title: 'Feature not available', description: 'The "Buy Airtime" functionality is not yet implemented.', status: 'warning' });
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay bg="transparent" />
      <ModalContent>
        <ModalHeader>Buy Airtime</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <VStack spacing={4}>
            <FormControl isRequired>
              <FormLabel>Your MPESA Number (for STK Push)</FormLabel>
              <Input placeholder="e.g., 0712345678" value={mpesaNumber} onChange={(e) => setMpesaNumber(e.target.value)} />
            </FormControl>
            <FormControl isRequired>
              <FormLabel>Phone Number to Top-Up</FormLabel>
              <Input placeholder="Enter the number to receive airtime" value={receiverNumber} onChange={(e) => setReceiverNumber(e.target.value)} />
            </FormControl>
            <FormControl isRequired>
              <FormLabel>Amount (KES)</FormLabel>
              <NumberInput min={10} value={amount} onChange={(valueString) => setAmount(valueString)}>
                <NumberInputField />
                <NumberInputStepper>
                  <NumberIncrementStepper />
                  <NumberDecrementStepper />
                </NumberInputStepper>
              </NumberInput>
            </FormControl>
          </VStack>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" mr={3} onClick={onClose}>
            Cancel
          </Button>
          <Button colorScheme="purple" onClick={handleBuyAirtime} isLoading={loading}>
            Buy Now
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default BuyAirtimeModal;
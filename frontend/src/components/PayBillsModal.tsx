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
  Select,
  NumberInput,
  NumberInputField,
} from '@chakra-ui/react';
import { useAuth } from '../hooks/useAuth';
import { getCurrencyFromPhone } from '../utils/currency';

interface PayBillsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PayBillsModal: React.FC<PayBillsModalProps> = ({ isOpen, onClose }) => {
  const [biller, setBiller] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [amount, setAmount] = useState('');
  const toast = useToast();
  const { user } = useAuth();
  const currency = user?.phone ? getCurrencyFromPhone(user.phone) : 'KES';

  const handlePayBill = () => {
    if (!biller || !accountNumber || !amount) {
      toast({
        title: 'All fields are required.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    // Placeholder for payment processing logic
    toast({
      title: 'Processing Payment',
      description: `Paying ${currency} ${amount} to ${biller} for account ${accountNumber}.`,
      status: 'info',
      duration: 5000,
      isClosable: true,
    });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay bg="transparent" />
      <ModalContent>
        <ModalHeader>Pay Bills</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <VStack spacing={4}>
            <FormControl isRequired>
              <FormLabel>Select Biller</FormLabel>
              <Select placeholder="Choose a biller" value={biller} onChange={(e) => setBiller(e.target.value)}>
                <option value="KPLC Postpaid">KPLC Postpaid</option>
                <option value="KPLC Prepaid">KPLC Prepaid</option>
                <option value="Nairobi Water">Nairobi Water</option>
                <option value="Zuku">Zuku</option>
                <option value="GOtv">GOtv</option>
              </Select>
            </FormControl>
            <FormControl isRequired>
              <FormLabel>Account Number</FormLabel>
              <Input placeholder="Enter your account number" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} />
            </FormControl>
            <FormControl isRequired>
              <FormLabel>Amount ({currency})</FormLabel>
              <NumberInput min={0} value={amount} onChange={(valueString) => setAmount(valueString)}>
                <NumberInputField />
              </NumberInput>
            </FormControl>
          </VStack>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" mr={3} onClick={onClose}>
            Cancel
          </Button>
          <Button colorScheme="purple" onClick={handlePayBill}>
            Pay Now
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default PayBillsModal;
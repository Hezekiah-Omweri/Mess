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
  Input,
  FormControl,
  FormLabel,
  FormErrorMessage,
  useToast,
} from '@chakra-ui/react';

interface CustomGiftAmountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendGift: (amount: number) => void;
  currency: string;
}

const CustomGiftAmountModal: React.FC<CustomGiftAmountModalProps> = ({ isOpen, onClose, onSendGift, currency }) => {
  const [amount, setAmount] = useState<number | ''>('');
  const [error, setError] = useState('');
  const toast = useToast();

  const validateAmount = (value: number) => {
    if (value === 0) {
      setError('Amount cannot be zero');
      return false;
    }
    if (value > 0 && (value < 50 || value > 200)) {
      setError('');
      return true;
    }
    setError('Amount must be less than 50 or greater than 200');
    return false;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const num = Number(val);
    if (val === '') {
      setAmount('');
      setError('');
      return;
    }
    if (!isNaN(num)) {
      setAmount(num);
      validateAmount(num);
    }
  };

  const handleSend = () => {
    if (typeof amount === 'number' && validateAmount(amount)) {
      onSendGift(amount);
      setAmount('');
      onClose();
      toast({
        title: 'Gift sent',
        description: `You sent a gift of ${currency} ${amount}`,
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } else {
      toast({
        title: 'Invalid amount',
        description: 'Please enter a valid amount less than 50 or greater than 200',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={() => { setAmount(''); setError(''); onClose(); }} isCentered>
      <ModalOverlay bg="transparent" />
      <ModalContent>
        <ModalHeader>Send Custom Gift Amount</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <FormControl isInvalid={!!error}>
            <FormLabel>Amount ({currency})</FormLabel>
            <Input
              type="number"
              value={amount}
              onChange={handleChange}
              placeholder="Enter amount"
              min={1}
            />
            {error && <FormErrorMessage>{error}</FormErrorMessage>}
          </FormControl>
        </ModalBody>
        <ModalFooter>
          <Button colorScheme="purple" mr={3} onClick={handleSend} isDisabled={!!error || amount === ''}>
            Send Gift
          </Button>
          <Button variant="ghost" onClick={() => { setAmount(''); setError(''); onClose(); }}>
            Cancel
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default CustomGiftAmountModal;

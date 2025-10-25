import React, { useState } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  FormControl,
  FormLabel,
  Input,
  Button,
  useToast,
  Text,
  HStack,
} from '@chakra-ui/react';

interface MpesaModalProps {
  isOpen: boolean;
  onClose: () => void;
  giftType: string;
  currencySymbol: string;
  amount: number;
}

const MpesaModal: React.FC<MpesaModalProps> = ({ isOpen, onClose, giftType, currencySymbol, amount }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();

  const handlePayment = async () => {
    if (!/^(07|01)\d{8}$/.test(phoneNumber)) {
      toast({
        title: 'Invalid Phone Number',
        description: 'Please enter a valid Safaricom number (e.g., 07... or 01...).',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    setIsLoading(true);
    // Simulate API call to your backend for STK push
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setIsLoading(false);

    toast({
      title: 'STK Push Sent',
      description: `An M-Pesa prompt has been sent to ${phoneNumber}.`,
      status: 'success',
      duration: 5000,
    });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay bg="transparent" />
      <ModalContent mx={4}>
        <ModalHeader fontSize="lg" fontWeight="medium">Send Gift via M-Pesa</ModalHeader>
        <ModalCloseButton />
        <ModalBody pb={6}>
          <Text mb={4}>You are sending a <b>{giftType}</b> worth <b>{currencySymbol} {amount.toLocaleString()}</b>.</Text>
          <FormControl isRequired>
            <FormLabel fontSize="sm">Recipient's Phone Number</FormLabel>
            <Input size="sm" placeholder="e.g., 0712345678" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
          </FormControl>
        </ModalBody>
        <ModalFooter>
          <Button size="sm" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button size="sm" colorScheme="purple" ml={3} onClick={handlePayment} isLoading={isLoading}>
            Pay {currencySymbol} {amount.toLocaleString()}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default MpesaModal;
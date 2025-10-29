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
  VStack,
  useToast,
  Select,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Text,
  HStack,
} from '@chakra-ui/react';

interface BuyTicketsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const mockEvents = [
  { id: 'event1', name: 'SemaConnect Tech Conference', tickets: [{ type: 'Regular', price: 1500 }, { type: 'VIP', price: 4000 }] },
  { id: 'event2', name: 'Nairobi Music Festival', tickets: [{ type: 'Early Bird', price: 1000 }, { type: 'Gate', price: 2500 }] },
  { id: 'event3', name: 'Art & Wine Expo', tickets: [{ type: 'Standard', price: 2000 }] },
];

const BuyTicketsModal: React.FC<BuyTicketsModalProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(1);
  const [selectedEvent, setSelectedEvent] = useState<typeof mockEvents[0] | null>(null);
  const [ticketType, setTicketType] = useState('');
  const [quantity, setQuantity] = useState(1);
  const toast = useToast();

  const handleNext = () => {
    if (step === 1 && selectedEvent) {
      setStep(2);
    }
  };

  const handleBuyTickets = () => {
    if (!ticketType || quantity < 1) {
      toast({ title: 'Please select a ticket type and quantity.', status: 'warning' });
      return;
    }

    const ticketPrice = selectedEvent?.tickets.find(t => t.type === ticketType)?.price || 0;
    const total = ticketPrice * quantity;

    toast({
      title: 'Processing Ticket Purchase',
      description: `Purchasing ${quantity} x ${ticketType} ticket(s) for ${selectedEvent?.name}. Total: KES ${total}`,
      status: 'info',
      duration: 5000,
    });
    handleClose();
  };

  const handleClose = () => {
    setStep(1);
    setSelectedEvent(null);
    setTicketType('');
    setQuantity(1);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} isCentered>
      <ModalOverlay bg="transparent" />
      <ModalContent>
        <ModalHeader>Buy Event Tickets</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          {step === 1 && (
            <FormControl isRequired>
              <FormLabel>Select Event</FormLabel>
              <Select placeholder="Choose an event" onChange={(e) => setSelectedEvent(mockEvents.find(event => event.id === e.target.value) || null)}>
                {mockEvents.map(event => (
                  <option key={event.id} value={event.id}>{event.name}</option>
                ))}
              </Select>
            </FormControl>
          )}
          {step === 2 && selectedEvent && (
            <VStack spacing={4}>
              <Text>You are buying tickets for: <b>{selectedEvent.name}</b></Text>
              <FormControl isRequired>
                <FormLabel>Ticket Type</FormLabel>
                <Select placeholder="Select ticket type" onChange={(e) => setTicketType(e.target.value)}>
                  {selectedEvent.tickets.map(ticket => (
                    <option key={ticket.type} value={ticket.type}>{ticket.type} - KES {ticket.price}</option>
                  ))}
                </Select>
              </FormControl>
              <FormControl isRequired>
                <FormLabel>Quantity</FormLabel>
                <NumberInput min={1} value={quantity} onChange={(_, value) => setQuantity(value)}>
                  <NumberInputField />
                  <NumberInputStepper><NumberIncrementStepper /><NumberDecrementStepper /></NumberInputStepper>
                </NumberInput>
              </FormControl>
            </VStack>
          )}
        </ModalBody>
        <ModalFooter>
          {step === 1 && <Button colorScheme="purple" onClick={handleNext} isDisabled={!selectedEvent}>Next</Button>}
          {step === 2 && <Button colorScheme="purple" onClick={handleBuyTickets}>Buy Now</Button>}
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default BuyTicketsModal;
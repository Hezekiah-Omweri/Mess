import React, { useState, forwardRef } from 'react';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverArrow,
  PopoverCloseButton,
  PopoverHeader,
  PopoverBody,
  VStack,
  Text,
  Button,
  IconButton,
  Tooltip,
  Box,
} from '@chakra-ui/react';
import { FaGift } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { Moment } from '../types';
import { formatCount } from '../utils/format';
import { useAuth } from '../hooks/useAuth';
import { getCurrencyFromPhone } from '../utils/currency';
import CustomGiftAmountModal from './CustomGiftAmountModal';

interface GiftPopoverProps {
  moment: Moment;
  onGiftOpen: (giftType: string, amount: number) => void;
  isUserGuest: boolean;
  onGuestAction: () => void;
  children?: React.ReactNode; // Allow custom trigger
}

export const GiftPopover = React.forwardRef<HTMLDivElement, GiftPopoverProps>(({ moment, onGiftOpen, isUserGuest, onGuestAction, children = null }, ref) => {
  const { user } = useAuth();
  const currency = user?.phone ? getCurrencyFromPhone(user.phone) : 'KES';

  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);

  const handleGiftOpen = (giftType: string, amount: number) => {
    if (giftType === 'CustomAmount') {
      setIsCustomModalOpen(true);
    } else {
      onGiftOpen(giftType, amount);
    }
  };

  const handleCustomGiftSend = (amount: number) => {
    onGiftOpen('CustomAmount', amount);
  };

  return (
    <>
      <Popover placement="right-start" offset={[0, 4]} isLazy>
        <PopoverTrigger>
          <Box onClick={(e) => {
            if (isUserGuest) {
              e.preventDefault(); // Prevent popover from trying to open
              onGuestAction();
            }
          }}>
            {children}
          </Box>
        </PopoverTrigger>
          <PopoverContent bg="white" borderColor="gray.200" color="black" boxShadow="lg" borderRadius="lg" w="250px">
            <PopoverArrow bg="white" />
            <PopoverCloseButton />
            <PopoverHeader borderColor="gray.200" fontWeight="normal" fontSize="md">
              Gift to {moment.creator.name}
            </PopoverHeader>
            <PopoverBody px={2}>
              <Text mb={2} fontSize="md">Show your appreciation!</Text>
              <VStack spacing={1} align="stretch">
                <Button colorScheme="pink" variant="ghost" justifyContent="flex-start" size="sm" onClick={() => handleGiftOpen('Rose', 50)}>🌹 Rose ({currency} 50)</Button>
                <Button colorScheme="orange" variant="ghost" justifyContent="flex-start" size="sm" onClick={() => handleGiftOpen('Chicken', 100)}>🐔 Chicken ({currency} 100)</Button>
                <Button colorScheme="green" variant="ghost" justifyContent="flex-start" size="sm" onClick={() => handleGiftOpen('Goat', 200)}>🐐 Goat ({currency} 200)</Button>
                <Button colorScheme="purple" variant="ghost" justifyContent="flex-start" size="sm" onClick={() => handleGiftOpen('CustomAmount', 0)}>💰 Custom Amount</Button>
              </VStack>
            </PopoverBody>
          </PopoverContent>
        </Popover>
        <CustomGiftAmountModal
          isOpen={isCustomModalOpen}
          onClose={() => setIsCustomModalOpen(false)}
          onSendGift={handleCustomGiftSend}
          currency={currency}
        />
    </>
  );
});

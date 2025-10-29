import React from 'react';
import { VStack, Text, Button } from '@chakra-ui/react';
import { Poll } from './PollEditor';

interface PollDisplayProps {
  poll: Poll;
}

const PollDisplay: React.FC<PollDisplayProps> = ({ poll }) => (
  <VStack
    bg="blackAlpha.700"
    p={3}
    borderRadius="lg"
    spacing={2}
    w="80%"
    position="absolute"
    top="50%"
    left="50%"
    transform="translate(-50%, -50%)"
    onClick={(e) => e.stopPropagation()} // Prevent video click-to-play/pause
  >
    <Text fontWeight="bold" color="white" textAlign="center">{poll.question}</Text>
    {poll.options.map((option, index) => (
      option && <Button key={index} size="sm" w="full" variant="outline" colorScheme="whiteAlpha">{option}</Button>
    ))}
  </VStack>
);

export default PollDisplay;
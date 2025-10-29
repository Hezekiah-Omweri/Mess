import React from 'react';
import { Icon, HStack } from '@chakra-ui/react';
import { CheckIcon, TimeIcon } from '@chakra-ui/icons';
import { Message } from '../types';

interface MessageStatusProps {
  status?: Message['status'];
}

export const MessageStatus: React.FC<MessageStatusProps> = ({ status }) => {
  if (status === 'sending') {
    // Show a clock icon for messages that are being sent.
    return <Icon as={TimeIcon} boxSize="12px" color="gray.400" />;
  }

  // Use a blue color for 'read' status, similar to WhatsApp.
  const tickColor = status === 'read' ? 'blue.500' : 'gray.400';
  const showDoubleTick = status === 'delivered' || status === 'read';

  return (
    <HStack spacing={-1} display="inline-flex" alignItems="center">
      {/* First tick */}
      {(status === 'sent' || showDoubleTick) && (
        <Icon as={CheckIcon} boxSize="16px" color={tickColor} />
      )}

      {/* Second tick */}
      {showDoubleTick && (
        <Icon as={CheckIcon} boxSize="16px" color={tickColor} ml="-8px" />
      )}
    </HStack>
  );
};
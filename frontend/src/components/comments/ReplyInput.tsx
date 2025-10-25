import React from 'react';
import { HStack } from '@chakra-ui/react';
import ChatInput from '../chat/ChatInput';

interface ReplyInputProps {
  commenterName: string;
  onPost: (message: string) => void;
  isPosting?: boolean;
}

const ReplyInput: React.FC<ReplyInputProps> = React.memo(({ onPost, isPosting }) => {
  return (
    <HStack pl={16} mt={3} w="full">
      <ChatInput
        onSendMessage={onPost}
        isSending={isPosting || false}
        showAttachButton={false}
        showEmojiButton={false}
      />
    </HStack>
  );
});

export default ReplyInput;
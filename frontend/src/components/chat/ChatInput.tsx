import React, { useState, useRef } from 'react';
import {
  HStack,
  IconButton,
  useToast,
  Popover,
  Textarea,
  PopoverTrigger,
  PopoverContent,
  PopoverArrow,
  PopoverBody,
  Grid,
  useDisclosure,
} from '@chakra-ui/react';
import { FaRegSmile, FaPaperclip } from 'react-icons/fa';
import data from '@emoji-mart/data';
import Picker from '@emoji-mart/react';
import AttachmentPreview from './AttachmentPreview';
import TextareaAutosize from 'react-textarea-autosize';
import { IoSendOutline } from 'react-icons/io5';

interface ChatInputProps {
  onSendMessage: (message: string, file?: File) => void;
  isSending: boolean;
  showAttachButton?: boolean;
  limitedEmojis?: boolean;
  showEmojiButton?: boolean;
  replyingTo?: string | null;
  onCancelReply?: () => void;
}

const customReactionEmojis = [
  {
    id: 'reactions',
    name: 'Reactions',
    emojis: [
      { id: 'joy', name: 'Face with Tears of Joy', keywords: ['face', 'joy', 'laugh', 'tear'] },
      { id: 'heart', name: 'Red Heart', keywords: ['love', 'like', 'beat'] },
      { id: 'thumbsup', name: 'Thumbs Up', keywords: ['approve', 'cool', 'hand', 'like'] },
      { id: 'fire', name: 'Fire', keywords: ['caliente', 'fire', 'flame', 'hot'] },
      { id: 'laughing', name: 'Smiling Face with Open Mouth and Tightly-Closed Eyes', keywords: ['laugh', 'mouth', 'satisfied', 'smile'] },
      { id: 'sob', name: 'Loudly Crying Face', keywords: ['cry', 'face', 'sad', 'sob', 'tear'] },
      { id: 'clap', name: 'Clapping Hands', keywords: ['clap', 'hand'] },
      { id: 'pray', name: 'Folded Hands', keywords: ['ask', 'hand', 'high 5', 'high five', 'please', 'pray', 'thanks'] },
    ],
  },
];

const allEmojiCategories = [
  'recent',
  'people',
  'nature',
  'foods',
  'activity',
  'places',
  'objects',
  'symbols',
  'flags',
];

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isSending, showAttachButton = true, limitedEmojis = false, showEmojiButton = true, replyingTo, onCancelReply }) => {
  const [message, setMessage] = useState('');
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSendMessage = () => {
    if (message.trim() && message.trim() !== '<br>') {
      // The parent component will handle sending the replyTo ID
      onSendMessage(message, undefined);
      setMessage('');
      // Also clear the reply state
      onCancelReply?.();
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      onOpen();
    }
    // Reset file input to allow selecting the same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSendAttachment = (caption: string, file: File) => {
    onSendMessage(caption, file);
    onClose();
    setSelectedFile(null);
  };

  const onEmojiClick = (emojiObject: any) => {
    setMessage((prevMessage) => prevMessage + emojiObject.native);
  };

  return (
    <>
      <HStack w="100%" spacing={2} alignItems="flex-end">
        <HStack spacing={0}>
          {showAttachButton && (
            <>
              <IconButton
                aria-label="Attach file"
                icon={<FaPaperclip />}
                variant="ghost"
                onClick={() => fileInputRef.current?.click()}
              />
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />
            </>
          )}
          {showEmojiButton && (
            <Popover placement="top-start">
              <PopoverTrigger>
                <IconButton aria-label="Select emoji" icon={<FaRegSmile />} variant="ghost" />
              </PopoverTrigger>
              <PopoverContent borderWidth={0} bg="transparent" w="350px">
                <PopoverArrow />
                <PopoverBody p={0}>
                  <Picker
                    data={data}
                    onEmojiSelect={onEmojiClick}
                    theme="light"
                    previewPosition="none"
                    categories={limitedEmojis ? ['reactions'] : allEmojiCategories}
                    custom={limitedEmojis ? customReactionEmojis : []}
                  />
                </PopoverBody>
              </PopoverContent>
            </Popover>
          )}
        </HStack>
        <Textarea
          flex="1"
          placeholder="Type a message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          rows={1}
          resize="none"
          borderRadius="none"
          bg="gray.100"
          border="none"
          _dark={{ bg: 'gray.700' }}
          _focus={{ 
            bg: 'gray.100', 
            _dark: { bg: 'gray.700' }, 
            borderColor: 'transparent',
            boxShadow: 'none' 
          }}
          overflow="hidden"
          minH="40px"
          maxH="150px"
          as={TextareaAutosize}
        />
        <IconButton
          aria-label="Send message"
          icon={<IoSendOutline />}
          color="black"
          variant="ghost"
          _hover={{ bg: 'transparent' }}
          isRound
          onClick={handleSendMessage}
          isLoading={isSending}
          isDisabled={!message.trim() || message.trim() === '<br>'}
        />
      </HStack>
      {selectedFile && (
        <AttachmentPreview
          file={selectedFile}
          isOpen={isOpen}
          onClose={() => { onClose(); setSelectedFile(null); }}
          onSend={handleSendAttachment}
          isSending={isSending}
        />
      )}
    </>
  );
};

export default ChatInput;
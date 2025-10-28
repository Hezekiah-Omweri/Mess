import React from 'react';
import { Box, Text, VStack, Image, HStack, Popover, PopoverTrigger, PopoverContent, PopoverBody, IconButton, Button, Tooltip, Avatar, Menu, MenuButton, MenuList, MenuItem } from '@chakra-ui/react';
import { format } from 'date-fns';
import { MessageStatus } from './MessageStatus';
import FilePreview from './chat/FilePreview'; // Import the new FilePreview component
import { FaRegSmile, FaReply, FaShare, FaRegEdit, FaRegTrashAlt, FaEllipsisH, FaRegCopy, FaRegSave } from 'react-icons/fa';
import { Message } from '../types';

interface MessageBubbleProps {
  _id: string;
  content: string;
  sender: {
    _id: string;
    name: string;
    avatar?: string;
  };
  createdAt: string;
  fileUrl?: string;
  fileType?: string;
  mimeType?: string; // Add mimeType to props
  fileSize?: number;
  duration?: number;
  isOwnMessage: boolean;
  status?: Message['status']; // Use the Message type for status
  reactions?: { emoji: string; user: { _id: string; name: string } }[];
  onAddReaction: (messageId: string, emoji: string) => void;
  onReply: (messageId: string) => void;
  onForward: (messageId: string) => void;
  onCopy: (messageId: string, content: string) => void;
  onEdit?: (messageId: string) => void;
  onDelete: (messageId: string) => void;
  onSaveAs?: (messageId: string, fileUrl?: string) => void;
}

const REACTION_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];
const OWN_MESSAGE_REACTION_EMOJIS = ['🙏', '😥', '😮', '😂', '❤️', '👍'];
const MessageBubble: React.FC<MessageBubbleProps> = ({ _id, content, sender, isOwnMessage, fileUrl, fileType, mimeType, fileSize, duration, status, createdAt, reactions = [], onAddReaction, onReply, onForward, onCopy, onEdit, onDelete, onSaveAs }) => {
  const groupedReactions = reactions.reduce((acc, reaction) => {
    if (!acc[reaction.emoji]) {
      acc[reaction.emoji] = [];
    }
    acc[reaction.emoji].push(reaction.user);
    return acc;
  }, {} as Record<string, { _id: string; name: string }[]>);

  const bubbleBox = (
    <Box
      bg={isOwnMessage ? "blue.100" : "gray.200"}
      color="gray.800"
      _dark={{ bg: isOwnMessage ? "blue.800" : "gray.700", color: "white" }}
      px={2.5}
      py={1.5}
      borderTopLeftRadius="xl"
      borderTopRightRadius="xl"
      borderBottomLeftRadius={isOwnMessage ? "xl" : "0"}
      borderBottomRightRadius={isOwnMessage ? "0" : "xl"}
      maxW="14cm"
      boxShadow="sm"
      mr={isOwnMessage ? '-20px' : '0'} ml={!isOwnMessage ? '-20px' : '0'}
      position="relative"
      _hover={{ '.reaction-button-group': { opacity: 1 } }}
      _after={{
        content: '""',
        position: "absolute",
        bottom: 0,
        height: "20px",
        width: "20px",
        bg: "transparent",
        ...(isOwnMessage
          ? { right: "-10px", borderBottomLeftRadius: "10px", boxShadow: "-5px 5px 0 0", color: "blue.100", _dark: { color: "blue.800" } }
          : {
              left: "-10px",
              borderBottomRightRadius: "10px",
              boxShadow: "5px 5px 0 0",
              color: "gray.200",
              _dark: { color: "gray.700" },
            }),
      }}
    >
      <VStack align="start" spacing={1}>
        {fileUrl && fileType && mimeType ? (
          <FilePreview fileUrl={fileUrl} fileType={fileType} mimeType={mimeType} fileSize={fileSize} duration={duration} />
        ) : null}
        {content ? (
          <Box
            whiteSpace="pre-wrap"
            wordBreak="break-word"
            mt={fileUrl ? 2 : 0} // Add margin-top if there's a file preview above
            dangerouslySetInnerHTML={{ __html: content }}
          />
        ) : null}
        <HStack
          alignSelf="flex-end"
          mt={1}
          spacing={1.5}
          color={isOwnMessage ? "gray.600" : "gray.500"}
        >
          <Text fontSize="11px" whiteSpace="nowrap">
            {format(new Date(createdAt), "p")}
          </Text>
          {isOwnMessage && (
            <Box>
              <MessageStatus status={status} />
            </Box>
          )}
        </HStack>
        {Object.keys(groupedReactions).length > 0 && (
          <HStack spacing={1} position="absolute" bottom="-12px" right="10px" zIndex={1} bg="white" _dark={{ bg: "gray.600" }} boxShadow="md" borderRadius="full" px={1.5} py={0.5}>
            {Object.entries(groupedReactions).map(([emoji, users]) => (
              <Tooltip key={emoji} label={users.map((u) => u.name).join(", ")} placement="top" hasArrow>
                <Text cursor="default" fontSize="sm">
                  {emoji}{" "}
                  {users.length > 1 && (
                    <Text as="span" fontSize="xs" color="gray.500">
                      {users.length}
                    </Text>
                  )}
                </Text>
              </Tooltip>
            ))}
          </HStack>
        )}
      </VStack>
      <HStack
        className="reaction-button-group"
        position="absolute"
        top="-16px"
        right={isOwnMessage ? '0' : undefined}
        left={isOwnMessage ? undefined : '0'}
        opacity={0}
        transition="opacity 0.2s"
        zIndex={10}
        spacing={0.5}
        bg="white"
        _dark={{ bg: 'gray.700' }}
        boxShadow="md"
        borderRadius="full"
        p={0.5}
      >
        {isOwnMessage ? (
          <>
            <Menu placement="top" offset={[0, 8]}>
              <MenuButton as={IconButton} aria-label="More options" icon={<FaEllipsisH />} size="xs" isRound variant="ghost" />
              <MenuList minW="150px">
                  <MenuItem icon={<FaRegCopy />} onClick={() => onCopy(_id, content)}>Copy</MenuItem>
                  <MenuItem icon={<FaReply />} onClick={() => onReply(_id)}>Reply</MenuItem>
                  <MenuItem icon={<FaShare />} onClick={() => onForward(_id)}>Forward</MenuItem>
                  <MenuItem icon={<FaRegTrashAlt />} onClick={() => onDelete(_id)}>Delete</MenuItem>
              </MenuList>
            </Menu>
            <Popover placement={isOwnMessage ? 'bottom-end' : 'bottom-start'} offset={isOwnMessage ? [-57, -43] : [57, -43]}>
              <PopoverTrigger>
                <IconButton aria-label="Add reaction" icon={<FaRegSmile />} size="xs" isRound variant="ghost" />
              </PopoverTrigger>
              <PopoverContent w="auto" bg="transparent" borderWidth={0} boxShadow="none">
                <PopoverBody>
                  <HStack spacing={0}>
                    {OWN_MESSAGE_REACTION_EMOJIS.map((emoji) => (
                      <Button key={emoji} variant="ghost" size="sm" fontSize="2xl" onClick={() => onAddReaction(_id, emoji)} px={1}>
                        {emoji}
                      </Button>
                    ))}
                  </HStack>
                </PopoverBody>
              </PopoverContent>
            </Popover>
          </>
        ) : (
          <>
            <Popover placement={isOwnMessage ? 'bottom-end' : 'bottom-start'} offset={isOwnMessage ? [-57, -43] : [57, -43]}>
              <PopoverTrigger>
                <IconButton aria-label="Add reaction" icon={<FaRegSmile />} size="xs" isRound variant="ghost" />
              </PopoverTrigger>
              <PopoverContent w="auto" bg="transparent" borderWidth={0} boxShadow="none">
                <PopoverBody>
                  <HStack spacing={0}>
                    {REACTION_EMOJIS.map((emoji) => (
                      <Button key={emoji} variant="ghost" size="sm" fontSize="2xl" onClick={() => onAddReaction(_id, emoji)} px={1}>
                        {emoji}
                      </Button>
                    ))}
                  </HStack>
                </PopoverBody>
              </PopoverContent>
            </Popover>
            <Menu placement="top" offset={[0, 8]}>
              <MenuButton as={IconButton} aria-label="More options" icon={<FaEllipsisH />} size="xs" isRound variant="ghost" />
              <MenuList minW="150px">
                  <MenuItem icon={<FaReply />} onClick={() => onReply(_id)}>Reply</MenuItem>
                  <MenuItem icon={<FaRegCopy />} onClick={() => onCopy(_id, content)}>Copy</MenuItem>
                  <MenuItem icon={<FaShare />} onClick={() => onForward(_id)}>Forward</MenuItem>
                  {fileUrl && <MenuItem icon={<FaRegSave />} onClick={() => onSaveAs?.(_id, fileUrl)}>Save As</MenuItem>}
                  <MenuItem icon={<FaRegTrashAlt />} onClick={() => onDelete(_id)}>Delete</MenuItem>
              </MenuList>
            </Menu>
          </>
        )}
      </HStack>
    </Box>
  );

  return (
    <Box overflow="visible" py="2" px="1">
      <HStack spacing={2} align="center" justify={isOwnMessage ? "flex-end" : "flex-start"} ml={isOwnMessage ? "auto" : "1in"} mr={isOwnMessage ? "1in" : "auto"}>
        {!isOwnMessage && <Avatar size="sm" name={sender.name} src={sender.avatar} mr="0.7cm" />}
        {bubbleBox}
        {isOwnMessage && <Avatar size="sm" name={sender.name} src={sender.avatar} ml="0.7cm" />}
      </HStack>
    </Box>
  );
};


export default MessageBubble;

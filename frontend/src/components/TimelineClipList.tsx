import React from 'react';
import {
  Box,
  HStack,
  AspectRatio,
  Image,
  Button,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Icon,
  IconButton,
} from '@chakra-ui/react';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { CloseIcon } from '@chakra-ui/icons';
import { FaChevronRight } from 'react-icons/fa';
import { Clip } from './types';

interface TimelineClipListProps {
  clips: Clip[];
  activeClipIndex: number;
  onClipsUpdate: (clips: Clip[], newActiveIndex?: number) => void;
  onDelete: (index: number) => void;
  onSetTransition: (clipIndex: number, transition?: 'fade' | 'slide') => void;
  onDragEnd: (result: DropResult) => void;
}

const TimelineClipList: React.FC<TimelineClipListProps> = ({
  clips,
  activeClipIndex,
  onClipsUpdate,
  onDelete,
  onSetTransition,
  onDragEnd,
}) => {
  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Droppable droppableId="timeline" direction="horizontal">
        {(provided) => (
          <HStack {...provided.droppableProps} ref={provided.innerRef} spacing={2} overflowX="auto" pb={2}>
            {clips.map((clip, index) => (
              <React.Fragment key={clip.url}>
                <Draggable draggableId={clip.url} index={index}>
                  {(provided) => (
                    <Box ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps} position="relative">
                      <AspectRatio ratio={9 / 16} w="50px" onClick={() => onClipsUpdate(clips, index)} cursor="pointer" borderRadius="sm" overflow="hidden" border="2px solid" borderColor={index === activeClipIndex ? 'purple.500' : 'transparent'}>
                        {clip.file.type.startsWith('video') ? <video src={clip.url} style={{ objectFit: 'cover' }} /> : <Image src={clip.url} objectFit="cover" />}
                      </AspectRatio>
                      {index === activeClipIndex && <IconButton aria-label="Delete clip" icon={<CloseIcon />} size="xs" colorScheme="red" isRound position="absolute" top="-5px" right="-5px" onClick={() => onDelete(index)} />}
                    </Box>
                  )}
                </Draggable>
                {index < clips.length - 1 && (
                  <Box alignSelf="center">
                    <Menu>
                      <MenuButton as={Button} size="xs" variant="ghost" p={0} minW={0} h="auto">
                        <Icon as={FaChevronRight} color={clip.transition ? 'purple.500' : 'gray.400'} />
                      </MenuButton>
                      <MenuList>
                        <MenuItem onClick={() => onSetTransition(index, 'fade')}>Fade</MenuItem>
                        <MenuItem onClick={() => onSetTransition(index, 'slide')}>Slide</MenuItem>
                        <MenuItem onClick={() => onSetTransition(index, undefined)}>None</MenuItem>
                      </MenuList>
                    </Menu>
                  </Box>
                )}
              </React.Fragment>
            ))}
            {provided.placeholder}
          </HStack>
        )}
      </Droppable>
    </DragDropContext>
  );
};

export default TimelineClipList;
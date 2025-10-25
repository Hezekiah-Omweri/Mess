import React from 'react';
import { Box, Image } from '@chakra-ui/react';
import DraggableCore from 'react-draggable';
import { StickerOverlay } from './types';

interface StickerOverlayItemProps {
  sticker: StickerOverlay;
  isActive: boolean;
  onDrag: (e: any, data: { x: number, y: number }) => void;
  onFocus: () => void;
  onResize: (e: any, data: { deltaX: number, deltaY: number }) => void;
}

const StickerOverlayItem: React.FC<StickerOverlayItemProps> = ({ sticker, isActive, onDrag, onFocus, onResize }) => {
  return (
    <DraggableCore
      onDrag={onDrag}
      onStart={onFocus}
    >
      <Box
        position="absolute"
        top={`${sticker.position.y}%`}
        left={`${sticker.position.x}%`}
        transform="translate(-50%, -50%)"
        w={`${sticker.size.width}px`}
        h={`${sticker.size.height}px`}
        cursor="move"
        onMouseDown={onFocus}
        outline={isActive ? '2px dashed purple' : 'none'}
        p={1}
      >
        <Image src={sticker.url} w="100%" h="100%" objectFit="contain" userSelect="none" pointerEvents="none" />
        {isActive && (
          <DraggableCore onDrag={onResize}>
            <Box
              position="absolute"
              bottom="-5px"
              right="-5px"
              w="15px"
              h="15px"
              bg="purple.500"
              borderRadius="full"
              cursor="nwse-resize"
            />
          </DraggableCore>
        )}
      </Box>
    </DraggableCore>
  );
};

export default StickerOverlayItem;
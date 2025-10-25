import React from 'react';
import {
  VStack,
  HStack,
  Button,
  Box,
  Text,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  SliderThumb,
} from '@chakra-ui/react';
import EditorToolSection from './EditorToolSection';
import { TextOverlay } from './types';

type AnimationType = 'fade-in' | 'slide-up' | 'typewriter' | 'scale-up' | 'drop-in';

interface OverlayToolsProps {
  activeOverlayId: string | null;
  activeStickerId: string | null;
  textOverlays: TextOverlay[];
  onAddText: () => void;
  onAddSticker: () => void;
  onDeleteOverlay: () => void;
  onColorChange: (color: string) => void;
  onFontChange: (font: string) => void;
  onSizeChange: (size: number) => void;
  onAnimationChange: (animation: AnimationType) => void;
}

const textColors = ['white', 'black', 'yellow', '#ff006e', '#3a86ff'];
const fontFamilies = ['sans-serif', 'serif', 'monospace', 'cursive'];
const animations: { id: AnimationType; name: string }[] = [
  { id: 'fade-in', name: 'Fade In' },
  { id: 'slide-up', name: 'Slide Up' },
  { id: 'typewriter', name: 'Typewriter' },
  { id: 'scale-up', name: 'Scale Up' },
  { id: 'drop-in', name: 'Drop In' },
];

const OverlayTools: React.FC<OverlayToolsProps> = ({
  activeOverlayId,
  activeStickerId,
  textOverlays,
  onAddText,
  onAddSticker,
  onDeleteOverlay,
  onColorChange,
  onFontChange,
  onSizeChange,
  onAnimationChange,
}) => {
  const activeTextOverlay = textOverlays.find(o => o.id === activeOverlayId);

  return (
    <EditorToolSection title="Overlays">
      <VStack align="stretch" spacing={3}>
        <HStack>
          <Button onClick={onAddText} size="sm" flex={1}>Add Text</Button>
          <Button onClick={onAddSticker} size="sm" flex={1}>Add Sticker</Button>
        </HStack>
        {(activeOverlayId || activeStickerId) && (
          <Button colorScheme="red" size="xs" onClick={onDeleteOverlay}>
            Delete Selected Overlay
          </Button>
        )}
        {/* Text editing tools only show if a text overlay is active */}
        {activeTextOverlay && (
          <>
            <HStack>
              <Text fontSize="xs" w="50px">Color:</Text>
              {textColors.map(color => (
                <Box key={color} as="button" w="20px" h="20px" bg={color} borderRadius="full" border="2px solid" borderColor={activeTextOverlay.color === color ? 'purple.500' : 'gray.200'} onClick={() => onColorChange(color)} />
              ))}
            </HStack>
            <HStack>
              <Text fontSize="xs" w="50px">Font:</Text>
              {fontFamilies.map(font => (
                <Button key={font} size="xs" fontFamily={font} isActive={activeTextOverlay.fontFamily === font} onClick={() => onFontChange(font)}>{font.charAt(0).toUpperCase() + font.slice(1)}</Button>
              ))}
            </HStack>
            <HStack>
              <Text fontSize="xs" w="50px">Size:</Text>
              <Slider
                aria-label='font-size-slider'
                value={activeTextOverlay.fontSize || 24}
                onChangeEnd={onSizeChange} min={12} max={72}
              ><SliderTrack><SliderFilledTrack bg="purple.500" /></SliderTrack><SliderThumb /></Slider>
            </HStack>
            <HStack>
              <Text fontSize="xs" w="50px">Animate:</Text>
              {animations.map(anim => (
                <Button key={anim.id} size="xs" isActive={activeTextOverlay.animation === anim.id} onClick={() => onAnimationChange(anim.id)}>{anim.name}</Button>
              ))}
            </HStack>
          </>
        )}
      </VStack>
    </EditorToolSection>
  );
};

export default OverlayTools;
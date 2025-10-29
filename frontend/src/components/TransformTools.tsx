import React from 'react';
import {
  VStack,
  Box,
  FormLabel,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  SliderThumb,
  HStack,
  Button,
} from '@chakra-ui/react';
import EditorToolSection from './EditorToolSection';
import { Clip } from './types';

interface TransformToolsProps {
  activeClip: Clip;
  onClipUpdate: (property: keyof Clip, value: any) => void;
}

const TransformTools: React.FC<TransformToolsProps> = ({ activeClip, onClipUpdate }) => {
  const handleRotate = () => {
    const currentRotation = activeClip.rotation ?? 0;
    const newRotation = (currentRotation + 90) % 360;
    onClipUpdate('rotation', newRotation);
  };

  const handleFlip = (direction: 'horizontal' | 'vertical') => {
    if (direction === 'horizontal') {
      onClipUpdate('flipHorizontal', !activeClip.flipHorizontal);
    } else {
      onClipUpdate('flipVertical', !activeClip.flipVertical);
    }
  };

  return (
    <EditorToolSection title="Transform">
      <VStack spacing={4} align="stretch">
        <Box>
          <FormLabel fontSize="sm">Zoom</FormLabel>
          <Slider
            aria-label='zoom-slider'
            value={(activeClip.zoom ?? 1) * 100}
            min={100} max={200}
            onChangeEnd={(val) => onClipUpdate('zoom', val / 100)}
          >
            <SliderTrack><SliderFilledTrack bg="purple.500" /></SliderTrack><SliderThumb />
          </Slider>
        </Box>
        <Box>
          <FormLabel fontSize="sm">Pan (X-axis)</FormLabel>
          <Slider aria-label='pan-x-slider' value={activeClip.pan?.x ?? 50} onChangeEnd={(val) => onClipUpdate('pan', { ...activeClip.pan, x: val })}>
            <SliderTrack><SliderFilledTrack bg="purple.500" /></SliderTrack><SliderThumb />
          </Slider>
        </Box>
        <Box>
          <FormLabel fontSize="sm">Pan (Y-axis)</FormLabel>
          <Slider aria-label='pan-y-slider' value={activeClip.pan?.y ?? 50} onChangeEnd={(val) => onClipUpdate('pan', { ...activeClip.pan, y: val })}>
            <SliderTrack><SliderFilledTrack bg="purple.500" /></SliderTrack><SliderThumb />
          </Slider>
        </Box>
        <HStack>
          <Button size="sm" flex={1} onClick={handleRotate}>Rotate 90°</Button>
          <Button size="sm" flex={1} onClick={() => handleFlip('horizontal')}>Flip H</Button>
          <Button size="sm" flex={1} onClick={() => handleFlip('vertical')}>Flip V</Button>
        </HStack>
      </VStack>
    </EditorToolSection>
  );
};

export default TransformTools;
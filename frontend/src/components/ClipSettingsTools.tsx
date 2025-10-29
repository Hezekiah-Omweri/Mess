import React from 'react';
import {
  VStack,
  HStack,
  Button,
  Input,
  Text,
  Select,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  SliderThumb,
} from '@chakra-ui/react';
import EditorToolSection from './EditorToolSection';
import { Clip, Watermark } from './types';

interface ClipSettingsToolsProps {
  activeClip: Clip;
  onClipUpdate: (clips: Clip[], newActiveIndex?: number) => void;
  clips: Clip[];
  activeClipIndex: number;
  watermark: Watermark | null | undefined;
  onWatermarkUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onWatermarkChange: (prop: keyof Watermark, value: any) => void;
}

const ClipSettingsTools: React.FC<ClipSettingsToolsProps> = ({
  activeClip,
  onClipUpdate,
  clips,
  activeClipIndex,
  watermark,
  onWatermarkUpload,
  onWatermarkChange,
}) => {
  return (
    <>
      {activeClip.file.type.startsWith('video') && (
        <EditorToolSection title="Clip Speed">
          <HStack spacing={2}>
            {[0.5, 1, 1.5, 2].map(rate => (
              <Button
                key={rate}
                size="sm"
                isActive={(activeClip.playbackRate ?? 1) === rate}
                onClick={() => onClipUpdate(clips.map((c, i) => i === activeClipIndex ? { ...c, playbackRate: rate } : c), activeClipIndex)}
              >
                {rate}x
              </Button>
            ))}
          </HStack>
        </EditorToolSection>
      )}
      <EditorToolSection title="Watermark">
        <VStack spacing={3} align="stretch">
          <Input type="file" accept="image/*" onChange={onWatermarkUpload} p={1} variant="unstyled" size="sm" />
          {watermark?.url && (
            <>
              <HStack>
                <Text fontSize="xs" w="60px">Position:</Text>
                <Select size="sm" value={watermark.position} onChange={(e) => onWatermarkChange('position', e.target.value)}>
                  <option value="top-left">Top Left</option><option value="top-right">Top Right</option><option value="bottom-left">Bottom Left</option><option value="bottom-right">Bottom Right</option>
                </Select>
              </HStack>
              <HStack>
                <Text fontSize="xs" w="60px">Opacity:</Text>
                <Slider aria-label='watermark-opacity' value={watermark.opacity * 100} onChangeEnd={(val) => onWatermarkChange('opacity', val / 100)}><SliderTrack><SliderFilledTrack /></SliderTrack><SliderThumb /></Slider>
              </HStack>
            </>
          )}
        </VStack>
      </EditorToolSection>
    </>
  );
};

export default ClipSettingsTools;
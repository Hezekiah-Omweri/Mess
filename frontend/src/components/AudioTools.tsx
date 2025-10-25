import React from 'react';
import {
  VStack,
  HStack,
  Button,
} from '@chakra-ui/react';
import EditorToolSection from './EditorToolSection';

interface AudioEffect {
  id: string;
  name: string;
}

interface AudioToolsProps {
  audioEffects: AudioEffect[];
  selectedAudioEffect: string;
  isProcessingAudio: boolean;
  isRecording: boolean;
  onAudioEffectSelect: (effectId: string) => void;
  onBeatSync: () => void;
  onSfxOpen: () => void;
  onToggleRecording: () => void;
}

const AudioTools: React.FC<AudioToolsProps> = ({
  audioEffects,
  selectedAudioEffect,
  isProcessingAudio,
  isRecording,
  onAudioEffectSelect,
  onBeatSync,
  onSfxOpen,
  onToggleRecording,
}) => {
  return (
    <EditorToolSection title="Audio Tools">
      <VStack align="stretch" spacing={3}>
        <HStack spacing={2} overflowX="auto" pb={2}>
          {audioEffects.map(effect => (
            <Button
              key={effect.id}
              size="sm"
              isActive={selectedAudioEffect === effect.id}
              onClick={() => onAudioEffectSelect(effect.id)}
              isLoading={isProcessingAudio && selectedAudioEffect === effect.id}
            >
              {effect.name}
            </Button>
          ))}
          <Button size="sm" variant="outline" colorScheme="yellow" onClick={onBeatSync} isLoading={isProcessingAudio}>Beat-Sync ✨</Button>
          <Button size="sm" variant="outline" onClick={onSfxOpen}>SFX 🔊</Button>
        </HStack>
        <Button colorScheme={isRecording ? 'red' : 'purple'} size="sm" onClick={onToggleRecording}>
          {isRecording ? 'Stop Recording' : 'Record Voice-over'}
        </Button>
      </VStack>
    </EditorToolSection>
  );
};

export default AudioTools;
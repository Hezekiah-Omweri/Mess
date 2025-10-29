import React from 'react';
import {
  VStack,
  FormControl,
  FormLabel,
  Input,
  Flex,
  Button,
  Textarea,
  HStack,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  MenuDivider,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  SliderThumb,
  Progress,
  Box,
} from '@chakra-ui/react';
import VideoEditor from './VideoEditor';
import EditorToolSection from './EditorToolSection';
import { Clip, EditorState, TextOverlay } from './types';
import { MomentCreatorState, MomentCreatorActions } from '../hooks/useMomentCreator';

interface GiftGate {
  giftType: 'Rose' | 'Chicken' | 'Goat';
  unlockTime: number;
}

interface Poll {
  question: string;
  options: string[];
}

interface MomentEditorDetailsProps {
  state: MomentCreatorState;
  actions: MomentCreatorActions;
}

const MomentEditorDetails: React.FC<MomentEditorDetailsProps> = ({ state, actions }) => {
  const {
    clips, activeClipIndex, editorState, caption, isGeneratingCaption, isLoading, uploadProgress,
    backgroundMusic, musicVolume, taggedProductIds, poll, giftGate
  } = state;
  const {
    handleFileChange, handleClipsUpdate, setEditorState, setCaption,
    handleGenerateCaption, handleMusicChange, setMusicVolume, handleSaveDraft,
    handleLoadDraft, setStep, setGiftGate
  } = actions;

  return (
    <VStack spacing={4}>
      <FormControl isRequired>
        <FormLabel>Upload Clips</FormLabel>
        <Input type="file" accept="video/*" onChange={handleFileChange} p={1} variant="unstyled" multiple />
        {isLoading && <Progress value={uploadProgress} size="xs" colorScheme="purple" mt={2} />}
      </FormControl>
      {clips.length > 0 && (
        <VideoEditor
          clips={clips}
          activeClipIndex={activeClipIndex}
          onClipsUpdate={handleClipsUpdate}
          poll={poll}
          initialState={editorState}
          isMusicPlaying={!!backgroundMusic}
          onStateChange={setEditorState}
        />
      )}
      <FormControl isRequired mt={4}>
        <Flex justify="space-between" align="center" mb={2}>
          <FormLabel m={0}>Caption</FormLabel>
          <Button size="xs" onClick={handleGenerateCaption} isLoading={isGeneratingCaption}>
            Generate with AI ✨
          </Button>
        </Flex>
        <Textarea value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Describe your moment..." />
      </FormControl>
      <FormControl>
        <FormLabel>Background Music (Optional)</FormLabel>
        <Input type="file" accept="audio/*" onChange={handleMusicChange} p={1} variant="unstyled" />
      </FormControl>
      {backgroundMusic && (
        <EditorToolSection title="Audio Mixer">
          <audio src={backgroundMusic.url} controls loop style={{ width: '100%', height: '40px', marginTop: '4px' }} />
          <VStack spacing={4} align="stretch">
            <Box>
              <FormLabel fontSize="sm">Background Music Volume</FormLabel>
              <Slider aria-label="music-volume-slider" value={musicVolume} onChange={setMusicVolume}>
                <SliderTrack><SliderFilledTrack bg="green.500" /></SliderTrack><SliderThumb />
              </Slider>
            </Box>
            <Box>
              <FormLabel fontSize="sm">Clip Volume</FormLabel>
              <Slider aria-label="clip-volume-slider" value={(clips[activeClipIndex]?.volume ?? 1) * 100} onChangeEnd={(val) => handleClipsUpdate(clips.map((c, i) => i === activeClipIndex ? { ...c, volume: val / 100 } : c), activeClipIndex)} isDisabled={!backgroundMusic}>
                <SliderTrack><SliderFilledTrack bg="purple.500" /></SliderTrack><SliderThumb />
              </Slider>
            </Box>
          </VStack>
        </EditorToolSection>
      )}
      <HStack w="full"><Button onClick={handleSaveDraft} size="sm" flex={1}>Save Draft</Button><Button onClick={handleLoadDraft} size="sm" flex={1}>Load Draft</Button></HStack>
      <Button w="full" onClick={() => setStep('tagging')}>Tag Products ({taggedProductIds.length})</Button>
      <Button w="full" onClick={() => setStep('poll')}>{poll ? 'Edit Poll' : 'Add Poll'}</Button>
      <Menu>
        <MenuButton as={Button} w="full">{giftGate ? `Gated: ${giftGate.giftType}` : 'Set Gift-Gate'}</MenuButton>
        <MenuList>
          <MenuItem onClick={() => setGiftGate({ giftType: 'Rose', unlockTime: 10 })}>Require 🌹 Rose</MenuItem>
          <MenuItem onClick={() => setGiftGate({ giftType: 'Chicken', unlockTime: 10 })}>Require 🐔 Chicken</MenuItem>
          <MenuItem onClick={() => setGiftGate({ giftType: 'Goat', unlockTime: 10 })}>Require 🐐 Goat</MenuItem>
          <MenuDivider />
          <MenuItem onClick={() => setGiftGate(null)}>Remove Gift-Gate</MenuItem>
        </MenuList>
      </Menu>
    </VStack>
  );
};

export default MomentEditorDetails;
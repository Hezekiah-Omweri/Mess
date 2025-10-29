import React, { useState, useEffect } from 'react';
import {
  Box,
  HStack,
  Button,
  RangeSlider,
  RangeSliderTrack,
  RangeSliderFilledTrack,
  RangeSliderThumb,
  FormControl,
  FormLabel,
} from '@chakra-ui/react';
import { DropResult } from 'react-beautiful-dnd';
import { Clip } from './types';
import TimelineClipList from './TimelineClipList';
import TimelineTrack from './TimelineTrack';
import VoiceOverTrack from './VoiceOverTrack';

interface TimelineProps {
  clips: Clip[];
  activeClip: Clip;
  activeClipIndex: number;
  beatTimestamps: number[];
  onClipsUpdate: (clips: Clip[], newActiveIndex?: number) => void;
  onTrimEnd: (values: number[]) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  videoRef: React.RefObject<HTMLVideoElement>;
  onVoiceOverTrim: (values: number[]) => void;
  voiceOverTrim: number[];
  voiceOver: string | null;
}

const Timeline: React.FC<TimelineProps> = ({
  clips, activeClip, activeClipIndex, beatTimestamps, onClipsUpdate, onTrimEnd,
  undo, redo, canUndo, canRedo, videoRef, voiceOver, onVoiceOverTrim, voiceOverTrim
}) => {
  const [trimValues, setTrimValues] = useState([0, 100]);

  // Reset trim slider when active clip changes
  useEffect(() => {
    setTrimValues([0, 100]);
  }, [activeClipIndex]);

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(clips);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    const newActiveIndex = items.findIndex(item => item.url === activeClip.url);
    onClipsUpdate(items, newActiveIndex);
  };

  const handleSplit = () => {
    const video = videoRef.current;
    if (!video || video.duration <= 0) return;

    const splitTime = video.currentTime;
    const splitPercentage = (splitTime / video.duration) * 100;

    const originalClip = clips[activeClipIndex];
    const clip1 = { ...originalClip, endTime: splitPercentage };
    const clip2 = { ...originalClip, url: originalClip.url + '#split' + Date.now(), startTime: splitPercentage };

    const newClips = [...clips];
    newClips.splice(activeClipIndex, 1, clip1, clip2);
    onClipsUpdate(newClips, activeClipIndex);
  };

  const handleDelete = (indexToDelete: number) => {
    const newClips = clips.filter((_, index) => index !== indexToDelete);
    let newActiveIndex = activeClipIndex;
    if (activeClipIndex >= newClips.length) {
      newActiveIndex = newClips.length - 1;
    }
    onClipsUpdate(newClips, newActiveIndex);
  };

  const handleSetTransition = (clipIndex: number, transition?: 'fade' | 'slide') => {
    const updatedClips = clips.map((clip, index) => {
      if (index === clipIndex) {
        return { ...clip, transition };
      }
      return clip;
    });
    onClipsUpdate(updatedClips);
  };


  return (
    <FormControl>
      <FormLabel>Editor Timeline</FormLabel>
      <HStack mb={2}>
        <Button onClick={undo} isDisabled={!canUndo} size="xs">Undo</Button>
        <Button onClick={redo} isDisabled={!canRedo} size="xs">Redo</Button>
      </HStack>
      <Box p={2} bg="gray.100" borderRadius="md">
        <TimelineClipList
          clips={clips}
          activeClipIndex={activeClipIndex}
          onClipsUpdate={onClipsUpdate}
          onDelete={handleDelete}
          onSetTransition={handleSetTransition}
          onDragEnd={onDragEnd}
        />
        {activeClip.file.type.startsWith('video') && (
          <Button size="xs" mt={2} onClick={handleSplit} isDisabled={!videoRef.current || videoRef.current.paused}>Split Clip</Button>
        )}
        <TimelineTrack showTrimmer={activeClip.file.type.startsWith('video')} onTrim={setTrimValues} onTrimEnd={onTrimEnd} beatTimestamps={beatTimestamps} trimValues={trimValues} />
        {voiceOver && <VoiceOverTrack voiceOverUrl={voiceOver} trimValues={voiceOverTrim} onTrimChange={onVoiceOverTrim} />}
      </Box>
    </FormControl>
  );
};

export default Timeline;
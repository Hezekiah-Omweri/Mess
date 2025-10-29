import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Input,
  Image,
  FormControl,
  FormLabel,
  HStack,
  Progress,
  Button,
  Text,
  useToast,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  Menu,
  VStack,
  MenuButton,
  MenuList,
  MenuItem,
  RangeSlider,
  RangeSliderTrack,
  RangeSliderFilledTrack,
  RangeSliderThumb,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  Tooltip,
  Icon,
  Flex,
} from '@chakra-ui/react';
import { CloseIcon } from '@chakra-ui/icons';
import DraggableCore from 'react-draggable';
import { mockLuts, mockStyleTransfer, mockAudioEffects, mockSoundEffects } from './mockData';
import { Poll } from './PollEditor';
import AITools from './AITools';
import StickerSearch from './StickerSearch';
import { useVideoEditorState } from '../hooks/useVideoEditorState';
import EditorToolSection from './EditorToolSection';
import { Clip, TextOverlay, StickerOverlay, EditorState, Watermark } from './types';
import VideoPreview from './VideoPreview';
import Timeline from './Timeline';
import OverlayTools from './OverlayTools';
import AudioTools from './AudioTools';
import TransformTools from './TransformTools';
import VisualEffectsTools from './VisualEffectsTools';
import ClipSettingsTools from './ClipSettingsTools';


interface VideoEditorProps {
  clips: Clip[];
  activeClipIndex: number;
  onClipsUpdate: (clips: Clip[], newActiveIndex?: number) => void;
  poll: Poll | null;
  initialState?: EditorState | null;
  onStateChange: (state: EditorState) => void;
  isMusicPlaying: boolean;
}

const VideoEditor: React.FC<VideoEditorProps> = ({ clips, activeClipIndex, onClipsUpdate, poll, initialState, onStateChange, isMusicPlaying }) => {
  const toast = useToast();
  const {
    editorState, setEditorState, undo, redo, canUndo, canRedo,
    isProcessingAudio, activeOverlayId, activeStickerId, isRecording, voiceOver,
    handleAudioEffectSelection, handleBeatSync, handleAddText, handleSubtitlesGenerated, handleDeleteOverlay, 
    handleStickerSelect, handleWatermarkUpload, handleToggleRecording, dispatch,
  } = useVideoEditorState({
    initialState,
    onStateChange,
  });

  const [voiceOverTrim, setVoiceOverTrim] = useState([0, 100]);
  const { isOpen: isSfxOpen, onOpen: onSfxOpen, onClose: onSfxClose } = useDisclosure();
  const { isOpen: isStickerModalOpen, onOpen: onStickerModalOpen, onClose: onStickerModalClose } = useDisclosure();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const activeClip = clips[activeClipIndex];

  const { selectedLut, selectedStyle, beatTimestamps, textOverlays, stickerOverlays, selectedAudioEffect, watermark } = editorState;

  // Effect to handle video trimming logic
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const updateCurrentTime = () => setCurrentTime(video.currentTime);
    video.addEventListener('timeupdate', updateCurrentTime);

    return () => {
      video.removeEventListener('timeupdate', updateCurrentTime);
    };
  }, [activeClip.url]); // Re-run if clip changes

  const handleTrimEnd = (values: number[]) => {
    const video = videoRef.current;
    if (!video) return;
    const [startPercent] = values;
    video.currentTime = (video.duration * startPercent) / 100;
  };

  // Effect to set video volume
  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      // Default to 1 (100%) if volume is not set
      // Mute clip if background music is playing
      video.volume = isMusicPlaying ? 0 : (activeClip.volume ?? 1);
    }
  }, [activeClip.volume, activeClip.url, isMusicPlaying]);

  const handleTextChange = (id: string, newText: string) => {
    setEditorState(prev => ({
      ...prev, textOverlays: prev.textOverlays.map(overlay =>
        overlay.id === id ? { ...overlay, text: newText } : overlay
      )
    }));
  };

  const handleDrag = (id: string, e: any, data: { x: number, y: number }) => {
    const previewBox = e.target.closest('.video-preview-box');
    if (!previewBox) return;
    const rect = previewBox.getBoundingClientRect();
    const x = ((data.x / rect.width) * 100);
    const y = ((data.y / rect.height) * 100);

    setEditorState(prev => ({ ...prev, textOverlays: prev.textOverlays.map(o => o.id === id ? { ...o, position: { x, y } } : o) }));
  };

  const handleTextColorChange = (color: string) => {
    if (!activeOverlayId) return;
    setEditorState(prev => ({ ...prev, textOverlays: prev.textOverlays.map(o => o.id === activeOverlayId ? { ...o, color } : o) }));
  };

  const handleFontSizeChange = (size: number) => {
    if (!activeOverlayId) return;
    setEditorState(prev => ({ ...prev, textOverlays: prev.textOverlays.map(o => o.id === activeOverlayId ? { ...o, fontSize: size } : o) }));
  };

  const handleFontFamilyChange = (font: string) => {
    if (!activeOverlayId) return;
    setEditorState(prev => ({ ...prev, textOverlays: prev.textOverlays.map(o => o.id === activeOverlayId ? { ...o, fontFamily: font } : o) }));
  };

  const handleTextAnimationChange = (animation: 'fade-in' | 'slide-up' | 'typewriter' | 'scale-up' | 'drop-in') => {
    if (!activeOverlayId) return;
    setEditorState(prev => ({ ...prev, textOverlays: prev.textOverlays.map(o => o.id === activeOverlayId ? { ...o, animation } : o) }));
  };

  const handleStickerDragStart = (id: string) => {
    // This local state now controls the active overlay for UI feedback (e.g., borders)
    dispatch({ type: 'SET_ACTIVE_OVERLAY', payload: { stickerId: id, overlayId: null } });
  };
  const handleTextDragStart = (id: string) => {
    dispatch({ type: 'SET_ACTIVE_OVERLAY', payload: { stickerId: null, overlayId: id } });
  };

  const handleStickerDrag = (id: string, e: any, data: { x: number, y: number }) => {
    const previewBox = e.target.closest('.video-preview-box');
    if (!previewBox) return;
    const rect = previewBox.getBoundingClientRect();
    const x = ((data.x / rect.width) * 100);
    const y = ((data.y / rect.height) * 100);

    setEditorState(prev => ({ ...prev, stickerOverlays: prev.stickerOverlays.map(o => o.id === id ? { ...o, position: { x, y } } : o) }));
  };

  const handleStickerResize = (id: string, e: any, data: { deltaX: number, deltaY: number }) => {
    setEditorState(prev => ({
      ...prev, stickerOverlays: prev.stickerOverlays.map(s =>
        s.id === id ? { ...s, size: { width: s.size.width + data.deltaX, height: s.size.height + data.deltaY } } : s
      )
    }));
  };

  if (!activeClip) return null;
  
  const handleClipUpdate = (property: keyof Clip, value: any) => {
    onClipsUpdate(
      clips.map((c, i) => (i === activeClipIndex ? { ...c, [property]: value } : c)),
      activeClipIndex
    );
  };

  const handleWatermarkChange = (prop: keyof Watermark, value: any) => {
    if (!watermark) return;
    setEditorState(prev => ({ ...prev, watermark: { ...prev.watermark!, [prop]: value } }));
  };

  return (
    <VStack spacing={4}>
      <VideoPreview
        activeClip={activeClip}
        videoRef={videoRef}
        filter={mockLuts.find(l => l.id === selectedLut)?.filter || 'none'}
        poll={poll}
        textOverlays={textOverlays}
        stickerOverlays={stickerOverlays}
        activeStickerId={activeStickerId}
        onTextDrag={handleDrag}
        onTextFocus={handleTextDragStart}
        onTextChange={handleTextChange}
        onStickerDrag={handleStickerDrag}
        onStickerFocus={handleStickerDragStart}
        onStickerResize={handleStickerResize}
        watermark={watermark}
      />

      <Timeline
        clips={clips}
        activeClip={activeClip}
        activeClipIndex={activeClipIndex}
        beatTimestamps={beatTimestamps}
        onClipsUpdate={onClipsUpdate}
        onTrimEnd={handleTrimEnd}
        undo={undo}
        redo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
        videoRef={videoRef}
        onVoiceOverTrim={setVoiceOverTrim}
        voiceOverTrim={voiceOverTrim}
        voiceOver={voiceOver}
      />
      {activeClip.file.type.startsWith('video') && (
        <TransformTools activeClip={activeClip} onClipUpdate={handleClipUpdate} />
      )}

      <VisualEffectsTools
        luts={mockLuts}
        selectedLut={selectedLut}
        onLutSelect={(id) => setEditorState(prev => ({ ...prev, selectedLut: id }))}
        styles={mockStyleTransfer}
        selectedStyle={selectedStyle}
        onStyleSelect={(id) => setEditorState(prev => ({ ...prev, selectedStyle: id }))}
      />

      <AudioTools
        audioEffects={mockAudioEffects}
        selectedAudioEffect={selectedAudioEffect}
        isProcessingAudio={isProcessingAudio}
        isRecording={isRecording}
        onAudioEffectSelect={handleAudioEffectSelection}
        onBeatSync={handleBeatSync}
        onSfxOpen={onSfxOpen}
        onToggleRecording={handleToggleRecording}
      />
      
      <OverlayTools
        activeOverlayId={activeOverlayId}
        activeStickerId={activeStickerId}
        textOverlays={textOverlays}
        onAddText={handleAddText}
        onAddSticker={onStickerModalOpen}
        onDeleteOverlay={handleDeleteOverlay}
        onColorChange={handleTextColorChange}
        onFontChange={handleFontFamilyChange}
        onSizeChange={handleFontSizeChange}
        onAnimationChange={handleTextAnimationChange}
      />

      <ClipSettingsTools
        activeClip={activeClip}
        onClipUpdate={onClipsUpdate}
        clips={clips}
        activeClipIndex={activeClipIndex}
        watermark={watermark}
        onWatermarkUpload={handleWatermarkUpload}
        onWatermarkChange={handleWatermarkChange}
      />

      <AITools
        isClipZoomed={(activeClip?.zoom ?? 1) > 1}
        onSubtitlesGenerated={handleSubtitlesGenerated}
      />

      <Modal isOpen={isSfxOpen} onClose={onSfxClose} size="sm">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Add Sound Effect</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={3}>
              {mockSoundEffects.map(sfx => (
                <Button key={sfx.id} w="full" justifyContent="flex-start" onClick={() => { toast({ title: `"${sfx.name}" added to timeline.`, status: 'info', duration: 1500 }); onSfxClose(); }}>{sfx.name}</Button>
              ))}
            </VStack>
          </ModalBody>
        </ModalContent>
      </Modal>

      <Modal isOpen={isStickerModalOpen} onClose={onStickerModalClose} size="md">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Search for Stickers</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <StickerSearch onStickerSelect={(url) => {
              handleStickerSelect(url);
              onStickerModalClose();
            }} />
          </ModalBody>
        </ModalContent>
      </Modal>

    </VStack>
  );
};

export default VideoEditor;
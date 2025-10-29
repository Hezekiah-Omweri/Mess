import { useState, useCallback, useEffect } from 'react';
import { useToast } from '@chakra-ui/react';
import { useHistory } from './useHistory';
import { TextOverlay, StickerOverlay, EditorState, Watermark } from '../components/types';
import { mockAudioEffects } from '../components/mockData';

interface UseVideoEditorStateProps {
  initialState?: EditorState | null;
  onStateChange: (state: EditorState) => void;
}

export const useVideoEditorState = ({ initialState, onStateChange }: UseVideoEditorStateProps) => {
  const toast = useToast();
  const { state: editorState, setState: setEditorState, undo, redo, canUndo, canRedo, clear: clearHistory } = useHistory<EditorState>({
    selectedLut: 'none',
    selectedStyle: 'none',
    selectedAudioEffect: 'none',
    beatTimestamps: [],
    textOverlays: [],
    stickerOverlays: [],
    watermark: null,
  });

  const [isProcessingAudio, setIsProcessingAudio] = useState(false);
  const [activeOverlayId, setActiveOverlayId] = useState<string | null>(null);
  const [activeStickerId, setActiveStickerId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceOver, setVoiceOver] = useState<string | null>(null);
  const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);

  // Effect to load initial state from a draft
  useEffect(() => {
    if (initialState) {
      clearHistory(initialState);
    }
  }, [initialState, clearHistory]);

  // Inform parent of state changes for saving drafts
  useEffect(() => {
    onStateChange(editorState);
  }, [editorState, onStateChange]);

  const handleAudioEffectSelection = useCallback(async (effectId: string) => {
    setIsProcessingAudio(true);
    setEditorState(prev => ({ ...prev, selectedAudioEffect: effectId }));
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate processing
    setIsProcessingAudio(false);
    toast({
      title: `Audio effect "${mockAudioEffects.find(e => e.id === effectId)?.name}" applied.`,
      status: 'success',
      duration: 2000,
    });
  }, [setEditorState, toast]);

  const handleBeatSync = useCallback(async () => {
    setIsProcessingAudio(true);
    await new Promise(resolve => setTimeout(resolve, 2500)); // Simulate processing
    setEditorState(prev => ({ ...prev, beatTimestamps: [10, 25, 40, 55, 70, 85] }));
    setIsProcessingAudio(false);
    toast({ title: 'Beat-Sync analysis complete!', status: 'success', duration: 2000 });
  }, [setEditorState, toast]);

  const handleAddText = useCallback(() => {
    const newOverlay: TextOverlay = {
      id: `text-${Date.now()}`,
      text: 'Your Text Here',
      position: { x: 50, y: 50 },
      color: 'white',
      fontSize: 24,
      fontFamily: 'sans-serif',
    };
    setEditorState(prev => ({ ...prev, textOverlays: [...prev.textOverlays, newOverlay] }));
    setActiveOverlayId(newOverlay.id);
  }, [setEditorState]);

  const handleSubtitlesGenerated = useCallback((subtitles: TextOverlay[]) => {
    setEditorState(prev => ({ ...prev, textOverlays: [...prev.textOverlays, ...subtitles] }));
  }, [setEditorState]);

  const handleDeleteOverlay = useCallback(() => {
    if (activeStickerId) {
      setEditorState(prev => ({ ...prev, stickerOverlays: prev.stickerOverlays.filter(s => s.id !== activeStickerId) }));
      setActiveStickerId(null);
    } else if (activeOverlayId) {
      setEditorState(prev => ({ ...prev, textOverlays: prev.textOverlays.filter(o => o.id !== activeOverlayId) }));
      setActiveOverlayId(null);
    }
  }, [activeOverlayId, activeStickerId, setEditorState]);

  const handleStickerSelect = useCallback((stickerUrl: string) => {
    const newSticker: StickerOverlay = {
      id: `sticker-${Date.now()}`,
      url: stickerUrl,
      position: { x: 50, y: 50 },
      size: { width: 100, height: 100 },
    };
    setEditorState(prev => ({ ...prev, stickerOverlays: [...prev.stickerOverlays, newSticker] }));
  }, [setEditorState]);

  const handleWatermarkUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const newWatermark: Watermark = { url: URL.createObjectURL(file), position: 'bottom-right', size: 20, opacity: 0.7 };
      setEditorState(prev => ({ ...prev, watermark: newWatermark }));
    }
  }, [setEditorState]);

  const handleToggleRecording = useCallback(async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      toast({ title: 'Voice-over recorded!', status: 'success', duration: 2000 });
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;
        const audioChunks: Blob[] = [];

        recorder.ondataavailable = (event) => {
          audioChunks.push(event.data);
        };

        recorder.onstop = () => {
          const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
          const audioUrl = URL.createObjectURL(audioBlob);
          setVoiceOver(audioUrl);
          stream.getTracks().forEach(track => track.stop());
        };

        recorder.start();
        setIsRecording(true);
        toast({ title: 'Recording started...', status: 'info', duration: 2000 });
      } catch (err) {
        console.error('Error accessing microphone:', err);
        toast({ title: 'Microphone access denied', description: 'Please allow microphone access in your browser settings.', status: 'error', duration: 4000 });
      }
    }
  }, [isRecording, toast]);

  return {
    editorState, setEditorState, undo, redo, canUndo, canRedo,
    isProcessingAudio, activeOverlayId, setActiveOverlayId, activeStickerId, setActiveStickerId,
    isRecording, voiceOver,
    handleAudioEffectSelection, handleBeatSync, handleAddText, handleSubtitlesGenerated,
    handleDeleteOverlay, handleStickerSelect, handleWatermarkUpload, handleToggleRecording,
  };
};
import { Poll as PollEditorPoll } from './PollEditor';

export type Poll = PollEditorPoll;

export interface Clip {
  file: File;
  url: string;
  startTime?: number;
  endTime?: number;
  volume?: number;
  transition?: 'fade' | 'slide';
  zoom?: number; // e.g., 1.2 for 120%
  pan?: { x: number; y: number }; // percentages, e.g., { x: 50, y: 50 } is center
  playbackRate?: number; // e.g., 0.5 for slow-mo, 2 for fast-forward
  rotation?: number; // 0, 90, 180, 270
  brightness?: number; // e.g., 1.5 for 150%
  contrast?: number; // e.g., 1.5 for 150%
  saturation?: number; // e.g., 1.5 for 150%
  flipHorizontal?: boolean;
  flipVertical?: boolean;
}

export interface TextOverlay {
  id: string;
  text: string;
  position: { x: number; y: number }; // as percentages
  color: string;
  fontSize: number;
  fontFamily: string;
  animation?: 'fade-in' | 'slide-up' | 'typewriter' | 'scale-up' | 'drop-in';
}

export interface StickerOverlay {
  id: string;
  url: string;
  position: { x: number; y: number };
  size: number; // as a percentage of the preview width
}

export interface Watermark {
  url: string;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  size: number; // percentage of video width
  opacity: number; // 0 to 1
}

export interface EditorState {
  selectedLut: string;
  selectedStyle: string;
  selectedAudioEffect: string;
  beatTimestamps: number[];
  textOverlays: TextOverlay[];
  stickerOverlays: StickerOverlay[];
  watermark: Watermark | null;
}
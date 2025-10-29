import React, { useEffect } from 'react';
import { Box, Image } from '@chakra-ui/react';
import { Clip, TextOverlay, StickerOverlay, Poll as PollType, Watermark } from './types';
import { motion, AnimatePresence } from 'framer-motion';
import PollDisplay from './PollDisplay';
import TextOverlayItem from './TextOverlayItem';
import StickerOverlayItem from './StickerOverlayItem';

interface VideoPreviewProps {
  activeClip: Clip;
  videoRef: React.RefObject<HTMLVideoElement>;
  filter: string;
  poll: PollType | null;
  textOverlays: TextOverlay[];
  stickerOverlays: StickerOverlay[];
  activeStickerId: string | null;
  onTextDrag: (id: string, e: any, data: { x: number, y: number }) => void;
  onTextFocus: (id: string) => void;
  onTextChange: (id: string, value: string) => void;
  onStickerDrag: (id: string, e: any, data: { x: number, y: number }) => void;
  onStickerFocus: (id: string) => void;
  onStickerResize: (id: string, e: any, data: { deltaX: number; deltaY: number }) => void;
  watermark: Watermark | null | undefined;
}

const VideoPreview: React.FC<VideoPreviewProps> = ({
  activeClip, videoRef, filter, poll, textOverlays, stickerOverlays, activeStickerId, watermark,
  onTextDrag, onTextFocus, onTextChange, onStickerDrag, onStickerFocus, onStickerResize
}) => {
  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.playbackRate = activeClip.playbackRate ?? 1;
    }
  }, [activeClip.playbackRate, activeClip.url, videoRef]);

  const adjustmentFilter = `
    brightness(${activeClip.brightness ?? 1}) 
    contrast(${activeClip.contrast ?? 1}) 
    saturate(${activeClip.saturation ?? 1})
  `;

  const transformStyle = `
    scale(${activeClip.zoom ?? 1}) 
    translate(${50 - (activeClip.pan?.x ?? 50)}%, ${50 - (activeClip.pan?.y ?? 50)}%) 
    rotate(${activeClip.rotation ?? 0}deg)
    scaleX(${activeClip.flipHorizontal ? -1 : 1})
    scaleY(${activeClip.flipVertical ? -1 : 1})
  `;

  return (
    <Box position="relative">
      <Box ratio={9 / 16} w="full" maxW="174px" mx="auto" bg="black" borderRadius="md" overflow="hidden" position="relative" pt="177.78%">
        <AnimatePresence>
          <motion.div
            key={activeClip.url}
            initial={{ opacity: 0, x: activeClip.transition === 'slide' ? 100 : 0 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: activeClip.transition === 'slide' ? -100 : 0 }}
            transition={{ duration: 0.4 }}
            style={{ position: 'absolute', width: '100%', height: '100%' }}
          >
            {activeClip.file.type.startsWith('video') ? (
              <video
                ref={videoRef}
                src={activeClip.url}
                style={{
                  width: '100%', height: '100%', objectFit: 'cover',
                  filter: `${filter} ${adjustmentFilter}`.trim(),
                  transform: transformStyle.trim(),
                  transition: 'transform 0.2s ease-out',
                }}
                autoPlay muted
              />
            ) : (
              <Image 
                src={activeClip.url} 
                objectFit="cover" 
                w="100%" h="100%"
                style={{ transform: transformStyle.trim() }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </Box>
      {poll && <PollDisplay poll={poll} />}
      {watermark && (
        <Image
          src={watermark.url}
          position="absolute"
          top={watermark.position.includes('top') ? '10px' : undefined}
          bottom={watermark.position.includes('bottom') ? '10px' : undefined}
          left={watermark.position.includes('left') ? '10px' : undefined}
          right={watermark.position.includes('right') ? '10px' : undefined}
          w={`${watermark.size}%`}
          opacity={watermark.opacity}
          pointerEvents="none"
        />
      )}
      <Box className="video-preview-box" position="absolute" top={0} left={0} w="100%" h="100%">
        {textOverlays.map(overlay => (
          <TextOverlayItem
            key={overlay.id}
            overlay={overlay}
            onDrag={(e, data) => onTextDrag(overlay.id, e, data)}
            onFocus={() => onTextFocus(overlay.id)}
            onChange={(value) => onTextChange(overlay.id, value)}
          />
        ))}
        {stickerOverlays.map(sticker => (
          <StickerOverlayItem
            key={sticker.id}
            sticker={sticker}
            isActive={activeStickerId === sticker.id}
            onDrag={(e, data) => onStickerDrag(sticker.id, e, data)}
            onFocus={() => onStickerFocus(sticker.id)}
            onResize={(e, data) => onStickerResize(sticker.id, e, data)}
          />
        ))}
      </Box>
    </Box>
  );
};

export default VideoPreview;
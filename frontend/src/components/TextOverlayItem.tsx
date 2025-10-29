import React from 'react';
import { Box, Input } from '@chakra-ui/react';
import DraggableCore from 'react-draggable';
import { motion } from 'framer-motion';
import { TextOverlay } from './types';

const TypewriterText: React.FC<{ overlay: TextOverlay }> = ({ overlay }) => {
  const text = overlay.text;
  const variants = {
    hidden: { opacity: 0 },
    visible: (i = 1) => ({
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.5 * i },
    }),
  };

  const child = {
    visible: { opacity: 1, transition: { type: "spring", damping: 12, stiffness: 100 } },
    hidden: { opacity: 0 },
  };

  return (
    <motion.span variants={variants} initial="hidden" animate="visible">
      {text.split("").map((char, index) => (<motion.span key={index} variants={child}>{char}</motion.span>))}
    </motion.span>
  );
};

interface TextOverlayItemProps {
  overlay: TextOverlay;
  onDrag: (e: any, data: { x: number, y: number }) => void;
  onFocus: () => void;
  onChange: (value: string) => void;
}

const TextOverlayItem: React.FC<TextOverlayItemProps> = ({ overlay, onDrag, onFocus, onChange }) => {
  return (
    <DraggableCore onDrag={onDrag} onStart={onFocus}>
      <motion.div
        initial={
          overlay.animation === 'fade-in' ? { opacity: 0 } :
          overlay.animation === 'slide-up' ? { y: 20, opacity: 0 } :
          overlay.animation === 'scale-up' ? { scale: 0.5, opacity: 0 } :
          overlay.animation === 'drop-in' ? { y: -50, opacity: 0 } :
          {}
        }
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        style={{
          position: 'absolute',
          top: `${overlay.position.y}%`,
          left: `${overlay.position.x}%`,
          transform: 'translate(-50%, -50%)',
          cursor: 'move',
          width: 'max-content',
          padding: '8px',
        }}
        onFocus={onFocus}
      >
        {overlay.animation === 'typewriter' ? (
          <Box as="span" color={overlay.color} fontWeight="bold" fontSize={`${overlay.fontSize}px`} fontFamily={overlay.fontFamily} textShadow={overlay.color === 'white' || overlay.color === 'yellow' ? '0 0 5px black' : '0 0 3px white'} pointerEvents="none">
            <TypewriterText overlay={overlay} />
          </Box>
        ) : (
          <Input
            value={overlay.text}
            onChange={(e) => onChange(e.target.value)}
            onClick={(e) => e.stopPropagation()} // Prevent drag from starting on click
            variant="unstyled"
            color={overlay.color}
            fontWeight="bold"
            fontSize={`${overlay.fontSize}px`}
            fontFamily={overlay.fontFamily}
            textAlign="center"
            w="100%"
            h="100%"
            textShadow={overlay.color === 'white' || overlay.color === 'yellow' ? '0 0 5px black' : '0 0 3px white'}
          />
        )}
      </motion.div>
    </DraggableCore>
  );
};

export default TextOverlayItem;
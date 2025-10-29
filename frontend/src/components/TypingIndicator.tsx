import React from 'react';
import { Box } from '@chakra-ui/react';
import { motion } from 'framer-motion';

const balloonColors = [
  '#ffbe0b', '#fb5607', '#ff006e', '#8338ec', '#3a86ff',
  '#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#073b4c'
];

const TypingIndicator: React.FC = () => {
  const balloons = Array.from({ length: 75 }); // Increased count for a fuller effect

  return (
    <Box
      position="absolute"
      top="0"
      left="0"
      width="100%"
      height="100%"
      overflow="hidden"
      pointerEvents="none"
      zIndex={1} // Positioned above the background but below the chat content
    >
      {balloons.map((_, i) => (
        (() => {
          const duration = Math.random() * 4 + 6; // 6 to 10 seconds
          return (
            <motion.div
              key={i}
              style={{ position: 'fixed', x: `${Math.random() * 100}vw` }}
              animate={{ y: ['-10vh', '110vh'] }}
              transition={{ duration, repeat: Infinity, repeatType: 'loop', delay: Math.random() * 7, ease: 'linear' }}
            >
              <motion.div
                style={{
                  width: '22px',
                  height: '28px',
                  background: `radial-gradient(circle at 30% 30%, ${balloonColors[i % balloonColors.length]}, #000)`,
                  borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
                  transform: 'rotate(45deg)',
                }}
                animate={{ opacity: [0, 1, 1, 0], x: [0, 20, -20, 0] }}
                transition={{ duration, repeat: Infinity, ease: 'easeInOut', times: [0, 0.1, 0.9, 1] }}
              />
            </motion.div>
          );
        })()
      ))}
    </Box>
  );
};

export default TypingIndicator;
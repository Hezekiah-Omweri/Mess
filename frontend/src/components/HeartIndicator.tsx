import React from 'react';
import { Box } from '@chakra-ui/react';
import { motion } from 'framer-motion';

const heartColors = ['#ff006e', '#ef476f', '#ff7d00', '#ffc300'];

const HeartIndicator: React.FC = () => {
  const hearts = Array.from({ length: 40 });

  return (
    <Box
      position="fixed"
      top="0"
      left="0"
      width="100%"
      height="100%"
      overflow="hidden"
      pointerEvents="none"
      zIndex={1}
    >
      {hearts.map((_, i) => {
        const duration = Math.random() * 5 + 5; // 5 to 10 seconds
        return (
          <motion.div
            key={i}
            style={{
              position: 'absolute',
              bottom: '-30px',
              left: `${Math.random() * 100}vw`,
            }}
            animate={{
              y: '-110vh',
              x: [0, Math.random() * 60 - 30, 0], // Gentle side-to-side sway
              opacity: [1, 1, 0],
            }}
            transition={{
              duration,
              repeat: Infinity,
              delay: Math.random() * 8,
              ease: 'linear',
              opacity: { duration, times: [0, 0.9, 1] },
            }}
          >
            <Box
              w="20px" h="20px" bg={heartColors[i % heartColors.length]}
              _before={{ content: '""', position: 'absolute', top: 0, left: '10px', w: '20px', h: '20px', bg: heartColors[i % heartColors.length], borderRadius: '50%' }}
              _after={{ content: '""', position: 'absolute', top: '-10px', left: 0, w: '20px', h: '20px', bg: heartColors[i % heartColors.length], borderRadius: '50%' }}
              transform="rotate(-45deg)"
            />
          </motion.div>
        );
      })}
    </Box>
  );
};

export default HeartIndicator;
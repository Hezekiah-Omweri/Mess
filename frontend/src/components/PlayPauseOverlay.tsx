import React from 'react';
import { IconButton } from '@chakra-ui/react';
import { FaPlay, FaPause } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

interface PlayPauseOverlayProps {
  isPaused: boolean;
  onTogglePlayPause: () => void;
}

const PlayPauseOverlay: React.FC<PlayPauseOverlayProps> = ({ isPaused, onTogglePlayPause }) => {
  return (
    <motion.div initial={false} animate={{ scale: 1 }} whileTap={{ scale: 0.9 }}>
      <IconButton
        aria-label={isPaused ? 'Play' : 'Pause'}
        icon={isPaused ? <FaPlay /> : <FaPause />}
        onClick={(e) => {
          e.stopPropagation(); // Prevent the click from bubbling up to the parent container
          onTogglePlayPause();
        }}
        color="white"
        bg="blackAlpha.400"
        _hover={{ bg: 'blackAlpha.600' }}
        isRound
        size="lg"
      />
    </motion.div>
  );
};

export default PlayPauseOverlay;
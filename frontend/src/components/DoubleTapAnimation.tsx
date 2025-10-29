import React from 'react';
import { Icon } from '@chakra-ui/react';
import { FaHeart } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

interface DoubleTapAnimationProps {
  show: boolean;
}

const DoubleTapAnimation: React.FC<DoubleTapAnimationProps> = ({ show }) => {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1.5, opacity: 1 }}
          exit={{ scale: 2, opacity: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 4 }}
        >
          <Icon as={FaHeart} boxSize="80px" color="white" />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DoubleTapAnimation;
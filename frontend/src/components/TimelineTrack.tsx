import React from 'react';
import {
  Box,
  RangeSlider,
  RangeSliderTrack,
  RangeSliderFilledTrack,
  RangeSliderThumb,
  Progress,
} from '@chakra-ui/react';

interface TimelineTrackProps {
  showTrimmer: boolean;
  onTrim: (values: number[]) => void; // For continuous changes
  onTrimEnd: (values: number[]) => void; // For when user releases slider
  beatTimestamps: number[];
  trimValues: number[];
}

const TimelineTrack: React.FC<TimelineTrackProps> = ({ showTrimmer, onTrim, onTrimEnd, beatTimestamps, trimValues }) => {
  return (
    <Box position="relative" h="10px" mt={2}>
      {showTrimmer && (
        <RangeSlider
          aria-label={['start-trim', 'end-trim']}
          value={trimValues}
          onChange={onTrim}
          onChangeEnd={onTrimEnd}
          mt={4}
        >
          <RangeSliderTrack bg="purple.100">
            <RangeSliderFilledTrack bg="purple.500" />
          </RangeSliderTrack>
          <RangeSliderThumb boxSize={4} index={0} />
          <RangeSliderThumb boxSize={4} index={1} />
        </RangeSlider>
      )}
      <Progress value={100} size="xs" colorScheme="gray" w="full" position="absolute" top="50%" transform="translateY(-50%)" />
      {beatTimestamps.map((ts, i) => (
        <Box key={i} position="absolute" left={`${ts}%`} top="50%" transform="translate(-50%, -50%)" w="2px" h="10px" bg="yellow.400" />
      ))}
    </Box>
  );
};

export default TimelineTrack;
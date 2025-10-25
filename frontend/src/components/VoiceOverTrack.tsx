import React, { useRef, useEffect } from 'react';
import {
  Box,
  FormLabel,
  RangeSlider,
  RangeSliderTrack,
  RangeSliderFilledTrack,
  RangeSliderThumb,
} from '@chakra-ui/react';

interface VoiceOverTrackProps {
  voiceOverUrl: string;
  trimValues: number[];
  onTrimChange: (values: number[]) => void;
}

const VoiceOverTrack: React.FC<VoiceOverTrackProps> = ({ voiceOverUrl, trimValues, onTrimChange }) => {
  const audioRef = useRef<HTMLAudioElement>(null);

  // Effect to handle voice-over trimming and looping
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      const [startPercent, endPercent] = trimValues;
      const startTime = (audio.duration * startPercent) / 100;
      const endTime = (audio.duration * endPercent) / 100;

      if (audio.currentTime >= endTime) {
        audio.currentTime = startTime;
        audio.play();
      }
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
    };
  }, [trimValues, voiceOverUrl]);

  return (
    <Box mt={4}>
      <FormLabel fontSize="xs" mb={0}>Voice-over Track</FormLabel>
      <RangeSlider aria-label={['start-vo-trim', 'end-vo-trim']} defaultValue={[0, 100]} onChangeEnd={onTrimChange} mt={1}>
        <RangeSliderTrack bg="green.100"><RangeSliderFilledTrack bg="green.400" /></RangeSliderTrack><RangeSliderThumb boxSize={4} index={0} /><RangeSliderThumb boxSize={4} index={1} />
      </RangeSlider>
      <audio ref={audioRef} src={voiceOverUrl} controls style={{ width: '100%', height: '30px', marginTop: '4px' }} />
    </Box>
  );
};

export default VoiceOverTrack;
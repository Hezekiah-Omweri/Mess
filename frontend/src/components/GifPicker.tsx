import React from 'react';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverArrow,
  PopoverBody,
  IconButton,
} from '@chakra-ui/react';
import { Grid } from '@giphy/react-components';
import { GiphyFetch } from '@giphy/js-fetch-api';
import { FaRegSmileBeam } from 'react-icons/fa';

const gf = new GiphyFetch('YOUR_GIPHY_API_KEY_HERE'); // Replace with your Giphy API Key

interface GifPickerProps {
  onGifSelect: (gifUrl: string) => void;
}

const GifPicker: React.FC<GifPickerProps> = ({ onGifSelect }) => {
  const fetchGifs = (offset: number) => gf.trending({ offset, limit: 10 });

  return (
    <Popover placement="top-start">
      <PopoverTrigger>
        <IconButton aria-label="Open GIF picker" icon={<FaRegSmileBeam />} variant="ghost" />
      </PopoverTrigger>
      <PopoverContent w="320px" h="400px">
        <PopoverArrow />
        <PopoverBody>
          <Grid
            width={300}
            columns={3}
            fetchGifs={fetchGifs}
            onGifClick={(gif, e) => { e.preventDefault(); onGifSelect(gif.images.original.url); }}
          />
        </PopoverBody>
      </PopoverContent>
    </Popover>
  );
};

export default GifPicker;
import React, { useState, useEffect } from 'react';
import {
  Box,
  Input,
  SimpleGrid,
  Image,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react';

interface Sticker {
  id: string;
  images: {
    fixed_width: {
      url: string;
    };
  };
  title: string;
}

interface StickerSearchProps {
  onStickerSelect: (stickerUrl: string) => void;
}

const GIPHY_API_KEY = 'YOUR_GIPHY_API_KEY_HERE'; // Replace with your own Giphy API key

const StickerSearch: React.FC<StickerSearchProps> = ({ onStickerSelect }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStickers = async () => {
      setLoading(true);
      const endpoint = searchTerm
        ? `https://api.giphy.com/v1/stickers/search?api_key=${GIPHY_API_KEY}&q=${encodeURIComponent(searchTerm)}&limit=20`
        : `https://api.giphy.com/v1/stickers/trending?api_key=${GIPHY_API_KEY}&limit=20`;

      try {
        const response = await fetch(endpoint);
        const { data } = await response.json();
        setStickers(data);
      } catch (error) {
        console.error('Failed to fetch stickers from Giphy:', error);
      } finally {
        setLoading(false);
      }
    };

    const debounceTimeout = setTimeout(fetchStickers, 300);
    return () => clearTimeout(debounceTimeout);
  }, [searchTerm]);

  return (
    <VStack spacing={4}>
      <Input
        placeholder="Search for stickers..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      {loading ? (
        <Spinner />
      ) : (
        <SimpleGrid columns={3} spacing={2} maxH="300px" overflowY="auto">
          {stickers.map((sticker) => (
            <Image
              key={sticker.id}
              src={sticker.images.fixed_width.url}
              alt={sticker.title}
              cursor="pointer"
              onClick={() => onStickerSelect(sticker.images.fixed_width.url)}
            />
          ))}
        </SimpleGrid>
      )}
    </VStack>
  );
};

export default StickerSearch;
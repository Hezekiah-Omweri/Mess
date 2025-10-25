import React, { useMemo } from 'react';
import { Text, Link as ChakraLink, Tooltip, Box } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';

interface MomentCaptionProps {
  caption?: string;
}

const MomentCaption: React.FC<MomentCaptionProps> = ({ caption }) => {
  const content = useMemo(() => {
    if (!caption) return null;
    const parts = caption.split(/(#\w+)/g);

    return parts.map((part, index) => {
      if (part.startsWith('#')) {
        return (
          // Each Tooltip wraps a single Link component, which is correct.
          <Tooltip key={index} label={`Explore ${part}`} placement="top" hasArrow>
            <ChakraLink
              as={RouterLink}
              to={`/moments/tags/${part.substring(1)}`}
              color="cyan.300"
              fontWeight="bold"
              _hover={{ textDecoration: 'underline' }}
            >
              {part}
            </ChakraLink>
          </Tooltip>
        );
      }
      // Regular text parts
      return <React.Fragment key={index}>{part}</React.Fragment>;
    });
  }, [caption]);

  return (
    <Text color={caption ? "white" : "gray.400"} fontSize="sm" fontStyle={caption ? 'normal' : 'italic'}>
      {caption ? (
        content
      ) : (
        'No description provided.'
      )}
    </Text>
  );
};

export default MomentCaption;